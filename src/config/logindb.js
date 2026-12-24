import mongoose from "mongoose";

export async function connectDB() {
  const uri = process.env.MONGO_URI;
  if (!uri && process.env.NODE_ENV === 'production') {
    throw new Error('Set MONGO_URI in the host secret manager.');
  }
  await mongoose.connect(uri || 'mongodb://127.0.0.1:27017/userDB', {
    serverSelectionTimeoutMS: 10000
  });
}
