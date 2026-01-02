const mongoose = require('mongoose');

const connectDB = async (mongoUri) => {
  try {
    // Optional: keeps mongoose queries predictable
    mongoose.set('strictQuery', true);

    await mongoose.connect(mongoUri, {
      // modern mongoose no longer needs useNewUrlParser/useUnifiedTopology
      serverSelectionTimeoutMS: 15000, // fail fast with clearer error
      dbName: process.env.MONGO_DB_NAME || 'NoteNest',
    });
    console.log('MongoDB connected');
  } catch (err) {
    console.error('Failed to connect to MongoDB:', err.message);
    if (err.name === 'MongooseServerSelectionError' || err.name === 'MongoServerSelectionError') {
      console.error('Hint: Ensure your IP is allowed in Atlas (Network Access) and credentials are correct.');
    }
    process.exit(1);
  }
};

module.exports = connectDB;
