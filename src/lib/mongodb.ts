import mongoose from "mongoose";

/** One shared connection, kept across hot reloads and serverless invocations. */
const cache = globalThis as typeof globalThis & { _mongo?: Promise<typeof mongoose> };

export function connectMongo() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set");
  cache._mongo ??= mongoose.connect(uri, { serverSelectionTimeoutMS: 6000, bufferCommands: false }).catch((error) => {
    cache._mongo = undefined;
    throw error;
  });
  return cache._mongo;
}
