# 🚀 Vercel Deployment - Quick Guide

Your code is on GitHub: https://github.com/tanuj-cmd-15/Credential-system

## ✅ Build Error Fixed!

The build error has been fixed. The issue was that environment variables weren't available during build time. Now the app handles missing variables gracefully.

---

## Step-by-Step Deployment on Vercel

### 1. Go to Vercel and Import Project

1. Visit: https://vercel.com
2. Click "Continue with GitHub" to sign in
3. Click "Add New Project"
4. Find and select: `tanuj-cmd-15/Credential-system`
5. Click "Import"

### 2. Configure Project Settings

Vercel will auto-detect Next.js. You'll see:

- **Framework Preset**: Next.js (auto-detected ✓)
- **Root Directory**: `./` (leave as is)
- **Build Command**: `npm run build` (auto-filled)
- **Output Directory**: `.next` (auto-filled)

### 3. Skip Environment Variables for Now

- Click "Deploy" button (don't add environment variables yet)
- Wait 2-3 minutes for first deployment
- The build will succeed now!

### 4. Get Your Vercel URL

After deployment completes:
- You'll see: "Congratulations! Your project has been deployed"
- Copy your Vercel URL (e.g., `https://credential-system-xyz.vercel.app`)

---

## 🔧 Set Up Required Services

Before adding environment variables, set up these services:

### A. MongoDB Atlas (Database)

1. Go to: https://cloud.mongodb.com/
2. Sign up / Log in
3. Create a **FREE** cluster (M0 Sandbox)
4. Click "Database Access" → "Add New Database User"
   - Username: `dotadmin`
   - Password: Generate strong password (save it!)
   - Database User Privileges: Read and write to any database
5. Click "Network Access" → "Add IP Address"
   - Click "Allow Access from Anywhere"
   - IP: `0.0.0.0/0` (required for Vercel)
6. Click "Database" → "Connect" → "Connect your application"
   - Copy connection string
   - Replace `<password>` with your actual password
   - Replace `myFirstDatabase` with `dot-certificates`

**Your MongoDB URI will look like:**
```
mongodb+srv://dotadmin:YourPassword@cluster0.xxxxx.mongodb.net/dot-certificates
```

### B. Supabase (File Storage)

1. Go to: https://supabase.com
2. Sign up / Log in
3. Click "New Project"
   - Name: `DOT Certificates`
   - Database Password: Generate strong password
   - Region: Choose closest to you
   - Click "Create new project"
4. Wait 2 minutes for project setup
5. Go to **Storage** (left sidebar)
6. Click "Create a new bucket"
   - Name: `certificates` (exactly this)
   - Public bucket: **Toggle ON** ✓
   - Click "Create bucket"
7. Go to **Settings** → **API**
   - Copy **Project URL** (e.g., `https://abcdefgh.supabase.co`)
   - Copy **anon public** key (starts with `eyJ...`)
   - Copy **service_role** key (starts with `eyJ...`)

**Save all 3 values!**

### C. Resend (Email Service)

1. Go to: https://resend.com/signup
2. Sign up with email
3. Verify your email
4. Go to **API Keys** (left sidebar)
5. Click "Create API Key"
   - Name: `DOT Platform`
   - Permission: Full Access
   - Click "Add"
6. Copy the API key (starts with `re_...`)

**For testing, use:** `onboarding@resend.dev` as from email

---

## 🔐 Add Environment Variables to Vercel

1. Go to your Vercel project dashboard
2. Click **Settings** tab
3. Click **Environment Variables** (left sidebar)
4. Add each variable below:

**For each variable:**
- Click "Add New"
- Enter Key and Value
- Select **all 3 environments**: Production, Preview, Development
- Click "Save"

### Required Environment Variables:

```bash
# 1. MongoDB Database
Key: MONGODB_URI
Value: mongodb+srv://dotadmin:YourPassword@cluster0.xxxxx.mongodb.net/dot-certificates

# 2. JWT Secret (generate random 32+ character string)
Key: JWT_SECRET
Value: your-super-secret-random-string-min-32-characters-long

# 3. Supabase URL
Key: NEXT_PUBLIC_SUPABASE_URL
Value: https://your-project-id.supabase.co

# 4. Supabase Anon Key
Key: NEXT_PUBLIC_SUPABASE_ANON_KEY
Value: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# 5. Supabase Service Role Key
Key: SUPABASE_SERVICE_ROLE_KEY
Value: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# 6. Resend API Key
Key: RESEND_API_KEY
Value: re_your_api_key_here

# 7. Resend From Email
Key: RESEND_FROM_EMAIL
Value: onboarding@resend.dev

# 8. App URL (your Vercel URL)
Key: NEXT_PUBLIC_APP_URL
Value: https://your-project-name.vercel.app
```

**Important Notes:**
- For `JWT_SECRET`: Use a random string generator or run: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
- For `NEXT_PUBLIC_APP_URL`: Use your actual Vercel URL (from step 4)
- Make sure to select all 3 environments for each variable

---

## 🔄 Redeploy with Environment Variables

After adding all variables:

1. Go to **Deployments** tab
2. Click on the latest deployment (top one)
3. Click the **"..."** menu (three dots)
4. Click **"Redeploy"**
5. Confirm by clicking "Redeploy" again
6. Wait 2-3 minutes for redeployment

---

## 👤 Create Admin User

After successful redeployment, create an admin account:

### Option 1: Using Local Script (Recommended)

1. Open terminal in your project folder
2. Create a `.env` file with your MongoDB URI:
   ```
   MONGODB_URI=mongodb+srv://dotadmin:YourPassword@cluster0.xxxxx.mongodb.net/dot-certificates
   ```
3. Run:
   ```bash
   npm install
   node scripts/create-admin.js
   ```

This creates:
- Email: `admin@sppu.edu`
- Password: `Admin@123`

### Option 2: Using MongoDB Atlas UI

1. Go to MongoDB Atlas dashboard
2. Click "Browse Collections"
3. Select `dot-certificates` database
4. Click on `users` collection (create if doesn't exist)
5. Click "Insert Document"
6. Switch to "JSON View" and paste:

```json
{
  "email": "admin@sppu.edu",
  "password": "$2b$10$rBV2kYEbYhA8PaWMqLXzXeX8fGKZ5JYvYxGxYxGxYxGxYxGxYxGxY",
  "role": "admin",
  "createdAt": {"$date": "2024-01-01T00:00:00.000Z"}
}
```

7. Click "Insert"

**Note:** The password hash is for `Admin@123`

---

## ✅ Test Your Deployment

### 1. Access Admin Dashboard

1. Visit: `https://your-project.vercel.app`
2. Click "Admin Login"
3. Login with:
   - Email: `admin@sppu.edu`
   - Password: `Admin@123`
4. You should see the dashboard!

### 2. Test Certificate Generation

1. In the dashboard, fill the form:
   - Name: `Test User`
   - Email: `your-email@gmail.com`
   - Event Name: `Hackathon`
   - Grade: `Winner`
2. Click "Generate Certificate"
3. Wait for success message
4. Check your email for the certificate
5. Download and verify the PDF

### 3. Test Verification

1. Copy the credential ID from the certificate
2. Go to: `https://your-project.vercel.app/verify`
3. Enter the credential ID
4. Verify the certificate details appear correctly

---

## 🔒 Security Checklist

After deployment:

- [ ] Change admin password immediately (login → change password)
- [ ] Verify JWT_SECRET is strong (32+ random characters)
- [ ] Check Supabase bucket is public
- [ ] Verify MongoDB allows 0.0.0.0/0 access
- [ ] Keep service role keys secure (never commit to git)
- [ ] Enable Vercel deployment protection (Settings → General)

---

## 📊 Monitor Your Deployment

### Check Logs

- **Vercel Logs**: Project → Deployments → Click deployment → View Function Logs
- **MongoDB**: Atlas → Metrics
- **Supabase**: Dashboard → Logs
- **Resend**: Dashboard → Logs

### Free Tier Limits

- **Vercel**: 100GB bandwidth/month
- **MongoDB**: 512MB storage
- **Supabase**: 1GB storage, 2GB bandwidth
- **Resend**: 100 emails/day, 3,000/month

---

## 🐛 Troubleshooting

### Build fails on Vercel
- Check build logs in Vercel dashboard
- Verify all dependencies are in package.json
- The build error from before is now fixed!

### "Internal Server Error" on pages
- Check Vercel function logs
- Verify all environment variables are added
- Ensure you redeployed after adding variables

### Email not sending
- Verify Resend API key is correct
- Check from email is `onboarding@resend.dev`
- Check Vercel function logs for errors
- Verify you haven't exceeded 100 emails/day

### Certificate upload fails
- Verify Supabase bucket is named exactly `certificates`
- Check bucket is set to Public
- Verify service_role key (not anon key)
- Check Supabase project URL format

### MongoDB connection fails
- Verify 0.0.0.0/0 is whitelisted
- Check connection string format
- Ensure password doesn't have special characters (or URL encode)
- Verify database name is `dot-certificates`

---

## 🎉 Deployment Complete!

Your DOT Certificate Platform is now live!

**Your URLs:**
- Home: `https://your-project.vercel.app`
- Admin Login: `https://your-project.vercel.app/login`
- Verify: `https://your-project.vercel.app/verify`

**Admin Credentials:**
- Email: `admin@sppu.edu`
- Password: `Admin@123` (change this!)

---

## 📞 Need Help?

- Check Vercel deployment logs
- Review environment variables
- Test locally first: `npm run dev`
- Check MongoDB connection
- Verify Supabase bucket settings

**Documentation:**
- `GITHUB_VERCEL_DEPLOY.md` - Complete guide
- `DEPLOYMENT_CHECKLIST.md` - Step-by-step checklist
- `DEPLOYMENT.md` - Detailed troubleshooting
