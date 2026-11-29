import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware: CORS for local development and JSON body parsing with 10MB limit for Base64 photos
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'Speak_2_Sell API',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    demo: true,
  });
});

// Mount Person 2 Routes
try {
  const photoModule = await import('./routes/photo.js');
  app.use('/api/photo', photoModule.default);
  console.log('[Server] Mounted /api/photo routes (Person 2)');
} catch (err) {
  console.warn('[Server] Photo route not available:', err.message);
}

try {
  const listingModule = await import('./routes/listing.js');
  app.use('/api/listing', listingModule.default);
  console.log('[Server] Mounted /api/listing route (Person 2)');
} catch (err) {
  console.warn('[Server] Listing route not available:', err.message);
}

try {
  const publishModule = await import('./routes/publish.js');
  app.use('/api/publish', publishModule.default);
  console.log('[Server] Mounted /api/publish route (Person 2)');
} catch (err) {
  console.warn('[Server] Publish route not available:', err.message);
}

// Mount Person 3 Insights Route
try {
  const insightsModule = await import('./routes/insights.js');
  app.use('/api/insights', insightsModule.default);
  console.log('[Server] Mounted /api/insights route (Person 3)');
} catch (err) {
  console.warn('[Server] Insights route not available:', err.message);
}

// Conditionally mount Person 1 Routes (chat, translate) if they exist
try {
  const chatModule = await import('./routes/chat.js');
  app.use('/api/chat', chatModule.default);
  console.log('[Server] Mounted /api/chat route (Person 1)');
} catch (err) {
  app.use('/api/chat', (req, res) => {
    res.status(501).json({
      error: 'Chat module not yet merged (Person 1 in progress)',
      module: 'chat',
    });
  });
}

try {
  const translateModule = await import('./routes/translate.js');
  app.use('/api/translate', translateModule.default);
  console.log('[Server] Mounted /api/translate route (Person 1)');
} catch (err) {
  app.use('/api/translate', (req, res) => {
    res.status(501).json({
      error: 'Translate module not yet merged (Person 1 in progress)',
      module: 'translate',
    });
  });
}

// API 404 handler (specifically for undefined /api/* endpoints)
app.use('/api/*', (req, res) => {
  res.status(404).json({ error: `API endpoint ${req.method} ${req.originalUrl} not found` });
});

// Serve static client PWA files if client/dist exists
const distPath = path.join(__dirname, '../client/dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));

  // Client-side routing fallback: serve index.html for all other non-API GET requests
  app.get('*', (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
  console.log('[Server] Serving production PWA build from client/dist');
}

// Global error handler
app.use((err, req, res, next) => {
  console.error('[Server Error]', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
  });
});

app.listen(PORT, () => {
  console.log(`[Server] Speak_2_Sell backend running on http://localhost:${PORT}`);
});

export default app;
