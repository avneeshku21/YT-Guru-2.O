# 🚀 GET STARTED WITH YT-GURUKUL BACKEND

> **Goal:** Start your backend in 2 minutes and verify it works!

---

## ⏱️ Quick Start Timeline

| Time | Task | Status |
|------|------|--------|
| 0:00 | Ensure MongoDB is running | ⏳ Do this first |
| 0:30 | Open Terminal in `backend/` folder | ✅ Easy |
| 1:00 | Run `npm run dev` | ⚡ Fast |
| 1:30 | Wait for startup message | ⏳ Takes ~10-20 sec |
| 2:00 | Test health endpoint | ✅ Done! |

---

## 📋 Prerequisite Checklist

Before you start, check these:

- [ ] **MongoDB is installed** (or use MongoDB Atlas)
  - Download: https://www.mongodb.com/try/download/community
  - Or sign up for Atlas: https://www.mongodb.com/cloud/atlas
  - If using local: Make sure `mongod` service is running

- [ ] **Backend folder exists**
  - Location: `E:\Avneesh\YT-Gurukul\backend\`
  - Should contain: `server.js`, `app.js`, `package.json`, `.env`

- [ ] **Dependencies are installed**
  - Run once: `cd backend && npm install`
  - Should show: "added 131 packages"

- [ ] **Environment file exists**
  - File: `backend/.env`
  - Should have: `PORT=5000`, `MONGO_URI`, `JWT_SECRET`

---

## 🎬 Step-by-Step Startup

### Step 1️⃣: Open Terminal

**Option A: Using Windows PowerShell**
```powershell
# Press Win+R, type "powershell", press Enter
# Then type:
cd E:\Avneesh\YT-Gurukul\backend
```

**Option B: Using Command Prompt (cmd)**
```cmd
# Press Win+R, type "cmd", press Enter
# Then type:
cd E:\Avneesh\YT-Gurukul\backend
```

**Option C: Using VS Code**
1. Open VS Code
2. Click Terminal → New Terminal
3. Navigate: `cd backend`

---

### Step 2️⃣: Start the Server

Type this in your terminal:

```bash
npm run dev
```

**Expected Output:**

```
$ npm run dev

> yt-gurukul@1.0.0 dev
> nodemon server.js

[nodemon] 3.0.1
[nodemon] to restart at any time, type `rs`
[nodemon] watching path(s): *.*
[nodemon] watching extensions: js,json

Connected to MongoDB at: 127.0.0.1
⚡ Backend running at: http://localhost:5000
📡 Health Check: http://localhost:5000/api/health
```

✅ **If you see this, everything is working!**

---

### Step 3️⃣: Test the Backend

**Option A: Use Your Browser**

1. Open browser (Chrome, Firefox, Edge, etc.)
2. Visit: `http://localhost:5000/api/health`
3. You should see:
   ```json
   {
     "success": true,
     "message": "YT-Gurukul Backend is running successfully"
   }
   ```

**Option B: Use Terminal (curl)**

Open a NEW terminal window and type:

```bash
curl http://localhost:5000/api/health
```

**Option C: Use PowerShell**

```powershell
$response = Invoke-WebRequest -Uri "http://localhost:5000/api/health" -UseBasicParsing
$response.Content | ConvertFrom-Json | ConvertTo-Json
```

**Option D: Use VSCode REST Client Extension**

1. Install "REST Client" extension (by Huachao Mao)
2. Create file: `test.http` or `test.rest`
3. Add:
   ```http
   GET http://localhost:5000/api/health
   ```
4. Click "Send Request"

---

## ✅ Verification Checklist

After startup, verify these:

- [ ] Terminal shows "Connected to MongoDB"
- [ ] Terminal shows "Backend running at: http://localhost:5000"
- [ ] Health endpoint returns `{"success": true, "message": "..."}`
- [ ] No error messages in terminal
- [ ] No 404 or 500 errors
- [ ] Frontend still works at http://localhost:5173 (if running)

---

## 🛑 Troubleshooting

### ❌ Error: "EADDRINUSE: address already in use :::5000"

**Problem:** Port 5000 is already in use  
**Solution:** 
- Change PORT in `.env` to 5001 or 5002
- Then restart: `npm run dev`

### ❌ Error: "Cannot connect to MongoDB"

**Problem:** MongoDB is not running  
**Solution:**
- **Windows:** Start MongoDB Community Service
  - Press Win+R → `services.msc` → Find "MongoDB Server" → Right-click → Start
  - Or download from: https://www.mongodb.com/try/download/community

- **MongoDB Atlas (Cloud):**
  - Sign up: https://www.mongodb.com/cloud/atlas
  - Update MONGO_URI in `.env` with your connection string
  - Format: `mongodb+srv://user:pass@cluster.mongodb.net/yt-gurukul`

### ❌ Error: "Cannot find module 'express'"

**Problem:** Dependencies not installed  
**Solution:**
```bash
cd backend
npm install
```

### ❌ Error: "ENOENT: no such file or directory, open '.env'"

**Problem:** .env file doesn't exist  
**Solution:**
1. Copy `.env.example` to `.env`
   ```bash
   cp .env.example .env
   ```
2. Or manually create `.env` with:
   ```env
   PORT=5000
   CLIENT_URL=http://localhost:5173
   MONGO_URI=mongodb://127.0.0.1:27017/yt-gurukul
   JWT_SECRET=your_secret_key
   NODE_ENV=development
   ```

### ❌ Error: "CORS blocked by browser"

**Problem:** Frontend can't reach backend  
**Solution:**
- Verify CLIENT_URL in `.env` is `http://localhost:5173`
- Verify frontend is on port 5173
- Restart backend after changing .env

### ❌ Nothing happens, terminal is empty

**Problem:** nodemon might be waiting for file changes  
**Solution:**
- Press Ctrl+C to stop
- Run: `node server.js` instead of `npm run dev`

---

## 🎮 Commands Reference

### Essential Commands

```bash
# Start development server (auto-restarts on file changes)
npm run dev

# Start production server (runs once)
npm start

# Install dependencies
npm install

# Install a new package
npm install package-name

# Install development package
npm install -D package-name

# Stop the server
# Press: Ctrl+C

# Install all from package.json
npm install
```

### Troubleshooting Commands

```bash
# Check if MongoDB is running
# (If using local MongoDB)

# Windows PowerShell:
Get-Service mongod

# Check if port 5000 is in use:
# Windows PowerShell:
Get-NetTCPConnection -LocalPort 5000

# Kill process on port 5000:
# Windows PowerShell:
Stop-Process -Id (Get-NetTCPConnection -LocalPort 5000).OwningProcess -Force
```

---

## 📞 Still Stuck?

### Check These Files

1. **[QUICK_REFERENCE.md](./QUICK_REFERENCE.md)**
   - Quick lookup for commands and common issues

2. **[backend/README.md](./backend/README.md)**
   - Complete backend documentation
   - Detailed explanations

3. **[FILE_REFERENCE.md](./FILE_REFERENCE.md)**
   - Visual guide to all files
   - Architecture diagrams

4. **[DOCUMENTATION_INDEX.md](./DOCUMENTATION_INDEX.md)**
   - Complete documentation index

---

## 🎯 Your Next Steps

After successful startup, you can:

1. **Explore the Backend Code**
   - Open `backend/app.js` to see middleware
   - Open `backend/server.js` to see startup logic
   - Open `backend/config/db.js` to see database connection

2. **Test API Communication**
   - Try making requests from frontend to backend
   - Verify CORS is working

3. **Start Building Features**
   - Create new routes in `backend/routes/`
   - Create models in `backend/models/`
   - Create controllers in `backend/controllers/`

4. **Read the Documentation**
   - Understand folder structure
   - Learn how each part works
   - Get ready for next phase

---

## ✨ Success Indicators

Your backend is working perfectly if:

✅ Terminal shows startup messages without errors  
✅ Health endpoint returns JSON response  
✅ No "Cannot GET /api/health" errors  
✅ No CORS errors in browser console  
✅ No database connection errors  
✅ Frontend still loads independently  

---

## 🚀 You're Ready!

**Default Command:**
```bash
cd backend && npm run dev
```

**Expected Result:**
```
Connected to MongoDB at: 127.0.0.1
⚡ Backend running at: http://localhost:5000
📡 Health Check: http://localhost:5000/api/health
```

---

## 📝 Notes

- Keep terminal open while developing
- Use Ctrl+C to stop the server
- Changes to files auto-restart server (thanks to nodemon)
- .env file is ignored by Git (secrets stay safe)
- Frontend runs on port 5173, backend on 5000

---

## 🎓 Want to Learn More?

- **Express.js:** https://expressjs.com/starter/basic-routing.html
- **MongoDB:** https://docs.mongodb.com/manual/
- **Mongoose:** https://mongoosejs.com/docs/
- **REST APIs:** https://restfulapi.net/

---

## 🎉 Congratulations!

Your backend is running! You're ready to start building! 🚀

**Questions?** Check the documentation files or re-read the troubleshooting section above.

---

*Setup Status: ✅ COMPLETE*  
*Backend: ✅ READY TO USE*  
*Time to Start: 2 minutes*  
*Difficulty: Beginner-Friendly*
