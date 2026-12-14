import mongoose from "mongoose";

const cached =
  global._mongoose || (global._mongoose = { conn: null, promise: null });

/**
 * Reuse a single Mongoose connection across serverless function invocations.
 */
export async function connectDB() {
  if (cached.conn) return cached.conn;

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI environment variable is not defined.");
  }

  if (!cached.promise) {
    cached.promise = mongoose.connect(uri, { bufferCommands: false });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}
