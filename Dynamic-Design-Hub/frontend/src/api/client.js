import axios from 'axios';

const client = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

export const uploadDocument = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  const response = await client.post('/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

export const askQuestion = async (question, fileId) => {
  const response = await client.post('/ask', { question, fileId });
  return response.data;
};

export const getHistory = async (fileId) => {
  const response = await client.get(`/history?fileId=${fileId}`);
  return response.data;
};

export const generatePoster = async (topic, style) => {
  const response = await client.post('/generate-poster', { topic, style });
  return response.data;
};

export default client;
