import mongoose from 'mongoose';

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

let memoryServer = null;

export const connectDB = async () => {
  // If already connected in serverless cache, return existing connection
  if (cached.conn) {
    return cached.conn;
  }

  let mongoUri = process.env.MONGODB_URI;

  // If no Atlas URI provided and not running on Vercel, use local memory server for zero-config dev
  if (!mongoUri || mongoUri.trim() === '') {
    if (process.env.VERCEL) {
      throw new Error(
        'MONGODB_URI environment variable is missing on Vercel! Please add your MongoDB Atlas connection string in your Vercel Project Settings.'
      );
    }

    console.log('ℹ️  No MONGODB_URI provided. Initializing local MongoDB Memory Server...');
    try {
      if (!memoryServer) {
        const { MongoMemoryServer } = await import('mongodb-memory-server');
        memoryServer = await MongoMemoryServer.create();
      }
      mongoUri = memoryServer.getUri();
      console.log(`✅ Local In-Memory MongoDB running at: ${mongoUri}`);
    } catch (memErr) {
      console.warn('⚠️ Could not start mongodb-memory-server, trying standard localhost:27017/salonperks', memErr.message);
      mongoUri = 'mongodb://127.0.0.1:27017/salonperks';
    }
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
      serverSelectionTimeoutMS: 10000,
      autoIndex: true,
    };

    cached.promise = mongoose.connect(mongoUri, opts).then((mongooseInstance) => {
      console.log(`✨ Connected to MongoDB Atlas / Database: ${mongooseInstance.connection.host}`);
      return mongooseInstance;
    });
  }

  try {
    cached.conn = await cached.promise;
    return cached.conn;
  } catch (err) {
    cached.promise = null;
    console.error(`❌ MongoDB connection error: ${err.message}`);
    throw err;
  }
};

export const closeDB = async () => {
  try {
    if (cached.conn) {
      await mongoose.connection.close();
      cached.conn = null;
      cached.promise = null;
    }
    if (memoryServer) {
      await memoryServer.stop();
      memoryServer = null;
    }
  } catch (err) {
    console.error('Error closing DB:', err.message);
  }
};
