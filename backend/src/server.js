require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/error');

// Route imports
const authRoutes         = require('./routes/authRoutes');
const userRoutes         = require('./routes/userRoutes');
const mechanicRoutes     = require('./routes/mechanicRoutes');
const vehicleRoutes      = require('./routes/vehicleRoutes');
const serviceRoutes      = require('./routes/serviceRoutes');
const taskRoutes         = require('./routes/taskRoutes');
const appointmentRoutes  = require('./routes/appointmentRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const reportRoutes       = require('./routes/reportRoutes');

// Connect to MongoDB
connectDB();

const app = express();

// ─── MIDDLEWARE ───
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:3000', credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
if (process.env.NODE_ENV === 'development') app.use(morgan('dev'));

// ─── HEALTH CHECK ───
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'HAMS API is running', timestamp: new Date().toISOString() });
});

// ─── API ROUTES ───
app.use('/api/auth',          authRoutes);
app.use('/api/users',         userRoutes);
app.use('/api/mechanics',     mechanicRoutes);
app.use('/api/vehicles',      vehicleRoutes);
app.use('/api/services',      serviceRoutes);
app.use('/api/tasks',         taskRoutes);
app.use('/api/appointments',  appointmentRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/reports',       reportRoutes);

// ─── 404 ───
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
});

// ─── ERROR HANDLER ───
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n🚗 HAMS Backend running on port ${PORT}`);
  console.log(`📡 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🌐 API Base URL: http://localhost:${PORT}/api\n`);
});

module.exports = app;
