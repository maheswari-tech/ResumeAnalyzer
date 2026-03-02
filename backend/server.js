require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
const schedule = require('node-schedule');
const fs = require('fs');

const analyzeRoutes = require('./routes/analyze');
const uploadRoutes = require('./routes/upload');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(helmet({
  crossOriginEmbedderPolicy: false,
  contentSecurityPolicy: false
}));

app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  methods: ['GET', 'POST', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 50,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests. Please try again in 15 minutes.' }
});

const uploadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 20,
  message: { error: 'Upload limit reached. Maximum 20 uploads per hour.' }
});

app.use('/api', apiLimiter);
app.use('/api/upload', uploadLimiter);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

app.use('/api/upload', uploadRoutes);
app.use('/api/analyze', analyzeRoutes);

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    aiEnabled: !!process.env.OPENAI_API_KEY,
    version: '1.0.0'
  });
});

const CLEANUP_HOURS = parseFloat(process.env.UPLOAD_CLEANUP_HOURS || 1);

schedule.scheduleJob('*/15 * * * *', () => {
  const uploadsDir = path.join(__dirname, 'uploads');
  if (!fs.existsSync(uploadsDir)) return;

  const files = fs.readdirSync(uploadsDir);
  const cutoff = Date.now() - CLEANUP_HOURS * 60 * 60 * 1000;
  let cleaned = 0;

  files.forEach(file => {
    const filePath = path.join(uploadsDir, file);
    try {
      const stat = fs.statSync(filePath);
      if (stat.mtimeMs < cutoff) {
        fs.unlinkSync(filePath);
        cleaned++;
      }
    } catch (e) { /* ignore */ }
  });

  if (cleaned > 0) {
    console.log(`[Privacy Cleanup] Deleted ${cleaned} expired file(s) at ${new Date().toISOString()}`);
  }
});

app.use((err, req, res, next) => {
  console.error('[Server Error]', err.message);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

app.listen(PORT, () => {
  console.log(`\n🚀 Resume Analyzer API`);
  console.log(`   Running on: http://localhost:${PORT}`);
  console.log(`   AI Mode: ${process.env.OPENAI_API_KEY ? '✅ OpenAI Enabled' : '⚡ Rule-Based (No API Key)'}`);
  console.log(`   Cleanup: Every ${CLEANUP_HOURS}h\n`);
});

module.exports = app;
