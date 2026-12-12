'use strict';

require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { rateLimit } = require('express-rate-limit');
const connectDB = require('./src/config/db');
const authRoutes = require('./src/routes/auth.routes');
const attemptsRoutes = require('./src/routes/attempts.routes');
const errorHandler = require('./src/middleware/errorHandler');

const app = express();
const allowedOrigins = (process.env.CLIENT_ORIGIN || '')
  .split(',')
  .map(origin => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);

app.use(helmet());
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use(express.json({ limit: '1mb' }));
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin.replace(/\/+$/, ''))) {
      return callback(null, true);
    }
    const error = new Error('Origin not allowed by CORS.');
    error.status = 403;
    return callback(error);
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  handler(req, res) {
    res.status(429).json({
      success: false,
      message: 'Too many authentication attempts. Please try again later.'
    });
  }
});

app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/attempts', attemptsRoutes);
app.use((req, res, next) => {
  const error = new Error('Route not found.');
  error.status = 404;
  next(error);
});
app.use(errorHandler);

async function startServer() {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not configured.');
  }
  await connectDB();

  const port = Number(process.env.PORT) || 5000;
  return app.listen(port, () => {
    console.log(`Riven API listening on port ${port}.`);
  });
}

if (require.main === module) {
  startServer().catch(error => {
    console.error('Failed to start Riven API:', error);
    process.exit(1);
  });
}

module.exports = { app, startServer };
