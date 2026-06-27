import mongoose from 'mongoose';

export const connectMongoDB = async () => {
  try {
    const cursor = await mongoose.connect(process.env.MONGO_URI as string);
    console.log(`MongoDB connected: ${cursor.connection.host}`);
  }
  catch (error: unknown) {
    throw new Error(`Failed to connect to MongoDB: ${error}`);
  }
}