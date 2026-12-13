import "dotenv/config";
import app from "../src/app.js";
import connectDB from "../src/config/db.js";
import mongoose from "mongoose";

export default async function handler(req, res) {
  try {
    if (mongoose.connection.readyState !== 1) await connectDB();
    return app(req, res);
  } catch (error) {
    console.error("ClinicFlow serverless request failed:", error.message);
    return res.status(500).json({ success: false, message: "API temporarily unavailable", data: null });
  }
}
