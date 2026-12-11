import "dotenv/config";

import app from "./app.js";
import connectDB from "./config/db.js";
import { seedContent } from "./utils/seed.js";

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();
    await seedContent();          // seed categories + approved channels once

    app.listen(PORT, () => {
      console.log(`\n✓ Server running at: http://localhost:${PORT}`);
      console.log(`✓ Environment: ${process.env.NODE_ENV || "development"}`);
      console.log(`✓ YouTube API: ${process.env.YOUTUBE_API_KEY ? "configured" : "⚠ NOT SET – add YOUTUBE_API_KEY to .env"}\n`);
    });
  } catch (error) {
    console.error(`✗ Failed to start server: ${error.message}`);
    process.exit(1);
  }
};

startServer();
