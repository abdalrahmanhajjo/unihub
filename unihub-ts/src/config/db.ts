import mongoose from 'mongoose';

// Establishes a single shared connection to MongoDB via Mongoose.
const connectDB = async (): Promise<typeof mongoose> => {
  const uri =
    process.env.MONGO_URI ||
    process.env.MONGODB_URI ||
    'mongodb://127.0.0.1:27017/unihub';

  // In Mongoose 8 the legacy parser/topology flags are no longer needed.
  const conn = await mongoose.connect(uri);

  console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  return conn;
};

export default connectDB;
