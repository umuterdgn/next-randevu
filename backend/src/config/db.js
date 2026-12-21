import mongoose from "mongoose";

export const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  const uri = process.env.MONGO_URI;
  if (!uri) throw new Error("MONGO_URI is required");

  if (!globalThis.__mongooseConnPromise) {
    globalThis.__mongooseConnPromise = mongoose
      .connect(uri, {
        dbName: process.env.MONGO_DB_NAME || "saas_appointments",
      })
      .catch((err) => {
        globalThis.__mongooseConnPromise = null;
        throw err;
      });
  }

  return globalThis.__mongooseConnPromise;
};
