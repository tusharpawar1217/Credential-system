# 🚀 Deployment Checklist

Use this checklist to track your deployment progress.

## Pre-Deployment Setup

### 1. GitHub Repository
- [ ] Create GitHub account (if needed)
- [ ] Create new repository on GitHub
- [ ] Repository name: `dot-certificate-platform`
- [ ] Set to Private or Public
- [ ] Copy repository URL

### 2. MongoDB Atlas Setup
- [ ] Create MongoDB Atlas account
- [ ] Create free M0 cluster
- [ ] Create database user (username + password)
- [ ] Whitelist IP: 0.0.0.0/0 (for Vercel)
- [ ] Get connection string
- [ ] Replace `<password>` in connection string
- [ ] Replace database name with `dot-certificates`
- [ ] Save connection string securely

### 3. Supabase Setup
- [ ] Create Supabase account
- [ ] Create new project
- [ ] Wait for project initialization (~2 min)
- [ ] Create bucket named `certificates`
- [ ] Set bucket to Public
- [ ] Copy Project URL
- [ ] Copy anon public key
- [ ] Copy service_role key
- [ ] Save all 3 keys securely

### 4. Resend Setup
- [ ] Create Resend account
- [ ] Verify email address
- [ ] Create API key
- [ ] Copy API key (starts with `re_`)
- [ ] Note: Using `onboarding@resend.dev` for testing
- [ ] Save API key securely

---

## Deployment Steps

### 5. Push to GitHub
- [ ] Open terminal in project folder
- [ ] Run: `git init`
- [ ] Run: `git add .`
- [ ] Run: `git commit -m "Initial commit"`
- [ ] Run: `git remote add origin YOUR_REPO_URL`
- [ ] Run: `git branch -M main`
- [ ] Run: `git push -u origin main`
- [ ] Verify code is on GitHub

**OR use the script:**
- [ ] Windows: Double-click `deploy-to-github.bat`
- [ ] Mac/Linux: Run `bash deploy-to-github.sh`

### 6. Deploy to Vercel
- [ ] Go to https://vercel.com
- [ ] Sign up with GitHub
- [ ] Click "Add New Project"
- [ ] Import your repository
- [ ] Click "Deploy" (without env variables)
- [ ] Wait for first deployment
- [ ] Copy your Vercel URL

### 7. Add Environment Variables
Go to Vercel Project > Settings > Environment Variables

Add each variable for **all environments** (Production, Preview, Development):

- [ ] `MONGODB_URI` = Your MongoDB connection string
- [ ] `JWT_SECRET` = Random 32+ character string
- [ ] `NEXT_PUBLIC_SUPABASE_URL` = Your Supabase project URL
- [ ] `NEXT_PUBLIC_SUPABASE_ANON_KEY` = Supabase anon key
- [ ] `SUPABASE_SERVICE_ROLE_KEY` = Supabase service role key
- [ ] `RESEND_API_KEY` = Your Resend API key
- [ ] `RESEND_FROM_EMAIL` = `onboarding@resend.dev`
- [ ] `NEXT_PUBLIC_APP_URL` = Your Vercel URL

### 8. Redeploy with Variables
- [ ] Go to Deployments tab
- [ ] Click latest deployment
- [ ] Click "..." menu
- [ ] Click "Redeploy"
- [ ] Wait for redeployment

### 9. Create Admin User
- [ ] Create `.env` file locally with MongoDB URI
- [ ] Run: `npm install`
- [ ] Run: `node scripts/create-admin.js`
- [ ] Verify admin created successfully

**Default credentials:**
- Email: `admin@sppu.edu`
- Password: `Admin@123`

---

## Testing

### 10. Test Deployment
- [ ] Visit your Vercel URL
- [ ] Click "Admin Login"
- [ ] Login with admin credentials
- [ ] Dashboard loads successfully

### 11. Test Certificate Generation
- [ ] Fill certificate form:
  - Name: Test User
  - Email: Your email
  - Event: Hackathon
  - Grade: Winner
- [ ] Click "Generate Certificate"
- [ ] Check for success message
- [ ] Check your email
- [ ] Download certificate PDF
- [ ] Verify certificate design

### 12. Test Verification
- [ ] Copy credential ID from certificate
- [ ] Go to `/verify` page
- [ ] Enter credential ID
- [ ] Verify certificate details show correctly
- [ ] Test QR code scanning

---

## Post-Deployment

### 13. Security
- [ ] Change admin password immediately
- [ ] Verify JWT_SECRET is strong (32+ chars)
- [ ] Check Supabase bucket is public
- [ ] Enable Vercel deployment protection
- [ ] Review MongoDB network access

### 14. Documentation
- [ ] Update README with your Vercel URL
- [ ] Document admin credentials (securely)
- [ ] Share verification URL with team
- [ ] Create user guide for coordinators

### 15. Monitoring
- [ ] Bookmark Vercel dashboard
- [ ] Bookmark MongoDB Atlas dashboard
- [ ] Bookmark Supabase dashboard
- [ ] Bookmark Resend dashboard
- [ ] Set up usage alerts (optional)

---

## Optional Enhancements

### 16. Custom Domain (Optional)
- [ ] Purchase/configure domain
- [ ] Add domain in Vercel settings
- [ ] Configure DNS records
- [ ] Update `NEXT_PUBLIC_APP_URL`
- [ ] Redeploy

### 17. Production Email (Optional)
- [ ] Add custom domain to Resend
- [ ] Verify domain ownership
- [ ] Update `RESEND_FROM_EMAIL`
- [ ] Test email delivery

---

## Troubleshooting

If something goes wrong, check:

- [ ] Vercel deployment logs
- [ ] MongoDB Atlas connection
- [ ] Supabase bucket settings
- [ ] Environment variables spelling
- [ ] All services are on free tier
- [ ] Review GITHUB_VERCEL_DEPLOY.md

---

## 🎉 Deployment Complete!

Once all items are checked, your platform is live!

**Your URLs:**
- Admin: `https://your-project.vercel.app/login`
- Verify: `https://your-project.vercel.app/verify`
- Home: `https://your-project.vercel.app`

**Credentials:**
- Email: `admin@sppu.edu`
- Password: `Admin@123` (change this!)

---

**Need Help?**
- Read: `GITHUB_VERCEL_DEPLOY.md` for detailed guide
- Read: `DEPLOYMENT.md` for troubleshooting
- Check: Vercel logs for errors
- Review: Environment variables
