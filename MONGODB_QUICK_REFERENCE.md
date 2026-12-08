# MongoDB Atlas Quick Reference Card

## 🚀 60-Second Setup

### Your Connection
```
Cluster:    cluster0.oqil6p6.mongodb.net
Database:   yt-gurukul
User:       sdavneeshk021_db_user
Status:     ✅ CONNECTED
```

### Start Backend
```bash
cd backend
npm run dev
```

### Test Connection
```bash
curl http://localhost:5000/api/health
# Response: {"success": true, "message": "..."}
```

---

## 🔐 SECURITY (DO THIS TODAY!)

```bash
# 1. Change your MongoDB password at:
https://cloud.mongodb.com
→ Cluster → Database Access → Edit User → Change Password

# 2. Update backend/.env with new password:
MONGO_URI=mongodb+srv://sdavneeshk021_db_user:NEW_PASSWORD@cluster0.oqil6p6.mongodb.net/yt-gurukul

# 3. Restart backend:
npm run dev

# 4. Verify it works:
curl http://localhost:5000/api/health
```

---

## 📊 Manage Database

| Task | Steps |
|------|-------|
| **View Data** | MongoDB Atlas → Cluster → Collections |
| **Add Data** | Collections → Database → Add Document |
| **Monitor** | Cluster → Monitoring → View CPU/Memory |
| **Check Logs** | Cluster → Audit & Logs → Recent Activity |
| **Whitelist IP** | Cluster → Network Access → Add IP |
| **Enable 2FA** | Account Settings → 2FA → Enable |

---

## 🔄 Connection String Format

```
mongodb+srv://username:password@cluster.mongodb.net/database?options
```

**Your Connection:**
```
mongodb+srv://sdavneeshk021_db_user:PASSWORD@cluster0.oqil6p6.mongodb.net/yt-gurukul
```

---

## 🛠️ Common Tasks

### Generate Strong Password
```bash
# PowerShell
[string]::Join('', ((48..122) | Get-Random -Count 20 | % {[char]$_}))

# Or use an online generator
# https://www.lastpass.com/password-generator
```

### Check Connection in Node.js
```javascript
import mongoose from 'mongoose';

const mongoURI = process.env.MONGO_URI;
console.log('Connecting to:', mongoURI.split('@')[1]); // Don't log password!

mongoose.connect(mongoURI)
  .then(() => console.log('✓ Connected to MongoDB'))
  .catch(err => console.error('✗ Connection failed:', err));
```

### Monitor Connection
```javascript
mongoose.connection.on('error', err => console.error('MongoDB Error:', err));
mongoose.connection.on('disconnected', () => console.warn('MongoDB Disconnected'));
mongoose.connection.on('reconnected', () => console.log('✓ MongoDB Reconnected'));
```

---

## ⚠️ Error Quick Fixes

| Error | Cause | Fix |
|-------|-------|-----|
| `Authentication failed` | Wrong password | Change password, update .env |
| `Connection timeout` | IP not whitelisted | Add IP in Network Access |
| `Cannot connect` | Internet down | Check connection, firewall |
| `ECONNREFUSED` | Server not running | Run: `npm run dev` |
| `Invalid connection string` | Syntax error | Check MONGO_URI format |

---

## 📝 .env Template

```env
# MongoDB Atlas
PORT=5000
CLIENT_URL=http://localhost:5173
MONGO_URI=mongodb+srv://sdavneeshk021_db_user:YOUR_PASSWORD@cluster0.oqil6p6.mongodb.net/yt-gurukul
JWT_SECRET=your-secret-key-here-16-chars-min
NODE_ENV=development
```

**⚠️ Rules:**
- ✅ Save as: `backend/.env`
- ✅ Never commit to Git
- ✅ Keep password safe
- ✅ Use `.env.example` for sharing

---

## 🌐 Network Access (Whitelisting)

### For Development
```
Add IP: 0.0.0.0/0 (Allow all)
```

### For Production
```
Add IP: Your Server IP Only
Example: 203.0.113.42/32
```

**Steps:**
1. Go to: https://cloud.mongodb.com
2. Cluster → Network Access
3. Add IP Address → Add Current IP
4. Click: Confirm

---

## 🔑 Password Security Rules

```
✅ At least 16 characters
✅ Mix: UPPER + lower + 123 + !@#
✅ No dictionary words
✅ No personal info
✅ Unique for MongoDB
✅ Store in password manager
```

**Bad:** `password123`, `mongodb123`  
**Good:** `M7!xK2#qR9@vL5$dT8&nP4*wB`

---

## 📚 Keyboard Shortcuts

```bash
# Start development server
npm run dev

# Stop server
Ctrl + C

# Restart server (auto with nodemon)
rs (then Enter)

# View MongoDB version
npm list mongoose

# View all npm packages
npm list --depth=0

# Update packages
npm update

# Install specific version
npm install mongoose@7.5.0
```

---

## 🔗 Important Links

| Resource | URL |
|----------|-----|
| **MongoDB Atlas** | https://cloud.mongodb.com |
| **Cluster Dashboard** | https://cloud.mongodb.com/v2/cluster0 |
| **Atlas Docs** | https://docs.atlas.mongodb.com |
| **Mongoose Docs** | https://mongoosejs.com |
| **Connection Troubleshoot** | https://docs.atlas.mongodb.com/troubleshoot-connection |

---

## ✅ Daily Checklist

- [ ] Backend starts with `npm run dev`
- [ ] Health endpoint responds: http://localhost:5000/api/health
- [ ] MongoDB password is strong (16+ chars)
- [ ] `.env` file is secure (not committed)
- [ ] `.env.example` updated for team
- [ ] No secrets in code or logs
- [ ] 2FA enabled on MongoDB Atlas
- [ ] Team members informed of security rules

---

## 🎯 Next: User Authentication

When ready, implement:

```bash
# 1. User Model (Mongoose schema)
backend/models/User.js

# 2. Auth Routes (register, login)
backend/routes/authRoutes.js

# 3. Auth Controller (business logic)
backend/controllers/authController.js

# 4. Middleware (verify token)
backend/middleware/authMiddleware.js
```

Ask me: *"Create user authentication API"*

---

**Version:** 1.0  
**Updated:** 2026-12-08  
**Status:** ✅ Connected & Secure
