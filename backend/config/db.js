const mongoose = require('mongoose');

let memoryServerInstance = null;

const startMemoryServer = async () => {
  if (memoryServerInstance) return memoryServerInstance;
  const { MongoMemoryServer } = require('mongodb-memory-server');
  memoryServerInstance = await MongoMemoryServer.create();
  return memoryServerInstance;
};

const connectDB = async () => {
  try {
    let mongoUri = process.env.MONGO_URI;

    if (!mongoUri) {
      if (process.env.NODE_ENV === 'production') {
        throw new Error('MONGO_URI is not set in production');
      }
      const mem = await startMemoryServer();
      mongoUri = mem.getUri();
      console.log(`Using in-memory MongoDB at ${mongoUri}`);
    }

    const conn = await mongoose.connect(mongoUri);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error connecting to MongoDB: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;