
import "dotenv/config";
import app from "../src/app.js";
import connectDB from "../src/config/db.js";
import mongoose from "mongoose";

import app from "../src/app.js";

export default function handler(req, res) {
  return app(req, res);
}

export default async function handler(req, res) {
  try {
    // Let Express handle CORS preflight without connecting to MongoDB.
    if (req.method === "OPTIONS") {
      return app(req, res);
    }

    // Connect to MongoDB for actual API requests.
    if (mongoose.connection.readyState !== 1) {
      await connectDB();
    }

    return app(req, res);
  } catch (error) {
    console.error("ClinicFlow serverless request failed:", error);

    return res.status(500).json({
      success: false,
      message: "API temporarily unavailable",
      data: null,
    });
  }
}
