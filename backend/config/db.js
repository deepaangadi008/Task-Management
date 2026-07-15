const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/taskmanager";

    const isAtlas = mongoUri.includes('mongodb+srv') || mongoUri.includes('mongodb.net');
    const isLocal = mongoUri.includes('127.0.0.1') || mongoUri.includes('localhost');

    if (isAtlas) {
      // Connect directly to MongoDB Atlas
      console.log('Connecting to MongoDB Atlas...');
      const conn = await mongoose.connect(mongoUri);
      console.log(`MongoDB Atlas Connected: ${conn.connection.host}`);
      return;
    }

    if (isLocal && process.env.NODE_ENV !== 'production') {
      try {
        // Try local MongoDB first with a short timeout
        const conn = await mongoose.connect(mongoUri, {
          serverSelectionTimeoutMS: 3000,
        });
        console.log(`MongoDB Connected (local): ${conn.connection.host}`);
        return;
      } catch (localErr) {
        console.log('Local MongoDB not available, switching to in-memory MongoDB...');
      }

      // Fallback to in-memory MongoDB for local dev without MongoDB installed
      try {
        const { MongoMemoryServer } = require('mongodb-memory-server');
        const mongod = await MongoMemoryServer.create();
        const memUri = mongod.getUri();
        console.log(`Using in-memory MongoDB at: ${memUri}`);
        global.__mongod = mongod;
        const conn = await mongoose.connect(memUri);
        console.log(`MongoDB Connected: ${conn.connection.host}`);
        return;
      } catch (memErr) {
        console.error('Failed to start in-memory MongoDB:', memErr.message);
        process.exit(1);
      }
    }

    // Generic fallback
    const conn = await mongoose.connect(mongoUri);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error connecting to MongoDB: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
