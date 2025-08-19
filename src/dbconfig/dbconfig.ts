import mongoose from "mongoose";

let isConnected = false; // Track connection state

export const connect = async (): Promise<void> => {
  if (isConnected) {
    console.log("✅ Using existing MongoDB connection");
    return;
  }

  if (!process.env.MONGO_URL) {
    throw new Error("❌ MONGO_URL is not defined in environment variables");
  }

  try {
    const db = await mongoose.connect(process.env.MONGO_URL);
    isConnected = !!db.connections[0].readyState;
    console.log("✅ Database connected successfully");
  } catch (error) {
    console.error("❌ Database connection failed");
    console.error(error);
    process.exit(1); // Optional: crash app on failure
  }
};
