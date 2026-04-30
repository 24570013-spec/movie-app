require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');

const movieRoutes = require('./routes/movie');
const authRoutes = require('./routes/auth');
const settingsRoutes = require('./routes/settings');

const app = express();
const PORT = Number(process.env.PORT) || 4000;
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:3001';

function ok(res, data, message) {
  return res.json({
    success: true,
    message,
    data
  });
}

function fail(res, status, message, error) {
  return res.status(status).json({
    success: false,
    message,
    ...(error ? { error } : {})
  });
}

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' }
  })
);
app.use(morgan('dev'));
app.use(
  cors({
    origin: CORS_ORIGIN,
    credentials: true
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(
  '/uploads',
  (req, res, next) => {
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    next();
  },
  express.static(path.resolve(__dirname, 'uploads'))
);

// New, standardized API routes
app.use('/api/auth', authRoutes.router);
app.use('/api/movies', movieRoutes);
app.use('/api/settings', settingsRoutes);

// Backward-compatible routes (kept to avoid breaking existing clients)
app.use('/auth', authRoutes.router);
app.use('/movies', movieRoutes);

app.get('/', (req, res) => {
  return ok(
    res,
    {
      service: 'Sinema Jayakarta API',
      status: 'ok'
    },
    'API is running'
  );
});

// 404 handler (JSON)
app.use((req, res) => {
  return fail(res, 404, 'Not Found');
});

// Global error handler (JSON)
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  const status = Number(err.status) || 500;
  return fail(res, status, err.message || 'Internal Server Error');
});

app.listen(PORT, () => {
  console.log(`Backend running on port ${PORT}`);
});
