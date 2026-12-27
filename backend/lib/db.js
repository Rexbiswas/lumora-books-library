import mongoose from "mongoose";
import { getEnv } from "@backend/lib/env";
import { DatabaseUnavailableError } from "@backend/lib/errors";

const cached = globalThis.__lumoraMongoose || { conn: null, promise: null };
globalThis.__lumoraMongoose = cached;

export async function connectDB() {
  const uri = getEnv("MONGODB_URI");
  if (!uri) {
    throw new DatabaseUnavailableError("Database is not configured");
  }

  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(uri, {
        bufferCommands: false,
        serverSelectionTimeoutMS: 5000,
      })
      .then((mongooseInstance) => mongooseInstance)
      .catch((err) => {
        cached.promise = null;
        throw err;
      });
  }

  try {
    cached.conn = await cached.promise;
    return cached.conn;
  } catch {
    throw new DatabaseUnavailableError("Unable to connect to database");
  }
}

export async function getDatabaseStatus() {
  const uri = getEnv("MONGODB_URI");
  if (!uri) {
    return { configured: false, state: "not_configured" };
  }

  try {
    await connectDB();
    if (mongoose.connection.readyState === 1 && mongoose.connection.db) {
      await mongoose.connection.db.admin().ping();
      return { configured: true, state: "connected" };
    }
    return { configured: true, state: "disconnected" };
  } catch {
    return { configured: true, state: "disconnected" };
  }
}
