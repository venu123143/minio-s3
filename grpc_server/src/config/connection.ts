import mongoose from "mongoose";
import config from "@/config/config"

const connectDB = async (): Promise<void> => {
    try {
        // 👇 Enable query logging
        // mongoose.set("debug", true);
        await mongoose.connect(config.MONGO_DATABASE_URL);
        console.log("✅ MongoDB connected");
    } catch (error) {
        console.error("❌ MongoDB connection error:", error);
        process.exit(1);
    }
};

export const disconnectDB = async (): Promise<void> => {
    await mongoose.disconnect();
    console.log("✅ MongoDB disconnected");
};

export default connectDB;
