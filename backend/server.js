/**
 * Load environment variables BEFORE importing anything else
 * This ensures all process.env variables are available throughout the app
 */
import "dotenv/config";

import app from "./app.js";
import connectDB from "./config/db.js";

/**
 * Server Configuration
 * 
 * This file:
 * 1. Loads environment variables using dotenv
 * 2. Imports the Express application
 * 3. Connects to MongoDB
 * 4. Starts the backend server
 * 5. Handles startup errors gracefully
 */

const PORT = process.env.PORT || 5000;

/**
 * Start the backend server
 * 
 * This async function:
 * - Connects to MongoDB
 * - Starts listening on the specified port
 * - Handles errors during startup
 */
const startServer = async () => {
  try {
    // Connect to MongoDB
    await connectDB();

    // Start listening on the port
    app.listen(PORT, () => {
      console.log(`\n✓ Server started successfully!`);
      console.log(`✓ Backend running at: http://localhost:${PORT}`);
      console.log(`✓ Health check: http://localhost:${PORT}/api/health`);
      console.log(`✓ Environment: ${process.env.NODE_ENV || "development"}\n`);
    });
  } catch (error) {
    console.error(`✗ Failed to start server: ${error.message}`);
    process.exit(1);
  }
};

// Call the function to start the server
startServer();
