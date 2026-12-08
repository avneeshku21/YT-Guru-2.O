#!/bin/bash
# YT-Gurukul Backend Quick Start Guide
# This file explains how to quickly start developing the backend

## 🎯 Quick Start (5 Minutes)

### 1️⃣ Install MongoDB (Choose One)

#### Option A: Local MongoDB (Windows)
```
1. Download: https://www.mongodb.com/try/download/community
2. Run installer
3. Click "Install MongoDB as a Service"
4. Done! MongoDB starts automatically
```

#### Option B: MongoDB Atlas (Cloud - No Installation)
```
1. Go to: https://www.mongodb.com/cloud/atlas
2. Create free account
3. Create a free cluster (M0)
4. Add database user (save credentials)
5. Copy connection string
6. Edit backend/.env:
   MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/yt-gurukul
```

### 2️⃣ Start the Backend

```bash
cd backend
npm run dev
```

**You should see:**
```
✓ MongoDB Connected: 127.0.0.1
✓ Backend running at: http://localhost:5000
✓ Health check: http://localhost:5000/api/health
```

### 3️⃣ Test It's Working

Open in browser:
```
http://localhost:5000/api/health
```

You should see:
```json
{
  "success": true,
  "message": "YT-Gurukul Backend is running successfully"
}
```

## ✅ Done! Backend is Ready!

---

## 📝 Common Commands

| Command | Purpose |
|---------|---------|
| `npm run dev` | Start backend with auto-restart (development) |
| `npm start` | Start backend without auto-restart (production) |
| `npm install` | Install dependencies |
| `npm list` | Show installed packages |

---

## 🔧 Project Structure Reminder

```
backend/
├── config/db.js        → Database connection
├── app.js             → Express setup
├── server.js          → Entry point (run this!)
├── .env               → Your secrets (DON'T SHARE!)
└── package.json       → Dependencies
```

---

## 🌐 Frontend & Backend URLs

| Part | URL | Port |
|------|-----|------|
| **Frontend** | http://localhost:5173 | 5173 |
| **Backend** | http://localhost:5000 | 5000 |

Both should run simultaneously (in different terminal windows).

---

## 🚫 If It Doesn't Work

### Backend won't start?
```
Error: MongoDB Connection Error
Solution: Install MongoDB or use MongoDB Atlas
```

### Port 5000 in use?
```
Solution: Edit backend/.env
Change: PORT=5000
To:     PORT=5001
Then restart backend
```

### Can't see /api/health?
```
Error: Cannot connect to http://localhost:5000/api/health
Solution: 
1. Make sure backend is running (npm run dev)
2. Wait 5 seconds for startup
3. Check terminal for error messages
4. Check if MongoDB is running
```

---

## 📚 File Locations

```
YT-Gurukul/
├── frontend/              ← React app (don't touch!)
├── backend/               ← Your backend
│   ├── .env              ← Secrets (Edit this for MongoDB)
│   ├── package.json      ← Dependencies
│   ├── server.js         ← Run this with npm run dev
│   ├── app.js            ← Express configuration
│   ├── config/db.js      ← Database connection
│   └── README.md         ← Detailed guide
└── BACKEND_SETUP_SUMMARY.md  ← This setup summary
```

---

## 🎓 What to Learn Next

1. **REST API Basics** - How HTTP requests/responses work
2. **Express Routes** - Create new endpoints
3. **MongoDB Collections** - Store data in database
4. **Mongoose Models** - Define data structure
5. **Authentication** - Login/signup functionality

---

## ❓ Questions?

Refer to `backend/README.md` for:
- Detailed folder explanations
- Package descriptions
- MongoDB setup guide
- Common errors & solutions
- Security best practices

---

**Happy Coding! 🚀**

Remember: 
- Backend runs at http://localhost:5000
- Frontend runs at http://localhost:5173
- Both should run at the same time
- Use `npm run dev` to start backend with auto-restart
