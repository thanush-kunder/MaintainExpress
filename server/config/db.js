const mongoose = require('mongoose');

let mongodInstance = null;

const connectDB = async () => {
  let uri = process.env.MONGODB_URI;

  if (uri) {
    try {
      console.log(`[Database] Attempting connection to MongoDB at: ${uri}`);
      const conn = await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 4000,
      });
      console.log(`[Database] Connected to MongoDB: ${conn.connection.host}`);
      return conn;
    } catch (err) {
      console.warn(`[Database] Warning: Could not connect to configured MONGODB_URI (${err.message}).`);
      console.log('[Database] Falling back to embedded MongoMemoryServer for zero-config prototype execution...');
    }
  }

  // Fallback to MongoMemoryServer
  try {
    const { MongoMemoryServer } = require('mongodb-memory-server');
    mongodInstance = await MongoMemoryServer.create({
      instance: {
        dbName: 'maintainxpress',
      },
    });
    const memoryUri = mongodInstance.getUri();
    console.log(`[Database] Starting embedded MongoDB at: ${memoryUri}`);
    const conn = await mongoose.connect(memoryUri);
    console.log('[Database] Connected to embedded MongoDB successfully.');
    return conn;
  } catch (embeddedErr) {
    console.error('[Database] Fatal: Failed to initialize database:', embeddedErr.message);
    throw embeddedErr;
  }
};

module.exports = { connectDB };
