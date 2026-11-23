import mongoose from 'mongoose';

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

let memoryServer = null;
let lastFailTime = 0;
const RETRY_COOLDOWN_MS = 30000; // Retry Atlas at most once every 30 seconds if it fails

export const connectDB = async () => {
  // If already connected, return existing connection immediately
  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  let mongoUri = process.env.MONGODB_URI;

  if (mongoUri && mongoUri.trim() !== '') {
    // If failed recently, don't stall the request with a 5-second timeout
    if (Date.now() - lastFailTime < RETRY_COOLDOWN_MS) {
      return null;
    }

    try {
      console.log('🔄 Connecting to MongoDB Atlas cluster...');
      const conn = await mongoose.connect(mongoUri, {
        serverSelectionTimeoutMS: 4000,
        bufferCommands: false,
      });
      console.log(`✨ Successfully connected to MongoDB Atlas: ${conn.connection.host}`);
      cached.conn = conn;
      lastFailTime = 0;
      return conn;
    } catch (atlasErr) {
      lastFailTime = Date.now();
      console.warn(`⚠️ MongoDB Atlas connection error (${atlasErr.message}). Falling back to resilient memory store.`);
      cached.conn = null;
      cached.promise = null;
      return null;
    }
  }

  // Local dev memory server if running locally
  if (!process.env.VERCEL && !memoryServer) {
    try {
      const { MongoMemoryServer } = await import('mongodb-memory-server');
      memoryServer = await MongoMemoryServer.create();
      const localUri = memoryServer.getUri();
      console.log(`✅ Local In-Memory Database running at: ${localUri}`);
      const localConn = await mongoose.connect(localUri);
      cached.conn = localConn;
      return localConn;
    } catch (memErr) {
      console.warn('⚠️ Could not start memory server, using memoryStore.', memErr.message);
    }
  }

  return cached.conn;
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
