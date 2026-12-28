// const mongoose = require('mongoose');

// const connectDB = async () => {
//   try {
//     // const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/yumantra');
//     const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb+srv://sarvikmathur2002_db_user:XynkxdoQNtLIy6Fk@cluster0.vrj4ugb.mongodb.net/?appName=Cluster0');
//     console.log(`✅ MongoDB Connected: ${conn.connection.host} [Database: ${conn.connection.name}]`);
//   } catch (error) {
//     console.error(`❌ MongoDB Connection Error: ${error.message}`);
//     process.exit(1);
//   }
// };

// module.exports = connectDB;


const mongoose = require('mongoose');

mongoose.connection.on('connecting', () => {
  console.log('[DB] Connecting...');
});

mongoose.connection.on('connected', () => {
  console.log('[DB] Connected');
});

mongoose.connection.on('error', (err) => {
  console.error('[DB] Connection error:', err.message);
});

mongoose.connection.on('disconnected', () => {
  console.error('[DB] Disconnected');
});

const connectDB = async () => {
  try {
    const mongoUri =
      process.env.MONGO_URI ||
      (process.env.NODE_ENV === 'production'
        ? null
        : 'mongodb://localhost:27017/yumantra');

    if (!mongoUri) {
      throw new Error('MONGO_URI is missing');
    }

    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 10000,
    });

    console.log('[DB] Ready state:', mongoose.connection.readyState);
  } catch (error) {
    console.error('[DB] Initial connection failed:', error.message);
    throw error;
  }
};

module.exports = connectDB;