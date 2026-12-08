# YT-Gurukul Backend - File Reference Guide

## 📂 Complete Folder Structure

```
YT-Gurukul/
│
├── 📁 frontend/                    ← Your React app (unchanged)
│   ├── src/
│   ├── public/
│   ├── package.json
│   ├── vite.config.js
│   └── index.html
│
├── 📁 backend/                     ← NEW: Your Express backend ✨
│   │
│   ├── 📁 config/
│   │   └── db.js                   ← MongoDB connection
│   │
│   ├── 📁 controllers/             ← (empty - ready for controllers)
│   │
│   ├── 📁 middleware/              ← (empty - ready for middleware)
│   │
│   ├── 📁 models/                  ← (empty - ready for models)
│   │
│   ├── 📁 routes/                  ← (empty - ready for routes)
│   │
│   ├── 📁 services/
│   │   └── 📁 youtube/             ← (empty - ready for YouTube API)
│   │
│   ├── 📁 utils/                   ← (empty - ready for utilities)
│   │
│   ├── 📄 app.js                   ← Express app configuration
│   ├── 📄 server.js                ← Server entry point
│   ├── 📄 package.json             ← Dependencies list
│   ├── 🔐 .env                     ← Environment variables (KEEP SECRET!)
│   ├── 📄 .env.example             ← Safe template
│   ├── 🚫 .gitignore               ← Git ignore rules
│   └── 📄 README.md                ← Detailed backend guide
│
├── 📄 QUICK_START.md               ← 5-minute quick start
├── 📄 BACKEND_SETUP_SUMMARY.md     ← Complete setup summary
└── 📄 README.md                    ← Main project README
```

---

## 📄 File Descriptions

### **server.js** - Start Here! 🚀
**Purpose:** Entry point of your backend  
**What it does:**
- Loads `.env` file
- Imports Express app and MongoDB connection
- Starts server on port 5000
- Shows startup messages

**When you run:** `npm run dev`

```javascript
// In your terminal:
> npm run dev
> nodemon server.js

✓ MongoDB Connected: 127.0.0.1
✓ Backend running at: http://localhost:5000
```

---

### **app.js** - Express Setup 🛠️
**Purpose:** Configure Express application  
**What it does:**
- Sets up middleware (CORS, JSON parser, cookie parser)
- Defines health check route (`GET /api/health`)
- Handles 404 errors
- Centralized error handling

**Used by:** server.js imports this

---

### **config/db.js** - Database Connection 🗄️
**Purpose:** Connect to MongoDB  
**What it does:**
- Uses Mongoose to connect to MongoDB
- Reads connection string from `.env`
- Handles connection errors
- Shows success/error messages

**Used by:** server.js imports this

---

### **package.json** - Dependencies 📦
**Purpose:** Lists all npm packages and scripts  
**Key configurations:**
```json
{
  "type": "module",              ← Use ES Modules (import/export)
  "scripts": {
    "dev": "nodemon server.js",  ← npm run dev (with auto-restart)
    "start": "node server.js"    ← npm start (single run)
  }
}
```

**Installed packages:**
- `express` - Web framework
- `mongoose` - MongoDB ORM
- `cors` - Frontend communication
- `dotenv` - Environment variables
- `cookie-parser` - Cookie handling
- `bcryptjs` - Password hashing
- `jsonwebtoken` - JWT tokens
- `nodemon` (dev) - Auto-restart

---

### **.env** - Secrets & Configuration 🔐
**Purpose:** Store environment-specific configuration  
**What's inside:**
```
PORT=5000                              # Server port
CLIENT_URL=http://localhost:5173       # Frontend URL
MONGO_URI=mongodb://127.0.0.1:...      # Database URL
JWT_SECRET=your_secret_key             # Auth secret
NODE_ENV=development                   # dev or prod
```

**⚠️ IMPORTANT:**
- **NEVER commit this to Git!**
- Keep this file secret
- Never share it with others
- Change secrets in production

**How it works:**
1. `server.js` loads `.env` using `import "dotenv/config"`
2. Environment variables become available via `process.env`
3. All files can access: `process.env.PORT`, `process.env.MONGO_URI`, etc.

---

### **.env.example** - Safe Template 📋
**Purpose:** Share project setup without exposing secrets  
**What's inside:** Same as `.env` but with fake/placeholder values

**Usage:**
1. Commit this to Git ✅
2. Share with teammates
3. They can copy: `cp .env.example .env`
4. They update with their own secrets

---

### **.gitignore** - Don't Track These Files 🚫
**Purpose:** Tell Git to ignore sensitive/unnecessary files  
**What's ignored:**
- `.env` (secrets!)
- `node_modules/` (reinstall with npm install)
- Logs, build files, IDE settings

---

### **README.md** - Detailed Guide 📚
**Purpose:** Comprehensive backend setup guide  
**What's inside:**
- Folder structure explanation
- Package descriptions
- MongoDB setup (local & Atlas)
- Testing instructions
- Common errors & solutions
- Security best practices
- Frontend integration

---

## 🔄 How Files Talk to Each Other

```
1. User runs: npm run dev
   ↓
2. npm executes: nodemon server.js
   ↓
3. server.js:
   - Loads .env (import "dotenv/config")
   - Imports app.js
   - Imports db.js and connects to MongoDB
   ↓
4. app.js:
   - Sets up Express middleware
   - Defines routes
   - Exports app
   ↓
5. server.js:
   - Starts Express on port 5000
   ↓
6. Browser/Postman requests http://localhost:5000/api/health
   ↓
7. Express routes the request
   ↓
8. Response sent back: { success: true, message: "..." }
```

---

## 🎯 Ready-to-Use Code Snippets

### **Starting the Backend**
```bash
cd backend
npm run dev
```

### **Testing Health Endpoint**
```bash
# In browser:
http://localhost:5000/api/health

# In terminal (curl):
curl http://localhost:5000/api/health

# In JavaScript:
const res = await fetch('http://localhost:5000/api/health');
const data = await res.json();
console.log(data);
```

### **Environment Variables in Code**
```javascript
// Access environment variables
const port = process.env.PORT;           // 5000
const clientUrl = process.env.CLIENT_URL; // http://localhost:5173
const dbUri = process.env.MONGO_URI;     // mongodb://127.0.0.1:27017/yt-gurukul
```

---

## 📊 Data Flow Diagram

```
┌─────────────────────────────────┐
│   Frontend (React @ 5173)       │
└──────────────┬──────────────────┘
               │ HTTP Request
               │ (with CORS check)
               ▼
┌─────────────────────────────────┐
│ app.js (Express Setup)          │
├─────────────────────────────────┤
│ ✓ CORS middleware               │
│ ✓ JSON parser                   │
│ ✓ Cookie parser                 │
│ ✓ Routes                        │
│ ✓ Error handling                │
└──────────────┬──────────────────┘
               │
               ▼ Processes request
               │
      ┌────────────────────┐
      │ GET /api/health    │
      └────────────────────┘
               │
               ▼ Returns JSON
               │
       ┌───────────────────┐
       │ { success: true } │
       └───────┬───────────┘
               │
               ▼ Sends response
┌─────────────────────────────────┐
│   Frontend Shows Response       │
└─────────────────────────────────┘
```

---

## 🚀 Startup Sequence

```
Terminal: npm run dev
    │
    ├─► nodemon starts watching files
    │
    ├─► node runs server.js
    │
    ├─► "import dotenv/config"
    │   └─► Loads .env variables
    │
    ├─► "import app from app.js"
    │   └─► Express middleware configured
    │
    ├─► "import connectDB from config/db.js"
    │   └─► Mongoose connection initialized
    │
    ├─► "await connectDB()"
    │   └─► Connects to MongoDB
    │       ├─► Success: "✓ MongoDB Connected"
    │       └─► Error: "✗ MongoDB Connection Error"
    │
    ├─► "app.listen(PORT)"
    │   └─► Server starts listening
    │
    └─► Shows messages:
        ✓ MongoDB Connected: 127.0.0.1
        ✓ Backend running at: http://localhost:5000
        ✓ Health check: http://localhost:5000/api/health

Result: Backend is running! 🎉
```

---

## 📋 Checklists

### **Before Starting Backend**
- [ ] MongoDB installed or Atlas account created
- [ ] `.env` file exists with MONGO_URI
- [ ] All dependencies installed (`npm install`)

### **Starting Backend**
- [ ] Run: `cd backend && npm run dev`
- [ ] Wait for: "✓ Backend running at http://localhost:5000"
- [ ] No errors in terminal

### **Testing Backend**
- [ ] Open: http://localhost:5000/api/health
- [ ] Should see: `{ "success": true, "message": "..." }`

### **Frontend Integration**
- [ ] Frontend runs on http://localhost:5173
- [ ] Frontend can fetch from backend
- [ ] No CORS errors in browser console

---

## 🔧 Troubleshooting Quick Links

| Issue | File to Check | Solution |
|-------|----------------|----------|
| MongoDB not connecting | `.env` | Update MONGO_URI or install MongoDB |
| Port 5000 in use | `.env` | Change PORT to 5001 |
| Cannot find module | `package.json` | Run `npm install` |
| CORS errors | `app.js` | Verify CLIENT_URL in `.env` |
| .env not loading | `server.js` | Check `import "dotenv/config"` exists |
| Health check 404 | `app.js` | Verify route is defined |

---

## ✨ You Now Know:
- ✅ Where each file is located
- ✅ What each file does
- ✅ How files communicate
- ✅ How to start the backend
- ✅ How to test the backend
- ✅ How to handle environment variables

---

**Happy coding!** 🚀

*If you need details, check `backend/README.md`*
