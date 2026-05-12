const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const path = require('path');

const { errorHandler, notFound } = require('./middlewares/error.middleware');

const app = express();

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
app.use('/uploads', express.static(path.join(__dirname, '../../uploads')));

// Routes
app.get('/', (req, res) => {
  res.json({ message: 'LMS API is running...' });
});

// Register API Routes
app.use('/api/v1/auth', require('./routes/auth.routes'));
app.use('/api/v1/users', require('./routes/user.routes'));
app.use('/api/v1/courses', require('./routes/course.routes'));
app.use('/api/v1/stream', require('./routes/stream.routes'));
app.use('/api/v1/purchases', require('./routes/purchase.routes'));

// Error Handling
app.use(notFound);
app.use(errorHandler);

module.exports = app;
