import mongoose from "mongoose";

/**
 * Connect to MongoDB using Mongoose
 * 
 * This function:
 * - Reads the MongoDB connection string from MONGO_URI environment variable
 * - Attempts to connect to MongoDB
 * - Logs success or error messages
 * - Handles connection errors gracefully
 * 
 * To use MongoDB Atlas:
 * 1. Create a MongoDB Atlas account at https://www.mongodb.com/cloud/atlas
 * 2. Create a cluster and get the connection string
 * 3. Update MONGO_URI in .env file with your Atlas connection string:
 *    MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/<database>
 * 4. Restart the backend
 */

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log(`✓ MongoDB Connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error(`✗ MongoDB Connection Error: ${error.message}`);
    // Exit process if database connection fails
    process.exit(1);
  }
};

export default connectDB;
