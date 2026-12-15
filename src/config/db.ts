import mongoose, { Connection } from "mongoose";

const mongoURI = process.env.MONGO_URI;
if (!mongoURI) {
  throw new Error("Mongodb connection string missing");
}

interface MongooseCache {
  conn: Connection | null;
  promise: Promise<Connection> | null;
}

const globalWithMongoose = globalThis as typeof globalThis & {
  mongoose?: MongooseCache;
};

let cache = globalWithMongoose.mongoose;

if (!cache) {
  cache = globalWithMongoose.mongoose = { conn: null, promise: null };
}

const connectToDB = async () => {
  if (cache.conn) {
    return cache.conn;
  }

  if (!cache.promise) {
    cache.promise = mongoose
      .connect(`${mongoURI}/skillbridge`)
      .then((mongoInstance) => mongoInstance.connection);
  }

  try {
    cache.conn = await cache.promise;
    console.log("Connected to Database!");
  } catch (error) {
    cache.promise = null;
    throw error;
  }

  return cache.conn;
};

export default connectToDB;
