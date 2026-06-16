import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import noteRouter from './routes/note.routes.js';
import { errorHandler } from './middleware/error.middleware.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

// Enable CORS for frontend and extension popups
app.use(cors());

// Parse JSON request bodies
app.use(express.json({ limit: '10mb' }));

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Register routes
app.use('/api/notes', noteRouter);

// Global Error Handler
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  console.log(`Notely backend server running on port ${PORT}`);
});
