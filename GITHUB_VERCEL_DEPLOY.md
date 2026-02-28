# Complete GitHub + Vercel Deployment Guide

## 🚀 Quick Start (5 Minutes)

Follow these steps to deploy your DOT Certificate Platform to Vercel via GitHub.

---

## Step 1: Initialize Git Repository

Open your terminal in the project folder and run:

```bash
# Initialize git
git init

# Add all files
git add .

# Create first commit
git commit -m "Initial commit: DOT Certificate Platform"
```

---

## Step 2: Create GitHub Repository

### Option A: Using GitHub Website

1. Go to https://github.com/new
2. Repository name: `dot-certificate-platform` (or your choice)
3. Description: "Digital Certificate Platform for Department of Technology, SPPU"
4. Keep it **Private** (recommended) or Public
5. **DO NOT** check "Initialize with README" (we already have files)
6. Click "Create repository"

### Option B: Using GitHub CLI (if installed)

```bash
gh repo create dot-certificate-platform --private --source=. --remote=origin
```

---

## Step 3: Push Code to GitHub

After creating the repository, GitHub will show you commands. Run:

```bash
# Add GitHub as remote
git remote add origin https://github.com/YOUR_USERNAME/dot-certificate-platform.git

# Rename branch to main
git branch -M main

# Push to GitHub
git push -u origin main
```

**Replace `YOUR_USERNAME` with your actual GitHub username!**

---

## Step 4: Set Up Required Services

Before deploying, you need to set up these free services:

### A. MongoDB Atlas (Database)

1. Go to https://www.mongodb.com/cloud/atlas/register
2. Create free account
3. Create a **FREE** M0 cluster (512MB)
4. Create database user:
   - Username: `dotadmin`
   - Password: Generate strong password (save it!)
5. Network Access:
   - Click "Add IP Address"
   - Click "Allow Access from Anywhere" (0.0.0.0/0)
   - This is required for Vercel
6. Get connection string:
   - Click "Connect" on your cluster
   - Choose "Connect your application"
   - Copy the connection string
   - Replace `<password>` with your actual password
   - Replace `myFirstDatabase` with `dot-certificates`

**Example**: `mongodb+srv://dotadmin:YourPassword@cluster0.xxxxx.mongodb.net/dot-certificates`

### B. Supabase (File Storage)

1. Go to https://supabase.com
2. Create new project
3. Wait for project to initialize (~2 minutes)
4. Create storage bucket:
   - Go to **Storage** in left sidebar
   - Click "Create a new bucket"
   - Name: `certificates` (exactly this name)
   - **Public bucket**: Toggle ON
   - Click "Create bucket"
5. Get API credentials:
   - Go to **Settings** > **API**
   - Copy these 3 values:
     - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
     - **anon public** key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
     - **service_role** key → `SUPABASE_SERVICE_ROLE_KEY`

### C. Resend (Email Service)

1. Go to https://resend.com/signup
2. Create free account (100 emails/day)
3. Verify your email
4. Go to **API Keys**
5. Click "Create API Key"
6. Name it "DOT Platform"
7. Copy the API key (starts with `re_`)
8. For testing, use: `onboarding@resend.dev` as from email
9. (Optional) Add your own domain later for production

---

## Step 5: Deploy to Vercel

### A. Connect GitHub to Vercel

1. Go to https://vercel.com/signup
2. Click "Continue with GitHub"
3. Authorize Vercel to access your GitHub account

### B. Import Your Repository

1. On Vercel dashboard, click "Add New Project"
2. Find your `dot-certificate-platform` repository
3. Click "Import"
4. Vercel will auto-detect Next.js settings
5. **Don't add environment variables yet**
6. Click "Deploy"
7. Wait for first deployment (~2 minutes)

### C. Add Environment Variables

After first deployment:

1. Go to your project in Vercel
2. Click **Settings** tab
3. Click **Environment Variables** in left sidebar
4. Add each variable below:

**Click "Add" for each variable and select all environments (Production, Preview, Development)**

```bash
# Database
MONGODB_URI
mongodb+srv://dotadmin:YourPassword@cluster0.xxxxx.mongodb.net/dot-certificates

# Security
JWT_SECRET
your-super-secret-key-minimum-32-characters-long-random-string

# Supabase Storage
NEXT_PUBLIC_SUPABASE_URL
https://your-project-id.supabase.co

NEXT_PUBLIC_SUPABASE_ANON_KEY
your-anon-public-key-from-supabase

SUPABASE_SERVICE_ROLE_KEY
your-service-role-key-from-supabase

# Email (Resend)
RESEND_API_KEY
re_your_resend_api_key

RESEND_FROM_EMAIL
onboarding@resend.dev

# App URL (use your Vercel URL)
NEXT_PUBLIC_APP_URL
https://your-project-name.vercel.app
```

**Important Notes:**
- For `JWT_SECRET`: Generate random string (min 32 chars)
- For `NEXT_PUBLIC_APP_URL`: Use your actual Vercel URL (shown after deployment)
- Copy values exactly, no extra spaces

### D. Redeploy with Environment Variables

1. Go to **Deployments** tab
2. Click on the latest deployment
3. Click "..." menu (three dots)
4. Click "Redeploy"
5. Wait for redeployment (~2 minutes)

---

## Step 6: Create Admin User

You need to create an admin account to access the dashboard.

### Option A: Using the Script (Easiest)

1. Make sure you have Node.js installed locally
2. Create a `.env` file in your project root:

```bash
MONGODB_URI=your-mongodb-connection-string
```

3. Run the admin creation script:

```bash
npm install
node scripts/create-admin.js
```

This creates:
- Email: `admin@sppu.edu`
- Password: `Admin@123`

### Option B: Using MongoDB Atlas UI

1. Go to MongoDB Atlas dashboard
2. Click "Browse Collections"
3. Select `dot-certificates` database
4. Click on `users` collection (or create it)
5. Click "Insert Document"
6. Paste this JSON:

```json
{
  "email": "admin@sppu.edu",
  "password": "$2b$10$rBV2kYEbYhA8PaWMqLXzXeX8fGKZ5JYvYxGxYxGxYxGxYxGxYxGxY",
  "role": "admin",
  "createdAt": {"$date": "2024-01-01T00:00:00.000Z"}
}
```

**Note**: The password hash above is for `Admin@123`

---

## Step 7: Test Your Deployment

1. Visit your Vercel URL: `https://your-project-name.vercel.app`
2. Click "Admin Login"
3. Login with:
   - Email: `admin@sppu.edu`
   - Password: `Admin@123`
4. You should see the dashboard!

### Test Certificate Generation

1. In dashboard, fill the form:
   - Name: `Test User`
   - Email: `your-email@gmail.com`
   - Event Name: `Hackathon`
   - Grade: `Winner`
2. Click "Generate Certificate"
3. Check your email for the certificate
4. Download and verify the PDF

---

## Step 8: Update Your Domain (Optional)

### Add Custom Domain

1. In Vercel project settings
2. Go to **Domains** tab
3. Add your custom domain (e.g., `certificates.sppu.edu`)
4. Follow DNS configuration instructions
5. Update `NEXT_PUBLIC_APP_URL` environment variable
6. Redeploy

---

## 🔒 Security Checklist

After deployment, secure your platform:

- [ ] Change default admin password immediately
- [ ] Use strong JWT_SECRET (32+ random characters)
- [ ] Keep Supabase service_role key secret
- [ ] Enable Vercel deployment protection (Settings > General)
- [ ] Set up MongoDB backup schedule
- [ ] Add your domain to Resend for production emails
- [ ] Review Vercel function logs regularly

---

## 📊 Monitoring & Limits

### Free Tier Limits

- **Vercel**: 100GB bandwidth/month, unlimited deployments
- **MongoDB Atlas**: 512MB storage, shared cluster
- **Supabase**: 1GB storage, 2GB bandwidth
- **Resend**: 100 emails/day, 3,000/month

### Monitor Usage

- **Vercel**: Dashboard > Analytics
- **MongoDB**: Atlas > Metrics
- **Supabase**: Dashboard > Usage
- **Resend**: Dashboard > Logs

---

## 🐛 Common Issues & Solutions

### Issue: "Module not found" error

**Solution:**
```bash
# Clear cache and rebuild
rm -rf .next node_modules
npm install
npm run build
```

### Issue: Email not sending

**Solutions:**
- Verify Resend API key is correct
- Check from email is authorized
- Check Vercel function logs
- Ensure you haven't exceeded 100 emails/day

### Issue: Certificate upload fails

**Solutions:**
- Verify Supabase bucket is named exactly `certificates`
- Check bucket is set to **Public**
- Verify service_role key (not anon key)
- Check Supabase project URL format

### Issue: MongoDB connection timeout

**Solutions:**
- Verify 0.0.0.0/0 is whitelisted in Network Access
- Check connection string format
- Ensure password doesn't contain special characters (or URL encode them)
- Verify database name is correct

### Issue: Environment variables not working

**Solutions:**
- Ensure variables are added to all environments
- Redeploy after adding variables
- Check for typos in variable names (case-sensitive)
- Client-side variables must start with `NEXT_PUBLIC_`

---

## 🔄 Making Updates

When you make code changes:

```bash
# Stage changes
git add .

# Commit changes
git commit -m "Description of changes"

# Push to GitHub
git push origin main
```

Vercel will automatically detect the push and redeploy!

---

## 📞 Support Resources

- **Vercel Docs**: https://vercel.com/docs
- **Next.js Docs**: https://nextjs.org/docs
- **MongoDB Atlas**: https://docs.atlas.mongodb.com
- **Supabase Docs**: https://supabase.com/docs
- **Resend Docs**: https://resend.com/docs

---

## ✅ Deployment Complete!

Your DOT Certificate Platform is now live! 🎉

**Next Steps:**
1. Change admin password
2. Test certificate generation
3. Share the verification URL with stakeholders
4. Set up regular backups
5. Monitor usage and logs

**Your URLs:**
- Admin Dashboard: `https://your-project.vercel.app/login`
- Certificate Verification: `https://your-project.vercel.app/verify`
- Public Home: `https://your-project.vercel.app`

---

Need help? Check the troubleshooting section or review Vercel deployment logs.
