# 🔐 Security Best Practices for YT-Gurukul

## ⚠️ IMMEDIATE ACTION REQUIRED

### Your MongoDB Password Was Exposed
You shared your MongoDB password in a chat message, which is now potentially public.

**CHANGE YOUR PASSWORD IMMEDIATELY:**

1. Go to: https://cloud.mongodb.com
2. Click: Cluster → Database Access
3. Find user: `sdavneeshk021_db_user`
4. Click edit (pencil icon)
5. Click "Change Password"
6. Generate a **strong new password**
7. Update your backend `.env` file with the new password
8. Restart the backend

---

## 🛡️ Credential Security Rules

### ❌ NEVER DO THIS:
- ❌ Share passwords in chat/email/messages
- ❌ Commit `.env` file to Git
- ❌ Commit `.env` to GitHub/public repositories
- ❌ Hardcode credentials in source code
- ❌ Use same password for multiple services
- ❌ Share credentials via unencrypted channels
- ❌ Use weak passwords (minimum 12 characters)
- ❌ Expose credentials in error messages/logs

### ✅ DO THIS INSTEAD:
- ✅ Store all secrets in `.env` file (not committed to Git)
- ✅ Use `.env.example` for safe sharing (with placeholders)
- ✅ Use strong, unique passwords (16+ characters)
- ✅ Rotate passwords regularly (every 3-6 months)
- ✅ Use password managers (1Password, Lastpass, Bitwarden)
- ✅ Enable two-factor authentication (2FA) on MongoDB Atlas
- ✅ Restrict database access with IP whitelisting
- ✅ Use environment-specific credentials (dev, staging, production)

---

## 📋 .env File Security

### What is .env?
- Configuration file containing **secrets and sensitive data**
- Loaded by `dotenv` package at application startup
- Read by application to configure database, API keys, etc.

### .env File Structure
```env
# Database credentials (SECRETS!)
MONGO_URI=mongodb+srv://user:password@cluster.mongodb.net/database

# API Keys (SECRETS!)
YOUTUBE_API_KEY=your_api_key_here
JWT_SECRET=your_jwt_secret_here

# Configuration (safe)
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

### .env Security Checklist
- ✅ File is in `.gitignore` (not committed)
- ✅ Permissions set to read-only by owner only (chmod 600 on Unix)
- ✅ Backed up securely (password manager or secure vault)
- ✅ Not shared publicly or in messages
- ✅ Contains only development credentials (not production)
- ✅ Rotated when any secret is compromised

### Verify .env is Ignored
```bash
# Check if .env is in .gitignore
cat .gitignore
# Should contain: .env

# Verify .env is not in Git
git status
# Should NOT show: backend/.env
```

---

## 🔑 Password Security

### Strong Password Guidelines
- ✅ **At least 16 characters** (longer is better)
- ✅ **Mix of character types**: UPPERCASE, lowercase, numbers, symbols
- ✅ **No dictionary words** or personal information
- ✅ **No sequential patterns** (abc123, 123456)
- ✅ **Unique** for each service (don't reuse passwords)

### Example Strong Passwords
```
❌ Bad:        password123, mongodb123, abc12345, MyPassword
✅ Good:       7#mK9$xL2@qR8vN&pB4!dT5w (random generated)
✅ Good:       MongoDB@YTGurukul#2026$Cluster (meaningful + random)
✅ Good:       Use password manager to generate (Bitwarden, 1Password)
```

### Password Manager Setup
Recommended tools:
- **Bitwarden** (free, open-source) - bitwarden.com
- **1Password** (paid, enterprise) - 1password.com
- **Lastpass** (freemium) - lastpass.com
- **KeePass** (free, local) - keepass.info

Steps:
1. Install password manager
2. Create strong master password
3. Store all credentials securely
4. Never share master password
5. Use auto-fill for passwords

---

## 🔄 Git Security

### Prevent Accidentally Committing .env

#### 1. Verify .gitignore
```bash
# Check if .env is listed
cat .gitignore
```

Should contain:
```
.env
.env.local
.env.*.local
node_modules/
```

#### 2. Remove .env if Accidentally Committed
```bash
# Remove from Git history (but keep local file)
git rm --cached .env

# Verify it's removed
git status

# Commit the removal
git commit -m "Remove .env from repository (sensitive credentials)"

# Push to repository
git push
```

#### 3. Use Pre-commit Hooks (Advanced)
Create `.git/hooks/pre-commit`:
```bash
#!/bin/bash
# Prevent .env from being committed

if git diff --cached --name-only | grep -E '\.env'; then
    echo "❌ ERROR: Attempting to commit .env file (contains secrets!)"
    echo "✅ This file should be in .gitignore"
    exit 1
fi
exit 0
```

Make executable:
```bash
chmod +x .git/hooks/pre-commit
```

---

## 🌐 Network Security

### MongoDB Atlas IP Whitelisting

#### For Development:
1. Go to: https://cloud.mongodb.com
2. Click: Cluster → Network Access
3. Click: "Add IP Address"
4. Enter your local IP or `0.0.0.0/0` (allow all - **dev only**)
5. Click: Confirm

#### For Production:
1. Only whitelist specific IPs:
   - Your server's IP
   - CI/CD pipeline IPs
   - Developer machines (optional)

**Never use `0.0.0.0/0` in production!**

---

## 🔐 Two-Factor Authentication (2FA)

### Enable 2FA on MongoDB Atlas

1. Go to: https://cloud.mongodb.com
2. Click: Account Settings → Two-Factor Authentication
3. Click: "Enable Two-Factor Authentication"
4. Choose method:
   - **Authenticator App** (Google Authenticator, Authy) - recommended
   - **SMS** (less secure)
5. Save backup codes somewhere safe
6. Confirm activation

### Why 2FA?
- Prevents unauthorized access even if password is stolen
- Required for security best practices
- Takes 30 seconds to enable

---

## 📊 Credential Rotation Schedule

| Service | Rotation | Last Changed |
|---------|----------|--------------|
| MongoDB Atlas | Every 3 months | TODAY (exposure) |
| JWT Secret | Every 6 months | TBD |
| API Keys | Every 3 months | TBD |
| SSH Keys | Every 6 months | TBD |

---

## 🚨 If Credentials Are Exposed

### Immediate Actions (within 1 hour):
1. ⚠️ Change the exposed credential immediately
2. 🔄 Update application configuration
3. 🔄 Restart application
4. 📝 Document what happened and when
5. 🛑 Revoke access if possible (delete old user, etc.)

### Follow-up Actions (within 24 hours):
1. 📧 Review MongoDB Atlas audit logs
2. 🔍 Check for unauthorized access patterns
3. 💾 Enable audit logging if not already
4. 🔐 Review other credentials for similar exposure
5. 📋 Update security procedures to prevent recurrence

### MongoDB Atlas Audit Log
1. Go to: https://cloud.mongodb.com
2. Click: Cluster → Audit & Logs
3. Review: Recent login attempts and operations
4. Check: Any suspicious activity

---

## 📚 Environment-Specific Credentials

### Development (.env)
```env
# Local development credentials (safe, not sensitive)
MONGO_URI=mongodb://127.0.0.1:27017/yt-gurukul-dev
JWT_SECRET=dev-secret-change-me
NODE_ENV=development
```

### Staging (.env.staging)
```env
# Staging credentials (semi-sensitive)
MONGO_URI=mongodb+srv://username:password@staging.mongodb.net/yt-gurukul-staging
JWT_SECRET=staging-secret-change-me
NODE_ENV=staging
```

### Production (.env.production)
```env
# Production credentials (HIGHLY SENSITIVE - secure vault only)
MONGO_URI=mongodb+srv://username:password@production.mongodb.net/yt-gurukul
JWT_SECRET=production-secret-use-strong-random-string
NODE_ENV=production
```

**Store production .env in:**
- Secure vault (AWS Secrets Manager, Azure Key Vault)
- Encrypted configuration management (Ansible Vault)
- Never in Git repository
- Never accessible to developers locally

---

## ✅ Security Checklist

- [ ] MongoDB password changed after exposure
- [ ] New password is 16+ characters with mixed types
- [ ] .env file is in .gitignore
- [ ] .env file is NOT committed to Git
- [ ] .env.example uses placeholders (safe to commit)
- [ ] 2FA enabled on MongoDB Atlas account
- [ ] IP whitelisting configured (0.0.0.0/0 only for dev)
- [ ] Password manager installed and in use
- [ ] Backup codes saved safely for 2FA
- [ ] No credentials in code or comments
- [ ] No credentials in error messages or logs
- [ ] Git history checked (no .env committed)
- [ ] Team members notified if shared credentials used
- [ ] Security procedures documented

---

## 📞 Support & Resources

- **MongoDB Security**: https://docs.atlas.mongodb.com/security/
- **OWASP Security**: https://owasp.org/www-community/attacks/
- **Git Security**: https://git-scm.com/book/en/v2/Git-Tools-Signing-Your-Work
- **Node.js Security**: https://nodejs.org/en/docs/guides/security/

---

**Last Updated**: 2026-12-08  
**Version**: 1.0  
**Status**: ⚠️ Action Required - Change MongoDB Password
