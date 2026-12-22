import mongoose from "mongoose";

let listenersAttached = false;

export const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  const uri = process.env.MONGO_URI;
  if (!uri) throw new Error("MONGO_URI is required");

  if (!listenersAttached) {
    listenersAttached = true;
    mongoose.connection.on("disconnected", () => {
      globalThis.__mongooseConnPromise = null;
    });
    mongoose.connection.on("error", () => {
      globalThis.__mongooseConnPromise = null;
    });
  }

  // Reset stale promise if connection is disconnected/disconnecting
  if (mongoose.connection.readyState === 0 || mongoose.connection.readyState === 3) {
    globalThis.__mongooseConnPromise = null;
  }

  if (!globalThis.__mongooseConnPromise) {
    globalThis.__mongooseConnPromise = mongoose
      .connect(uri, {
        dbName: process.env.MONGO_DB_NAME || "saas_appointments",
        serverSelectionTimeoutMS: 10000,
        socketTimeoutMS: 45000,
        maxPoolSize: 10,
      })
      .then(() => mongoose.connection)
      .catch((err) => {
        globalThis.__mongooseConnPromise = null;
        throw err;
      });
  }

  return globalThis.__mongooseConnPromise;
};
