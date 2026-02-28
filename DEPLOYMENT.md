# Deployment Guide - GitHub + Vercel

## Prerequisites

1. GitHub account
2. Vercel account (sign up with GitHub)
3. MongoDB Atlas account (free tier works)
4. Supabase account (free tier works)
5. Resend account (free tier - 100 emails/day)

## Quick Deploy to Vercel via GitHub

### Step 1: Initialize Git Repository

```bash
# Initialize git repository
git init

# Add all files
git add .

# Create initial commit
git commit -m "Initial commit: DOT Certificate Platform"
```

### Step 2: Create GitHub Repository

1. Go to [GitHub](https://github.com/new)
2. Create a new repository (e.g., `dot-certificate-platform`)
3. Don't initialize with README (we already have files)
4. Copy the repository URL

### Step 3: Push to GitHub

```bash
# Add GitHub remote
git remote add origin https://github.com/YOUR_USERNAME/dot-certificate-platform.git

# Push to GitHub
git branch -M main
git push -u origin main
```

### Step 4: Deploy to Vercel

1. Go to [Vercel](https://vercel.com)
2. Click "Add New Project"
3. Import your GitHub repository
4. Vercel will auto-detect Next.js
5. Click "Deploy" (don't add env variables yet)

### Step 5: Configure Services

## Step-by-Step Deployment

### 1. MongoDB Setup

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free cluster
3. Create database user
4. Whitelist all IPs (0.0.0.0/0) for Vercel
5. Get connection string

### 2. Supabase Storage Setup

1. Go to [Supabase](https://supabase.com)
2. Create new project
3. Go to Storage section
4. Create new bucket named `certificates`
5. Make bucket public:
   - Click on bucket settings
   - Set "Public bucket" to ON
6. Get your project credentials:
   - Go to Settings > API
   - Copy `Project URL` (NEXT_PUBLIC_SUPABASE_URL)
   - Copy `anon public` key (NEXT_PUBLIC_SUPABASE_ANON_KEY)
   - Copy `service_role` key (SUPABASE_SERVICE_ROLE_KEY)

### 3. Resend Email Setup (Recommended)

1. Go to [Resend](https://resend.com)
2. Sign up for free account (100 emails/day)
3. Go to API Keys section
4. Create new API key
5. Copy the API key (starts with `re_`)
6. Add your domain or use `onboarding@resend.dev` for testing

### 4. Deploy to Vercel via GitHub

**Option A: Through Vercel Dashboard (Easiest)**

1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Click "Add New Project"
3. Click "Import Git Repository"
4. Select your GitHub repository
5. Vercel auto-detects Next.js settings
6. Click "Deploy" (we'll add env variables after first deploy)

**Option B: Using Vercel CLI**

```bash
# Install Vercel CLI
npm install -g vercel

# Login to Vercel
vercel login

# Deploy
vercel

# Follow prompts to link to GitHub
```

### 5. Configure Environment Variables in Vercel

Go to Vercel Dashboard > Your Project > Settings > Environment Variables

Add these variables for **Production**, **Preview**, and **Development**:

```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/dot-certificates
JWT_SECRET=your-random-secret-key-min-32-chars
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
RESEND_API_KEY=re_your_resend_api_key
RESEND_FROM_EMAIL=onboarding@resend.dev
NEXT_PUBLIC_APP_URL=https://your-project.vercel.app
```

**Important**: After adding environment variables, redeploy:
- Go to Deployments tab
- Click on latest deployment
- Click "Redeploy"

### 6. Create Admin User

After deployment with environment variables:

**Option A: Using MongoDB Compass or Atlas UI**

1. Connect to your MongoDB database
2. Go to `users` collection
3. Insert document:

```json
{
  "email": "admin@sppu.edu",
  "password": "$2b$10$YourHashedPasswordHere",
  "role": "admin",
  "createdAt": { "$date": "2024-01-01T00:00:00.000Z" }
}
```

**Option B: Using the create-admin script locally**

```bash
# Install dependencies locally
npm install

# Set your MongoDB URI in .env
# Run the script
node scripts/create-admin.js
```

The script will create an admin user with:
- Email: `admin@sppu.edu`
- Password: `Admin@123`

**⚠️ Change this password immediately after first login!**

### 7. Test the Platform

1. Visit your Vercel URL
2. Login with admin credentials
3. Upload test CSV
4. Check email delivery
5. Test verification page

## CSV Format Example

Create `test.csv`:

```csv
Name,Email,Grade
Tushar Pawar,tushar@example.com,Winner
John Doe,john@example.com,Participant
Jane Smith,jane@example.com,Volunteer
```

## Troubleshooting

### Build Fails on Vercel
- Check build logs in Vercel dashboard
- Ensure all dependencies are in package.json
- Verify TypeScript has no errors: `npm run build`

### Email not sending
- Check Resend API key is correct
- Verify from email is authorized in Resend
- Check Vercel function logs
- Free tier: 100 emails/day limit

### Supabase upload fails
- Verify bucket is public
- Check service role key (not anon key)
- Ensure bucket name is exactly 'certificates'
- Check Supabase project URL format

### MongoDB connection fails
- Whitelist 0.0.0.0/0 in Network Access (Atlas)
- Check connection string format
- Verify database user credentials
- Ensure database name matches

### "Module not found" errors
- Clear Next.js cache: `rm -rf .next`
- Reinstall dependencies: `npm install`
- Check import paths use `@/` prefix

### Environment variables not working
- Ensure variables are set for all environments
- Redeploy after adding variables
- Check variable names match exactly (case-sensitive)
- `NEXT_PUBLIC_` prefix required for client-side variables

## Security Checklist

- [ ] Change default admin password
- [ ] Use strong JWT_SECRET
- [ ] Enable HTTPS only
- [ ] Restrict MongoDB network access
- [ ] Keep Supabase service role key secure
- [ ] Enable Vercel deployment protection

## Maintenance

- Monitor Vercel function execution time
- Check MongoDB storage usage
- Review Supabase storage quota (1GB free tier)
- Backup certificate database regularly

## Support

For issues, check:
- Vercel deployment logs
- MongoDB Atlas logs
- Supabase logs (Dashboard > Logs)
