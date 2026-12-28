const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const dotenv = require('dotenv');

dotenv.config();

const { errorHandler } = require('./src/middleware/error.middleware');

const app = express();

// ============================================================
// MIDDLEWARES
// ============================================================
app.use(cors());
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// ============================================================
// HEALTH CHECK
// ============================================================
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Yumantra Cosmic Vedic Astrology API is Live & Operational (Stateless, Token-Free, Free Edition)',
    version: '2.0.0',
    database: 'none',
    authRequired: false,
    timestamp: new Date(),
  });
});

app.get('/api/v1', (req, res) => {
  res.json({
    success: true,
    message: 'Yumantra API v1 is Live & Operational (Stateless, Token-Free, Free Edition)',
    version: '2.0.0',
    database: 'none',
    authRequired: false,
    endpoints: [
      '/api/v1/astrology',
      '/api/v1/panchang',
      '/api/v1/numerology',
      '/api/v1/tarot',
      '/api/v1/horoscope/daily',
      '/api/v1/category/:categoryName',
      '/api/v1/reports',
      '/api/v1/location',
      '/api/v1/questions',
      '/api/v1/palm',
      '/api/v1/legal',
      '/api/v1/notifications',
    ],
    timestamp: new Date(),
  });
});

// ============================================================
// USER-FACING STATELESS, TOKEN-FREE ROUTES (/api/v1/*)
// ============================================================
app.use('/api/v1/astrology', require('./src/routes/astrology.routes'));
app.use('/api/v1/panchang', require('./src/routes/panchang.routes'));
app.use('/api/v1/numerology', require('./src/routes/numerology.routes'));
app.use('/api/v1/tarot', require('./src/routes/tarot.routes'));
app.use('/api/v1', require('./src/routes/categories.routes'));
app.use('/api/v1/reports', require('./src/routes/reports.routes'));
app.use('/api/v1/location', require('./src/routes/location.routes'));
app.use('/api/v1/questions', require('./src/routes/questions.routes'));
app.use('/api/v1/palm', require('./src/routes/palm.routes'));
app.use('/api/v1/legal', require('./src/routes/legal.routes'));
app.use('/api/v1/notifications', require('./src/routes/notification.routes'));
app.use('/api/v1/activity', require('./src/routes/activity.routes'));

// ============================================================
// 404 HANDLER
// ============================================================
app.use((req, res) => {
  res.status(404).json({
    success: false,
    statusCode: 404,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// ============================================================
// CUSTOM ERROR HANDLER
// ============================================================
app.use(errorHandler);

// ============================================================
// START SERVER (Stateless, No MongoDB)
// ============================================================
const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(
    `Yumantra Stateless Backend running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`
  );
  console.log(`Local: http://localhost:${PORT}/api/v1`);
  console.log('Mode: Token-Free, Database-Free, 100% Free');
});

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is already in use.`);
    process.exit(1);
  }
  console.error('Server error:', error);
  process.exit(1);
});

const shutdown = (signal) => {
  console.log(`\n${signal} received. Shutting down gracefully...`);
  server.close(() => {
    console.log('HTTP server closed');
    process.exit(0);
  });

  setTimeout(() => {
    console.error('Forced shutdown after timeout');
    process.exit(1);
  }, 10000).unref();
};

process.once('SIGINT', () => shutdown('SIGINT'));
process.once('SIGTERM', () => shutdown('SIGTERM'));

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
});
