import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

import districtRoutes from './routes/districtRoutes.js';
import pipelineRoutes from './routes/pipelineRoutes.js';
import soilRoutes from './routes/soilRoutes.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// CORS Configuration supporting development and production KrishiSeva domains
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',
  'http://127.0.0.1:5500',
  process.env.FRONTEND_URL
].filter(Boolean);

app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin) || allowedOrigins.includes('*')) {
      return callback(null, true);
    }
    return callback(null, true);
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

// Serve backend public static test files
app.use(express.static(path.join(__dirname, 'public')));

// Path to built React Gujarat Map frontend dist folder
const frontendDistPath = path.join(__dirname, '../frontend/dist');
if (fs.existsSync(frontendDistPath)) {
  app.use(express.static(frontendDistPath));
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'KrishiSeva backend & Map server is running cleanly',
    timestamp: new Date().toISOString()
  });
});

// API Routes
app.use('/api/soil', soilRoutes);
app.use('/api/districts', districtRoutes);
app.use('/api/pipeline', pipelineRoutes);

// Fallback to React Gujarat Map SPA (or test page) for non-API route GET requests
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) {
    return next();
  }

  const indexPath = path.join(frontendDistPath, 'index.html');
  if (fs.existsSync(indexPath)) {
    return res.sendFile(indexPath);
  }

  res.sendFile(path.join(__dirname, 'public', 'soil-advisory-test.html'));
});

// 404 Error handler for API routes
app.use((req, res, next) => {
  res.status(404).json({ success: false, message: 'API Endpoint Not Found' });
});

// Global Error handler
app.use((err, req, res, next) => {
  console.error('Unhandled Error:', err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

app.listen(PORT, () => {
  console.log(`🚀 KrishiSeva Server & Gujarat Interactive Map running on port ${PORT}`);
});
