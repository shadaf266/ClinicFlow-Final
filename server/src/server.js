import "dotenv/config";
import dns from "node:dns";

import app from "./app.js";
import connectDB from "./config/db.js";
import { validateEnv } from "./config/env.js";

// Fix Node.js DNS resolution
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const startServer = async () => {
  try {
    const config = validateEnv();

    await connectDB();

    app.listen(config.port, () => {
      console.log(
        `ClinicFlow API running at http://localhost:${config.port}`
      );
      console.log(`Environment: ${config.nodeEnv}`);
    });
  } catch (error) {
    console.error("ClinicFlow startup failed:", error.message);
    process.exit(1);
  }
};

startServer();