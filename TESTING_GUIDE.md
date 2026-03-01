# Testing Guide - Certificate Platform

## ✅ Current Status

- ✅ Bold text code is implemented
- ✅ Email service code is ready
- ✅ Build successful
- ✅ Dev server running on http://localhost:3000

## 🧪 Test Locally First

### Step 1: Test Certificate Generation

1. Open: http://localhost:3000/login
2. Login with:
   - Email: `admin@sppu.edu`
   - Password: `Admin@123`
3. Fill the form:
   - Name: `Test User`
   - Email: `your-email@gmail.com`
   - Event Name: `Hackathon`
   - Grade: `2nd`
4. Click "Generate Certificate"
5. Check the console/terminal for logs

### Step 2: Check Certificate PDF

After generation:
1. Download the certificate PDF
2. Open it and verify:
   - ✅ "2nd" should be **bold**
   - ✅ "Hackathon" should be **bold**
   - ✅ Text should read: "Who has secured the **2nd** prize in the **Hackathon** category"

### Step 3: Check Email

Look at your terminal/console output:
- If you see: `✅ Email sent to your-email@gmail.com` → Email worked!
- If you see: `⚠️ Email skipped - Configure RESEND_API_KEY` → API key missing

Check your email inbox (and spam folder) for the certificate email.

## 🚀 Deploy to Vercel

### Important: Update Environment Variables in Vercel

Before the bold text and emails work on Vercel, you MUST add these environment variables:

1. Go to: https://vercel.com/dashboard
2. Click your project: **Credential-system**
3. Go to: **Settings** → **Environment Variables**
4. Add/Update these variables:

```bash
# MongoDB (you already have this)
MONGODB_URI=mongodb+srv://Admin1:Admin123@cluster0.soishe1.mongodb.net/dot-certificates?retryWrites=true&w=majority

# JWT Secret (you already have this)
JWT_SECRET=dot-platform-super-secret-key-987654321

# Supabase (you already have these)
NEXT_PUBLIC_SUPABASE_URL=https://jdmoecoabqftrhampwui.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpkbW9lY29hYnFmdHJoYW1wd3VpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIxODg0NjIsImV4cCI6MjA4Nzc2NDQ2Mn0.Wr2QfdMyvO0T6fjTXo8XopvVkBeDikGkcSyOuYNp0Sw
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpkbW9lY29hYnFmdHJoYW1wd3VpIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3MjE4ODQ2MiwiZXhwIjoyMDg3NzY0NDYyfQ.SHGVUs8HLzAEcRja4ZFIP9jhlk78s65dchxSaaw77ZM

# Resend Email (ADD THIS!)
RESEND_API_KEY=re_9zjHPNpa_4toTWVMGgb9GKSVKvh84qTCw

# App URL (UPDATE THIS with your actual Vercel URL!)
NEXT_PUBLIC_APP_URL=https://your-actual-vercel-url.vercel.app
```

**CRITICAL:** Make sure to select **all 3 environments** (Production, Preview, Development) for each variable!

### After Adding Variables:

1. Go to **Deployments** tab
2. Click latest deployment
3. Click "..." → "Redeploy"
4. Wait 2-3 minutes

## 🔍 Troubleshooting

### Bold Text Not Showing?

**Possible causes:**
1. ✅ Code is correct (already fixed)
2. ❌ Vercel hasn't redeployed yet
3. ❌ Browser cache (hard refresh: Ctrl+Shift+R)
4. ❌ Old PDF cached (download new certificate)

**Solution:**
- Wait for Vercel to finish deploying
- Generate a NEW certificate (don't use old one)
- Clear browser cache

### Email Not Sending?

**Check 1: Resend API Key**
```bash
# In Vercel, verify this variable exists:
RESEND_API_KEY=re_9zjHPNpa_4toTWVMGgb9GKSVKvh84qTCw
```

**Check 2: Resend Account**
1. Go to: https://resend.com/login
2. Login with your account
3. Check API Keys section
4. Verify the key is active
5. Check Logs to see if emails are being sent

**Check 3: Email Limits**
- Free tier: 100 emails/day, 3,000/month
- Check if you've exceeded the limit

**Check 4: Vercel Logs**
1. Go to Vercel project
2. Click **Deployments**
3. Click latest deployment
4. Click **View Function Logs**
5. Look for email-related errors

### Certificate Not Downloading?

**Check Supabase:**
1. Go to: https://supabase.com/dashboard
2. Select your project
3. Go to **Storage** → `certificates` bucket
4. Check if PDF files are being uploaded
5. Verify bucket is **Public**

## 📝 Test Checklist

After deployment, test these:

- [ ] Login works
- [ ] Generate single certificate
- [ ] Certificate downloads successfully
- [ ] Open PDF - verify bold text for grade and event
- [ ] Check email inbox for certificate email
- [ ] Click email link - downloads certificate
- [ ] Scan QR code - opens verification page
- [ ] Manual verify - enter credential ID
- [ ] Verification page shows correct details
- [ ] Bulk upload works (CSV)
- [ ] View all certificates in admin panel

## 🎯 Expected Results

### Certificate Text Should Look Like:
```
Who has secured the 2nd prize in the Hackathon category
                      ^^^              ^^^^^^^^
                    (bold)             (bold)

at the 'NEXUX TANTRA 2K26 Tech Event', organized by the Department
of Technology, Savitribai Phule Pune University, Pune.
```

### Email Should:
- Arrive within 1-2 minutes
- Have subject: "Your Certificate - Hackathon"
- Include credential ID
- Have download button
- Have verification link

## 🔗 Quick Links

- **Local**: http://localhost:3000
- **Vercel Dashboard**: https://vercel.com/dashboard
- **Resend Dashboard**: https://resend.com/dashboard
- **Supabase Dashboard**: https://supabase.com/dashboard
- **MongoDB Atlas**: https://cloud.mongodb.com

## 📞 Still Having Issues?

1. Check Vercel function logs
2. Check Resend logs
3. Verify all environment variables are set
4. Make sure you redeployed after adding variables
5. Generate a NEW certificate (don't test with old ones)
