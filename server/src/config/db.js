import mongoose from 'mongoose';

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

let memoryServer = null;

export const connectDB = async () => {
  // If already connected in cache, return existing connection
  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  let mongoUri = process.env.MONGODB_URI;

  if (mongoUri && mongoUri.trim() !== '') {
    try {
      console.log('🔄 Connecting to MongoDB Atlas cluster...');
      const conn = await mongoose.connect(mongoUri, {
        serverSelectionTimeoutMS: 5000,
      });
      console.log(`✨ Successfully connected to MongoDB Atlas: ${conn.connection.host}`);
      cached.conn = conn;
      return conn;
    } catch (atlasErr) {
      console.error(`⚠️ MongoDB Atlas connection error (${atlasErr.message}).`);
      if (process.env.VERCEL) {
        throw atlasErr;
      }
      console.log('🔄 Falling back to automated in-memory database for local development...');
    }
  }

  // Local fallback (when MONGODB_URI is empty or Atlas auth failed during local testing)
  if (!memoryServer) {
    try {
      const { MongoMemoryServer } = await import('mongodb-memory-server');
      memoryServer = await MongoMemoryServer.create();
      const localUri = memoryServer.getUri();
      console.log(`✅ Local In-Memory Database running at: ${localUri}`);
      const localConn = await mongoose.connect(localUri);
      cached.conn = localConn;
      return localConn;
    } catch (memErr) {
      console.warn('⚠️ Could not start memory server, attempting localhost:27017', memErr.message);
      const fallbackConn = await mongoose.connect('mongodb://127.0.0.1:27017/salonperks');
      cached.conn = fallbackConn;
      return fallbackConn;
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
