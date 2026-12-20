import mongoose from "mongoose";
import env from "./validateEnv.js";

export const connectToDatabase = async () => {
    try {
        await mongoose.connect(env.MONGO_URI);
        console.log("Database Connected Successfully!");
    } catch (error) {
        console.error("MongoDB connection failed:", error.message);
        process.exit(1);
    }
};