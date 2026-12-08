# 🚀 YT-Gurukul Backend - Quick Reference Card

## ⚡ 30-Second Setup Reminder

```bash
# 1. Install MongoDB first
#    Download: https://www.mongodb.com/try/download/community

# 2. Navigate to backend
cd backend

# 3. Start development server
npm run dev

# 4. Test health endpoint
curl http://localhost:5000/api/health
# Or open in browser: http://localhost:5000/api/health
```

---

## 📁 Files at a Glance

| File | Purpose | Edit? |
|------|---------|-------|
| **server.js** | Entry point, starts server | ✅ When adding features |
| **app.js** | Express config, middleware, routes | ✅ When adding routes |
| **config/db.js** | MongoDB connection | ⚠️ Only if DB config changes |
| **.env** | Secrets (PORT, MONGO_URI, JWT_SECRET) | 🔐 Keep confidential |
| **.env.example** | Safe template | ✅ Share with team |
| **.gitignore** | Git ignore rules | ⚠️ Rarely needed |
| **package.json** | Dependencies list | ✅ When adding packages |
| **README.md** | Detailed documentation | ✅ Keep updated |

---

## 🎯 npm Commands

```bash
# Start development server (with auto-restart)
npm run dev

# Start production server (single run)
npm start

# Install new package
npm install package-name

# Install dev package
npm install -D package-name
```

---

## 📡 API Endpoints Ready Now

```
✅ GET /api/health
   → Response: { "success": true, "message": "..." }
   → Purpose: Verify backend is running
```

---

## 🔐 Environment Variables Reference

```env
PORT=5000                                    # Server port
CLIENT_URL=http://localhost:5173             # Frontend URL (for CORS)
MONGO_URI=mongodb://127.0.0.1:27017/yt-gurukul  # Database URL
JWT_SECRET=your_long_random_secret          # Auth token secret
NODE_ENV=development                        # dev or production
```

---

## 🗂️ Folder Organization

```
controllers/  → API request handlers
models/       → Database schemas (User, Video, etc.)
routes/       → API endpoint definitions
services/     → Business logic (YouTube API, etc.)
middleware/   → Custom middleware
utils/        → Helper functions
config/       → Configuration files (db.js)
```

---

## 🚨 Common Issues & Quick Fixes

| Issue | Fix |
|-------|-----|
| **"MongoDB Connection Error"** | Install MongoDB or use Atlas |
| **"Port 5000 already in use"** | Change PORT in .env |
| **"Cannot find module"** | Run `npm install` |
| **CORS errors** | Verify CLIENT_URL in .env matches frontend URL |
| **Backend doesn't restart on save** | Ensure nodemon is installed |

---

## 🛠️ Development Workflow

```
1. Make code changes
2. Save file
3. Terminal shows auto-restart (nodemon)
4. Test endpoint (browser or curl)
5. Debug via terminal output
6. Repeat
```

---

## 📊 Backend Status Check

```bash
# Terminal output should show:
✓ MongoDB Connected: 127.0.0.1
✓ Backend running at: http://localhost:5000
✓ Health check: http://localhost:5000/api/health

# If any errors, check:
1. .env file (all variables set)
2. MongoDB is running
3. Port 5000 is available
4. npm install was successful
```

---

## 🔄 Frontend ↔️ Backend Communication

```javascript
// Frontend code (React)
const response = await fetch('http://localhost:5000/api/health', {
  credentials: 'include'  // Send cookies
});
const data = await response.json();
console.log(data);  // { success: true, ... }
```

**Key Points:**
- Frontend: `http://localhost:5173`
- Backend: `http://localhost:5000`
- CORS is configured ✅
- Credentials enabled ✅

---

## 📝 Adding Your First API

```javascript
// 1. Create in backend/routes/videoRoutes.js
import express from 'express';
const router = express.Router();

router.get('/all', (req, res) => {
  res.json({ videos: [] });
});

export default router;

// 2. Import in app.js
import videoRoutes from './routes/videoRoutes.js';

// 3. Register route in app.js
app.use('/api/videos', videoRoutes);

// 4. Test
http://localhost:5000/api/videos/all
```

---

## 🔐 Security Reminders

```
🔒 ALWAYS:
✓ Store secrets in .env
✓ Add .env to .gitignore
✓ Use process.env for secrets
✓ Never hardcode passwords/keys

❌ NEVER:
✗ Commit .env to Git
✗ Hardcode API keys
✗ Print secrets in console
✗ Share .env with others
✗ Use same secrets in production
```

---

## 📚 Documentation Location

```
backend/README.md              ← Comprehensive guide
QUICK_START.md                 ← 5-minute start
BACKEND_SETUP_SUMMARY.md       ← Complete overview
FILE_REFERENCE.md              ← File descriptions
```

---

## ✅ Ready to Code!

### Next Steps:
1. ✅ Install MongoDB
2. ✅ Run `cd backend && npm run dev`
3. ✅ Test `http://localhost:5000/api/health`
4. ✅ Open in VSCode: `code backend/`
5. ✅ Start building APIs!

### Not Yet:
- ❌ User authentication
- ❌ Database models
- ❌ YouTube integration
- ❌ AI features

---

## 🎓 Quick Learning Path

```
Day 1: Understand folder structure
       Read backend/README.md

Day 2: Create simple API endpoint
       Add route in routes/
       Add controller in controllers/

Day 3: Connect to MongoDB
       Create model in models/
       Query database in controller

Day 4: Add authentication
       Implement login/signup
       Use JWT tokens

Day 5: Integrate YouTube API
       Add YouTube logic in services/
       Create endpoints for video search

Day 6: Add AI features
       Implement recommendations
       Create chat features
```

---

## 🚀 Launch Checklist

Before going to production:

```
⚠️ Security:
  [ ] Change JWT_SECRET
  [ ] Update MONGO_URI for production DB
  [ ] Set NODE_ENV=production
  [ ] Review .gitignore
  [ ] Check for hardcoded secrets

⚠️ Configuration:
  [ ] Set proper PORT
  [ ] Update CLIENT_URL for production frontend
  [ ] Add error logging
  [ ] Configure HTTPS
  [ ] Set up monitoring

⚠️ Testing:
  [ ] All endpoints tested
  [ ] Error handling verified
  [ ] Database backup configured
  [ ] Load tested
```

---

## 📞 Quick Help

### "How do I...?"

```
Add a new package?
→ npm install package-name

Create a new route?
→ backend/routes/newRoutes.js

Connect to MongoDB?
→ Already done! config/db.js

Use environment variables?
→ process.env.VARIABLE_NAME

Test an API?
→ Browser or curl or Postman

Stop the server?
→ Ctrl+C in terminal

Restart the server?
→ Save any file (nodemon auto-restarts)

Access database?
→ MongoDB Compass (GUI)
→ mongosh (CLI)
```

---

## 🎉 You're All Set!

Your backend is ready. Time to code! 

```
cd backend
npm run dev
```

**Happy Coding!** 🚀
