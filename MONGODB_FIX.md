# MongoDB Connection Error Fix

## Error: `querySrv ESERVFAIL _mongodb._tcp.cluster0.soishe1.mongodb.net`

This error means MongoDB Atlas cannot be reached. Here's how to fix it:

---

## 🔍 Step 1: Check Your MongoDB Cluster

1. Go to: https://cloud.mongodb.com
2. Login with your account
3. Look at your cluster status:

### If Cluster is PAUSED ⏸️
- Click the **"Resume"** button
- Wait 1-2 minutes for cluster to start
- Test connection again

### If Cluster is DELETED ❌
- You need to create a new cluster (see Step 2)

### If Cluster is RUNNING ✅
- Connection string might be wrong
- Check network access settings
- Verify username/password

---

## 🆕 Step 2: Create New MongoDB Cluster (If Needed)

### A. Create Cluster

1. Click **"Build a Database"**
2. Choose **FREE** (M0 Sandbox)
3. Provider: AWS (or any)
4. Region: Choose closest to you
5. Cluster Name: `Cluster0` (or any name)
6. Click **"Create"**

### B. Create Database User

1. Security → Database Access
2. Click **"Add New Database User"**
3. Authentication Method: Password
4. Username: `dotadmin`
5. Password: Click "Autogenerate Secure Password" (SAVE THIS!)
6. Database User Privileges: **Read and write to any database**
7. Click **"Add User"**

### C. Configure Network Access

1. Security → Network Access
2. Click **"Add IP Address"**
3. Click **"Allow Access from Anywhere"**
4. IP Address: `0.0.0.0/0` (required for Vercel)
5. Click **"Confirm"**

### D. Get Connection String

1. Click **"Connect"** on your cluster
2. Choose **"Connect your application"**
3. Driver: Node.js
4. Version: 4.1 or later
5. Copy the connection string

**Example:**
```
mongodb+srv://dotadmin:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
```

### E. Format Connection String

Replace these parts:
- `<password>` → Your actual password (from step B)
- Add database name: `/dot-certificates` before the `?`

**Final format:**
```
mongodb+srv://dotadmin:YourPassword@cluster0.xxxxx.mongodb.net/dot-certificates?retryWrites=true&w=majority
```

---

## 🔧 Step 3: Update Your .env File

1. Open `.env` file in your project
2. Update `MONGODB_URI`:

```bash
MONGODB_URI=mongodb+srv://dotadmin:YourPassword@cluster0.xxxxx.mongodb.net/dot-certificates?retryWrites=true&w=majority
```

3. Save the file

---

## 🧪 Step 4: Test Connection

### Test Locally:

1. Stop the dev server (Ctrl+C)
2. Start it again:
   ```bash
   npm run dev
   ```
3. Go to: http://localhost:3000/login
4. Try to login
5. If login works → MongoDB connected! ✅

### Test Admin Creation:

```bash
node scripts/create-admin.js
```

If you see "Admin user created successfully" → MongoDB works! ✅

---

## 🚀 Step 5: Update Vercel

After fixing locally:

1. Go to: https://vercel.com/dashboard
2. Click your project
3. Settings → Environment Variables
4. Find `MONGODB_URI`
5. Click "Edit"
6. Update with your NEW connection string
7. Save
8. Go to Deployments → Latest → "..." → Redeploy

---

## 🔍 Troubleshooting

### Error: "Authentication failed"
- ❌ Wrong username or password
- ✅ Check Database Access in MongoDB Atlas
- ✅ Verify password doesn't have special characters (or URL encode them)

### Error: "IP not whitelisted"
- ❌ Your IP is not allowed
- ✅ Add 0.0.0.0/0 in Network Access

### Error: "Database does not exist"
- ✅ This is OK! MongoDB will create it automatically
- ✅ Make sure connection string has `/dot-certificates`

### Error: "Connection timeout"
- ❌ Cluster might be paused
- ❌ Network/firewall issue
- ✅ Check cluster status in Atlas
- ✅ Try different network (mobile hotspot)

---

## 📝 Quick Checklist

- [ ] MongoDB Atlas account created
- [ ] Free M0 cluster created and running
- [ ] Database user created with password
- [ ] Network access allows 0.0.0.0/0
- [ ] Connection string copied
- [ ] Password replaced in connection string
- [ ] Database name added: `/dot-certificates`
- [ ] .env file updated
- [ ] Dev server restarted
- [ ] Connection tested locally
- [ ] Vercel environment variable updated
- [ ] Vercel redeployed

---

## 🆘 Still Not Working?

### Check MongoDB Atlas Status:
- Go to: https://status.mongodb.com
- Check if there are any service issues

### Try Alternative Connection String:
Instead of `mongodb+srv://`, try standard format:
```
mongodb://dotadmin:password@cluster0-shard-00-00.xxxxx.mongodb.net:27017,cluster0-shard-00-01.xxxxx.mongodb.net:27017,cluster0-shard-00-02.xxxxx.mongodb.net:27017/dot-certificates?ssl=true&replicaSet=atlas-xxxxx-shard-0&authSource=admin&retryWrites=true&w=majority
```

### Contact Support:
- MongoDB Atlas Support: https://support.mongodb.com
- Check MongoDB Community Forums

---

## ✅ Success Indicators

You'll know it's working when:
- ✅ No connection errors in console
- ✅ Can login to admin dashboard
- ✅ Can generate certificates
- ✅ Certificates appear in MongoDB Atlas (Browse Collections)
- ✅ Admin user exists in `users` collection

---

**Need help?** Share the error message and I can help troubleshoot further!
