import mongoose from "mongoose";

const connectDB = async (MONGO_URI) => {
  try {
    if (!MONGO_URI) {
      throw new Error("MONGO_URI not set in .env");
    }
    const conn = await mongoose.connect(MONGO_URI);
    console.log(`✅ MongoDB connected: ${conn.connection.host}`);
  } catch (err) {
    console.error(`❌ DB connect failed: ${err.message}`);
    process.exit(1);
  }
};

export default connectDB;
