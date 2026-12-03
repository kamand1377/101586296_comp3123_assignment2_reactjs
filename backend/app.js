const express = require('express');
const mongoose = require('mongoose');
const helmet = require('helmet');
const cors = require('cors');
const AppError = require('./src/utils/AppError');
const errorHandler = require('./src/middleware/errorHandler');
const { apiLimiter } = require('./src/middleware/rateLimiter');
const connectDB = require('./src/config/db');
const { UPLOAD_DIR } = require('./src/utils/files');

const app = express();

// NEW in A2: let the browser load our images from another origin (the React app)
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.set('trust proxy', 1);

// NEW in A2: CORS — only the frontend origin(s) listed in CORS_ORIGIN may call the API
const allowedOrigins = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map(o => o.trim())
  .filter(Boolean);

app.use(cors({
  origin: (origin, cb) => {
    // no Origin header = Postman / curl / server-to-server, not a browser page
    if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
    cb(new AppError('Not allowed by CORS', 403));
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json({ limit: '10kb' }));
app.use(require('./src/middleware/requestLogger'));

app.use(async (req, res, next) => {
  try { await connectDB(); next(); } catch (err) { next(err); }
});

app.get('/health', (req, res) => {
  const dbUp = mongoose.connection.readyState === 1;
  res.status(dbUp ? 200 : 503).json({
    status: dbUp ? 'ok' : 'degraded',
    database: dbUp ? 'connected' : 'disconnected',
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

// NEW in A2: serve uploaded pictures, e.g. GET /uploads/3f2a...c9.jpg
app.use('/uploads', express.static(UPLOAD_DIR, { index: false, dotfiles: 'deny' }));

app.use('/api', apiLimiter);
app.use('/api/v1/user', require('./src/routes/user.routes'));
app.use('/api/v1/emp', require('./src/routes/employee.routes'));

app.use((req, res, next) => {
  next(new AppError(`Route ${req.originalUrl} not found`, 404));
});

app.use(errorHandler);

module.exports = app;