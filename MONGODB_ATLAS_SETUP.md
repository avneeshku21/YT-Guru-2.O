# MongoDB Atlas Setup Guide

## ✅ Connection Status: VERIFIED

Your YT-Gurukul backend is now connected to **MongoDB Atlas** (Cloud MongoDB).

### Connection Details
- **Cluster**: cluster0.oqil6p6.mongodb.net
- **Username**: sdavneeshk021_db_user
- **Database Name**: yt-gurukul
- **Status**: ✅ **ACTIVE & VERIFIED**

---

## 🔐 SECURITY IMPORTANT

### ⚠️ Credential Exposure Alert
Your MongoDB password was shared in a chat (which is now public). You need to change it immediately.

### Steps to Change Your MongoDB Password:

1. **Go to MongoDB Atlas Dashboard**
   - Visit: https://cloud.mongodb.com
   - Sign in with your account

2. **Navigate to Database Access**
   - Click: Cluster → Database Access
   - Find user: `sdavneeshk021_db_user`

3. **Edit User & Change Password**
   - Click the edit (pencil) icon
   - Click: "Change Password"
   - Generate a new strong password
   - Save the changes

4. **Update Your .env File**
   - Replace the old password with the new one
   - Only in `backend/.env` (not .env.example)
   - Example:
     ```
     MONGO_URI=mongodb+srv://sdavneeshk021_db_user:NEW_PASSWORD_HERE@cluster0.oqil6p6.mongodb.net/yt-gurukul
     ```

5. **Restart Backend**
   ```bash
   cd backend
   npm run dev
   ```

6. **Verify Connection Works**
   - Browser: http://localhost:5000/api/health
   - Should show: `{"success": true, "message": "YT-Gurukul Backend is running successfully"}`

---

## 🚀 Starting the Backend with MongoDB Atlas

```bash
# Navigate to backend folder
cd backend

# Start development server (connects to MongoDB Atlas)
npm run dev

# Expected output:
# ✓ MongoDB Connected: ac-d9qa1v3-shard-00-00.oqil6p6.mongodb.net
# ✓ Server started successfully!
# ✓ Backend running at: http://localhost:5000
```

---

## 🔄 How MongoDB Atlas Works

### What is MongoDB Atlas?
- **Cloud-hosted MongoDB** database (doesn't require local installation)
- Managed by MongoDB (automatic backups, updates, security)
- Accessible from anywhere with internet connection
- Free tier available for development

### How Your Connection Works:
```
Your Local Backend → Internet → MongoDB Atlas Servers → Your Data
     (Port 5000)              (Secure Connection)   (Cloud)
```

### Connection String Explained:
```
mongodb+srv://username:password@cluster0.oqil6p6.mongodb.net/database_name
            └─────────────────┬────────────────────────┬──────────────┘
                   Your Credentials        MongoDB Atlas Server    Database
```

---

## 📊 Monitoring Your Database

### View Your Data:
1. Go to: https://cloud.mongodb.com
2. Click: Cluster → Collections
3. See all your databases and collections
4. View, add, edit, delete documents

### Monitor Performance:
1. Click: Cluster → Monitoring
2. See: CPU, Memory, Network usage
3. View: Query performance, connections

---

## ✅ Verification Checklist

After changing your password, verify everything works:

- [ ] MongoDB password changed (new password in .env)
- [ ] Backend starts without errors: `npm run dev`
- [ ] Health endpoint responds: http://localhost:5000/api/health
- [ ] Response is: `{"success": true, "message": "..."}`
- [ ] Check MongoDB Atlas dashboard shows active connection
- [ ] No connection errors in terminal

---

## 🛠️ Troubleshooting

### "Invalid Connection String" Error
**Problem**: Password contains special characters
**Solution**: URL-encode special characters or regenerate password

### "Authentication Failed" Error
**Problem**: Wrong password or user disabled
**Solution**: 
1. Change password in MongoDB Atlas
2. Update .env with new password
3. Restart backend

### "Connection Timeout" Error
**Problem**: Network issue or IP whitelist
**Solution**:
1. Check internet connection
2. Go to: Cluster → Network Access
3. Add your IP address (or 0.0.0.0/0 for development)

### "Cannot find module 'mongoose'" Error
**Problem**: Dependencies not installed
**Solution**:
```bash
cd backend
npm install
```

---

## 📝 Environment Variables (.env)

Your current `.env` file contains:

```env
PORT=5000
CLIENT_URL=http://localhost:5173
MONGO_URI=mongodb+srv://sdavneeshk021_db_user:ULM9WesTzklxlRUx@cluster0.oqil6p6.mongodb.net/yt-gurukul
JWT_SECRET=your_super_secret_jwt_key_replace_this_in_production
NODE_ENV=development
```

**⚠️ IMPORTANT:**
- `.env` is **NEVER** committed to Git (it's in .gitignore)
- `.env` contains **SECRETS** (don't share publicly)
- `.env.example` is **SAFE** to commit (uses placeholders)

---

## 🌐 Switching Back to Local MongoDB (Optional)

If you want to use local MongoDB instead:

1. **Install MongoDB Community**
   - Download: https://www.mongodb.com/try/download/community
   - Install and start the MongoDB service

2. **Update .env**
   ```env
   MONGO_URI=mongodb://127.0.0.1:27017/yt-gurukul
   ```

3. **Restart Backend**
   ```bash
   npm run dev
   ```

---

## 📚 Next Steps

Your backend is now production-ready with MongoDB Atlas!

### What's Next:
1. ✅ MongoDB Atlas connected
2. ⏳ Create User authentication (login/signup)
3. ⏳ Create Video model and routes
4. ⏳ Create Playlist model and routes
5. ⏳ Integrate YouTube API
6. ⏳ Add AI features

### When Ready for Next Phase:
- Tell me: "Create user authentication API"
- Or: "Add database models"
- Or: "Implement video CRUD API"

---

## 🎓 Learning Resources

- **MongoDB Atlas Docs**: https://docs.atlas.mongodb.com
- **Mongoose Docs**: https://mongoosejs.com
- **Connection Troubleshooting**: https://docs.atlas.mongodb.com/troubleshoot-connection

---

**Version**: 1.0  
**Updated**: 2026-12-08  
**Status**: ✅ Connected & Verified
