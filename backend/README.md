# YT-Gurukul Backend Setup Guide

Welcome to the YT-Gurukul backend setup! This is a beginner-friendly guide for running your Express.js and MongoDB backend.

---

## 📁 Backend Folder Structure

```
backend/
├── config/
│   └── db.js                 # MongoDB connection configuration
├── controllers/              # Request handlers (empty for now)
├── middleware/               # Custom middleware (empty for now)
├── models/                   # Database schemas (empty for now)
├── routes/                   # API routes (empty for now)
├── services/
│   └── youtube/              # YouTube API integration (empty for now)
├── utils/                    # Helper functions (empty for now)
├── .env                      # Environment variables (keep secret!)
├── .env.example              # Example environment variables (safe to share)
├── .gitignore                # Files to ignore in Git
├── app.js                    # Express application setup
├── server.js                 # Server entry point
└── package.json              # Project dependencies
```

---

## 🛠️ What Each File Does

### **server.js** - Entry Point
- Loads environment variables from `.env`
- Connects to MongoDB
- Starts the Express server on port 5000
- Handles startup errors

### **app.js** - Express Configuration
- Sets up Express middleware:
  - **CORS**: Allows frontend (http://localhost:5173) to communicate with backend
  - **JSON Parser**: Converts incoming JSON requests to JavaScript objects
  - **Cookie Parser**: Reads cookies from HTTP requests
- Defines the health check route (`GET /api/health`)
- Handles 404 errors for undefined routes
- Centralized error handling middleware

### **config/db.js** - MongoDB Connection
- Connects to MongoDB using Mongoose
- Reads connection string from `MONGO_URI` environment variable
- Logs success or error messages
- Exits the process if connection fails

### **package.json** - Dependencies
Defines all packages your backend needs and npm scripts

### **.env** - Environment Variables (KEEP SECRET!)
Stores sensitive information:
- `PORT`: Server port (default: 5000)
- `MONGO_URI`: MongoDB connection string
- `CLIENT_URL`: Frontend URL for CORS
- `JWT_SECRET`: Secret key for authentication (not used yet)
- `NODE_ENV`: Development or production mode

### **.env.example** - Template
Safe version of `.env` without secrets (can be committed to Git)

### **.gitignore** - Git Configuration
Tells Git which files to ignore:
- `.env` (never commit secrets!)
- `node_modules/` (reinstall with `npm install`)
- Logs, build files, IDE settings, etc.

---

## 📦 Installed Packages Explained

| Package | Purpose |
|---------|---------|
| **express** | Backend framework for handling HTTP requests |
| **mongoose** | MongoDB object modeling (like an ORM for MongoDB) |
| **dotenv** | Loads environment variables from `.env` file |
| **cors** | Enables Cross-Origin Resource Sharing (frontend ↔ backend) |
| **cookie-parser** | Parses HTTP cookies from requests |
| **bcryptjs** | Hashes passwords securely (for authentication later) |
| **jsonwebtoken** | Creates and verifies JWT tokens (for authentication later) |
| **nodemon** (dev only) | Automatically restarts server when you save changes |

---

## 🚀 How to Start the Backend

### **Option 1: Development Mode (Recommended)**
```bash
cd backend
npm run dev
```
- Automatically restarts when you save changes
- Uses **nodemon** to watch for file changes
- Great for development!

### **Option 2: Production Mode**
```bash
cd backend
npm start
```
- Runs the server once without auto-restart
- Use this for production deployments

### **Expected Output**
When the server starts successfully, you'll see:
```
✓ MongoDB Connected: 127.0.0.1
✓ Server started successfully!
✓ Backend running at: http://localhost:5000
✓ Health check: http://localhost:5000/api/health
✓ Environment: development
```

---

## ✅ Testing the Backend

### **1. Health Check Endpoint**
Once the backend is running, test it in your browser or terminal:

**URL:**
```
http://localhost:5000/api/health
```

**Expected Response:**
```json
{
  "success": true,
  "message": "YT-Gurukul Backend is running successfully"
}
```

**Using curl (Terminal):**
```bash
curl http://localhost:5000/api/health
```

**Using Postman:**
1. Open Postman
2. Create a new GET request
3. Enter: `http://localhost:5000/api/health`
4. Click "Send"

### **2. Test CORS (Frontend Communication)**
Your frontend can now fetch data from the backend:
```javascript
// In React component
const response = await fetch('http://localhost:5000/api/health', {
  credentials: 'include' // Important for cookies!
});
const data = await response.json();
console.log(data);
```

---

## 🗄️ MongoDB Setup

### **Option 1: Local MongoDB (Recommended for Beginners)**

**On Windows:**
1. Download from: https://www.mongodb.com/try/download/community
2. Run the installer and follow the prompts
3. MongoDB will install as a Windows Service
4. It automatically starts on startup
5. Default connection: `mongodb://127.0.0.1:27017/yt-gurukul`

**Check if MongoDB is running:**
```bash
# Windows Task Manager → Services
# Look for "MongoDB" service
# Or use PowerShell:
Get-Service MongoDB
```

**Start MongoDB manually:**
```bash
net start MongoDB
```

**Stop MongoDB:**
```bash
net stop MongoDB
```

### **Option 2: MongoDB Atlas (Cloud Database)**

Perfect if you don't want to install MongoDB locally!

**Steps:**
1. Go to https://www.mongodb.com/cloud/atlas
2. Create a free account
3. Create a new Project
4. Create a free Cluster (M0 is free forever)
5. Add a Database User (username & password)
6. Get your connection string
7. Update `.env` with your Atlas connection string:

```env
MONGO_URI=mongodb+srv://your_username:your_password@your_cluster.mongodb.net/yt-gurukul?retryWrites=true&w=majority
```

8. Restart your backend

**Note:** Replace `your_username`, `your_password`, and `your_cluster` with your actual Atlas credentials.

---

## 🐛 Common Errors & Solutions

### **Error 1: "MongoDB Connection Error: connect ECONNREFUSED 127.0.0.1:27017"**
**Problem:** MongoDB is not running on your computer.

**Solutions:**
- **Install MongoDB:** Download from https://www.mongodb.com/try/download/community
- **Use MongoDB Atlas:** Set up a free cloud database instead (see MongoDB Setup above)
- **Check if running:** `Get-Service MongoDB` (Windows) or `brew services list` (Mac)
- **Start MongoDB:** `net start MongoDB` (Windows)

---

### **Error 2: "Port 5000 already in use"**
**Problem:** Another app is using port 5000.

**Solutions:**
- Change PORT in `.env`:
  ```env
  PORT=5001
  ```
- Or find and close the app using port 5000:
  ```bash
  # Windows
  netstat -ano | findstr :5000
  taskkill /PID <process_id> /F
  ```

---

### **Error 3: CORS errors in frontend**
**Problem:** Frontend can't communicate with backend.

**Solutions:**
- Ensure `CLIENT_URL` in `.env` matches your frontend URL:
  ```env
  CLIENT_URL=http://localhost:5173
  ```
- Make sure frontend is running on the correct port
- Restart both frontend and backend
- Check browser console for exact error message

---

### **Error 4: ".env not loading"**
**Problem:** Environment variables are undefined.

**Solution:**
- Ensure `import "dotenv/config"` is at the top of `server.js`
- Restart the server
- Check that `.env` file exists in the backend folder

---

## 🔐 Security Best Practices

✅ **DO:**
- Keep `.env` file secret (never commit it)
- Use strong JWT_SECRET in production
- Use MongoDB Atlas with strong passwords for production
- Enable HTTPS in production
- Validate all user inputs

❌ **DON'T:**
- Commit `.env` to Git
- Use default or simple secrets
- Hardcode passwords or API keys
- Print sensitive data in logs
- Use `NODE_ENV=production` during development

---

## 📚 Next Steps

Once your backend is running successfully:

1. ✅ Create User model and authentication (login/signup)
2. ✅ Create API routes for student features
3. ✅ Integrate YouTube API for video search
4. ✅ Add MongoDB collections (Playlists, Notes, Progress)
5. ✅ Implement AI features

**But for now, your backend is ready to go!** 🎉

---

## 🤝 Frontend & Backend Communication

Your React frontend can now communicate with the backend:

```javascript
// Example: Fetch health status from frontend
async function checkBackendHealth() {
  try {
    const response = await fetch('http://localhost:5000/api/health', {
      credentials: 'include', // Important for cookies later!
    });
    const data = await response.json();
    console.log(data); // { success: true, message: "..." }
  } catch (error) {
    console.error('Backend is not running:', error);
  }
}
```

---

## 📖 Useful Resources

- **Express.js Docs:** https://expressjs.com/
- **MongoDB Docs:** https://docs.mongodb.com/
- **Mongoose Docs:** https://mongoosejs.com/
- **REST API Best Practices:** https://restfulapi.net/

---

## ✨ You're All Set!

Your YT-Gurukul backend is ready! 

Start the backend with `npm run dev` and you're good to go. Happy coding! 🚀

