import mongoose from 'mongoose';

let memoryServer = null;

export const connectDB = async () => {
  try {
    let mongoUri = process.env.MONGODB_URI;

    if (!mongoUri || mongoUri.trim() === '') {
      console.log('ℹ️  No MONGODB_URI provided. Initializing high-performance MongoDB Memory Server for local development...');
      try {
        const { MongoMemoryServer } = await import('mongodb-memory-server');
        memoryServer = await MongoMemoryServer.create();
        mongoUri = memoryServer.getUri();
        console.log(`✅ Local In-Memory MongoDB running at: ${mongoUri}`);
      } catch (memErr) {
        console.warn('⚠️ Could not start mongodb-memory-server, trying standard localhost:27017/salonperks', memErr.message);
        mongoUri = 'mongodb://127.0.0.1:27017/salonperks';
      }
    }

    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 8000,
    });

    console.log(`✨ Connected to MongoDB: ${conn.connection.host} / ${conn.connection.name}`);
    return conn;
  } catch (error) {
    console.error(`❌ MongoDB connection error: ${error.message}`);
    
    // If external URI failed, attempt memory server fallback so app doesn't crash
    if (!memoryServer) {
      try {
        console.log('🔄 Attempting fallback to MongoDB Memory Server...');
        const { MongoMemoryServer } = await import('mongodb-memory-server');
        memoryServer = await MongoMemoryServer.create();
        const fallbackUri = memoryServer.getUri();
        const fallbackConn = await mongoose.connect(fallbackUri);
        console.log(`✅ Fallback In-Memory MongoDB connected: ${fallbackUri}`);
        return fallbackConn;
      } catch (innerErr) {
        console.error('Fatal: Could not start fallback MongoDB:', innerErr.message);
        throw innerErr;
      }
    }
    throw error;
  }
};

export const closeDB = async () => {
  try {
    await mongoose.connection.close();
    if (memoryServer) {
      await memoryServer.stop();
    }
  } catch (err) {
    console.error('Error closing DB:', err.message);
  }
};
