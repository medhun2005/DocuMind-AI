import File from '../models/File.js';
import Message from '../models/Message.js';
import { createRequire } from 'module';
import axios from "axios";
import Bottleneck from "bottleneck";
import { HfInference } from "@huggingface/inference";

const require = createRequire(import.meta.url);
const pdfParse = require('pdf-parse');

/* -------------------- AI CONFIG -------------------- */

// HuggingFace embedding model
const hf = new HfInference(process.env.HUGGINGFACE_API_KEY);

// Gemini rate limiter (prevents 429)
const limiter = new Bottleneck({
  minTime: 3500,       // 1 request every 3.5 seconds (safe free tier)
  maxConcurrent: 1
});

/* -------------------- HELPERS -------------------- */

// Chunk text
const chunkText = (text, chunkSize = 1000, overlap = 200) => {
  const chunks = [];
  for (let i = 0; i < text.length; i += chunkSize - overlap) {
    chunks.push(text.slice(i, i + chunkSize));
  }
  return chunks;
};

// Generate embedding (FREE)
const generateEmbedding = async (text) => {
  const result = await hf.featureExtraction({
    model: "sentence-transformers/all-MiniLM-L6-v2",
    inputs: text.substring(0, 5120),
  });
  return Array.from(result);
};

// Cosine similarity
const cosineSimilarity = (a, b) => {
  let dot = 0, normA = 0, normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
};

/* -------------------- UPLOAD DOCUMENT -------------------- */

export const uploadDocument = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

    let text = '';

    if (req.file.mimetype === 'application/pdf') {
      const data = await pdfParse(req.file.buffer);
      text = data.text;
    } else {
      text = req.file.buffer.toString('utf-8');
    }

    if (!text || text.length < 50)
      return res.status(400).json({ message: 'File contains no readable text' });

    const chunks = chunkText(text);

    const embeddings = [];
    for (const chunk of chunks) {
      const emb = await generateEmbedding(chunk);
      embeddings.push(emb);
    }

    const newFile = await File.create({
      filename: req.file.originalname,
      chunks,
      embeddings
    });

    res.status(201).json({
      message: 'File uploaded & indexed successfully',
      fileId: newFile._id
    });

  } catch (err) {
    console.error("UPLOAD ERROR:", err);
    res.status(500).json({ message: 'Failed to process document' });
  }
};

/* -------------------- ASK QUESTION (RAG) -------------------- */

// export const askQuestion = async (req, res) => {
//   try {
//     const { question, fileId } = req.body;

//     const file = await File.findById(fileId);
//     if (!file) return res.status(404).json({ message: 'File not found' });

//     // Embed question
//     const questionEmbedding = await generateEmbedding(question);

//     // Similarity search
//     const scores = file.embeddings.map((emb, i) => ({
//       index: i,
//       score: cosineSimilarity(questionEmbedding, emb)
//     }));

//     scores.sort((a, b) => b.score - a.score);

//     // Take best chunks
//     const topChunks = scores.slice(0, 3).map(s => file.chunks[s.index]);

//     // Compress context
//     let context = topChunks.join("\n\n");
//     if (context.length > 1200) context = context.substring(0, 1200);

//     // Guardrail prompt
//     const prompt = `
// Answer using ONLY the context below.
// If not found, say: I don't know based on the provided documents.

// Context:
// ${context}

// Question: ${question}
// `;

//     // Gemini request (rate-limited)
//     const response = await limiter.schedule(() =>
//       axios.post(
//         `https://generativelanguage.googleapis.com/v1/models/gemini-2.0-flash:generateContent?key=${process.env.GOOGLE_API_KEY}`,
//         {
//           contents: [
//             {
//               parts: [{ text: prompt }]
//             }
//           ]
//         }
//       )
//     );

//     const answer =
//       response.data?.candidates?.[0]?.content?.parts?.[0]?.text ||
//       "I don't know based on the provided documents";

//     // Save chat history
//     const msg = await Message.create({ question, answer, fileId });

//     res.json({ answer, messageId: msg._id });

//   } catch (err) {
//     console.error("QUESTION ERROR:", err?.response?.data || err.message);
//     res.status(500).json({ message: 'Failed to generate answer' });
//   }
// };
export const askQuestion = async (req, res) => {
  try {
    const { question, fileId } = req.body;

    const file = await File.findById(fileId);
    if (!file) return res.status(404).json({ message: 'File not found' });

    // embed question
    const questionEmbedding = await generateEmbedding(question);

    // similarity search
    const scores = file.embeddings.map((emb, i) => ({
      index: i,
      score: cosineSimilarity(questionEmbedding, emb)
    }));

    scores.sort((a, b) => b.score - a.score);

    const bestChunk = file.chunks[scores[0].index];

    // split into sentences
    const sentences = bestChunk.split(/(?<=[.?!])\s+/);

    // find sentence containing keyword
    const keywords = question.toLowerCase().split(" ");

    let bestSentence = "";
    let maxMatch = 0;

    for (const sentence of sentences) {
      let match = 0;
      for (const word of keywords) {
        if (sentence.toLowerCase().includes(word)) match++;
      }
      if (match > maxMatch) {
        maxMatch = match;
        bestSentence = sentence;
      }
    }

    const answer = bestSentence || "I don't know based on the provided documents";

    const msg = await Message.create({ question, answer, fileId });

    res.json({ answer, messageId: msg._id });

  } catch (err) {
    console.error("QUESTION ERROR:", err);
    res.status(500).json({ message: 'Failed to generate answer' });
  }
};

/* -------------------- CHAT HISTORY -------------------- */

export const getHistory = async (req, res) => {
  try {
    const { fileId } = req.query;
    const messages = await Message.find({ fileId }).sort({ createdAt: 1 });
    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch history' });
  }
};
