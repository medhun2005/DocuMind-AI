import mongoose from 'mongoose';

const fileSchema = new mongoose.Schema({
  filename: {
    type: String,
    required: true
  },
  chunks: [{
    type: String,
    required: true
  }],
  embeddings: [{
    type: Array, // Array of numbers
    required: true
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

export default mongoose.model('File', fileSchema);
