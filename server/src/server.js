import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';

dotenv.config();

import { connectDB } from './config/db.js';
import { errorHandler } from './middleware/errorHandler.js';
import { seedDatabase } from './utils/seedData.js';
import { isDbConnected } from './utils/memoryStore.js';
import { User } from './models/User.js';

// Route imports
import authRoutes from './routes/auth.routes.js';
import salonRoutes from './routes/salon.routes.js';
import customerRoutes from './routes/customer.routes.js';
import visitRoutes from './routes/visit.routes.js';
import rewardRoutes from './routes/reward.routes.js';
import adminRoutes from './routes/admin.routes.js';
import publicRoutes from './routes/public.routes.js';

const app = express();

// Security Middlewares
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

// CORS configuration
const allowedOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  process.env.CLIENT_URL,
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (mobile apps, curl, etc.)
      if (!origin || allowedOrigins.includes(origin) || origin.endsWith('.vercel.app')) {
        callback(null, true);
      } else {
        callback(null, true);
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// Logging
if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
}

// Body parsing with support for image/logo uploads in base64
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Ensure database connection attempt is made on requests
app.use(async (req, res, next) => {
  try {
    await connectDB();
  } catch (err) {
    console.warn('DB connect attempt failed, continuing with fallback:', err.message);
  }
  next();
});

// Rate limiting for public API endpoints
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again after 15 minutes.',
  },
});
app.use('/api', limiter);

// Health check endpoint
app.get('/api/health', (req, res) => {
  const connected = isDbConnected();
  res.json({
    status: 'ok',
    platform: 'SalonPerks API',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    serverless: !!process.env.VERCEL,
    database: {
      connected,
      mode: connected ? 'mongodb_atlas' : 'resilient_memory_store',
      message: connected
        ? 'Connected to MongoDB Atlas cluster'
        : 'Running on high-performance in-memory fallback store (Atlas auth failed or not configured)',
    },
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/salon', salonRoutes);
app.use('/api/customer', customerRoutes);
app.use('/api/visit', visitRoutes);
app.use('/api/reward', rewardRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/public', publicRoutes);

// 404 handler for unknown API routes
app.use('/api/*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `API endpoint not found: ${req.originalUrl}`,
  });
});

// Global Error Handler
app.use(errorHandler);

const PORT = process.env.PORT || 5001;

// Only start standalone HTTP server when not in a serverless function (e.g. Vercel)
if (!process.env.VERCEL) {
  const startServer = async () => {
    try {
      await connectDB();

      if (isDbConnected()) {
        const userCount = await User.countDocuments();
        if (userCount === 0) {
          console.log('🆕 Fresh database detected. Auto-seeding initial demo data...');
          await seedDatabase();
        }
      }

      app.listen(PORT, () => {
        console.log(`✨ SalonPerks Server running on port ${PORT}`);
        console.log(`🔗 Health check: http://localhost:${PORT}/api/health`);
      });
    } catch (err) {
      console.error('Failed to start SalonPerks server:', err);
    }
  };

  startServer();
}

export default app;
