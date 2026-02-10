import express from 'express';
import multer from 'multer';
import { uploadDocument, askQuestion, getHistory } from '../controllers/docController.js';
import { generatePoster } from '../controllers/posterController.js';

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

// Document Intelligence Routes
router.post('/upload', upload.single('file'), uploadDocument);
router.post('/ask', askQuestion);
router.get('/history', getHistory);

// Poster Studio Routes
router.post('/generate-poster', generatePoster);

export default router;
