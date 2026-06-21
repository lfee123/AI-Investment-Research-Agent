import express from 'express';
import cors from 'cors';
import streamingRoutes from './api/routes/streaming';

const app = express();

// Middleware
app.use(cors({
  origin: '*', // For production, restrict to frontend domain
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
}));
app.use(express.json());

// Streaming API Routes
app.use('/api/stream', streamingRoutes);

// General API Health Check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

export default app;
