import mongoose from "mongoose";

// Reuse one connection across hot reloads in dev and across requests in prod.
let cached = globalThis._mongoose;
if (!cached) cached = globalThis._mongoose = { conn: null, promise: null };

export async function connectDB() {
  if (cached.conn) return cached.conn;
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is missing — add it to .env.local");
  if (!cached.promise) {
    // Give up after 8s instead of 30s, so pages fail fast with a clear message
    cached.promise = mongoose.connect(uri, { dbName: "agrova", bufferCommands: false, serverSelectionTimeoutMS: 8000 });
  }
  try {
    cached.conn = await cached.promise;
  } catch (err) {
    cached.promise = null;
    throw err;
  }
  return cached.conn;
}
