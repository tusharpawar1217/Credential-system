# 🚨 Quick Email Fix - Get Gmail Working Now!

## Problem: Emails not sending

**Reason:** SMTP credentials not configured yet.

---

## ✅ Quick Fix (5 Minutes)

### Step 1: Get Gmail App Password

1. **Open this link:** https://myaccount.google.com/apppasswords
   
2. **If you see "App passwords":**
   - Click "Select app" → Choose **Mail**
   - Click "Select device" → Choose **Other**
   - Type: `DOT Platform`
   - Click **Generate**
   - Copy the 16-character password (e.g., `abcd efgh ijkl mnop`)
   - **Remove all spaces:** `abcdefghijklmnop`

3. **If you DON'T see "App passwords":**
   - You need to enable 2-Factor Authentication first
   - Go to: https://myaccount.google.com/security
   - Click "2-Step Verification"
   - Follow the setup (takes 2 minutes)
   - Then go back to step 1

---

### Step 2: Update .env File

Open your `.env` file and replace this line:

```bash
SMTP_PASS=your-gmail-app-password-here
```

With your actual app password:

```bash
SMTP_PASS=abcdefghijklmnop
```

**Example:**
```bash
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=dot.sppu.credential@gmail.com
SMTP_PASS=abcdefghijklmnop
```

---

### Step 3: Restart Your App

```bash
# Stop the current server (Ctrl+C)
# Then restart:
npm run dev
```

---

### Step 4: Test Email

1. Go to: http://localhost:3000/login
2. Login as admin
3. Generate a test certificate with your email
4. Check your inbox!

---

## 🔍 Still Not Working?

### Check Console Logs

Look for these messages in your terminal:

**✅ Success:**
```
✅ Email sent to user@example.com
📧 Message ID: <...>
```

**❌ Error:**
```
❌ Email sending failed: Invalid login
```

### Common Errors & Fixes:

#### Error: "Invalid login: 535-5.7.8"
**Fix:** 
- Use App Password (not regular password)
- Enable 2FA first
- Remove spaces from app password

#### Error: "Connection timeout"
**Fix:**
- Check `SMTP_PORT=587`
- Check `SMTP_SECURE=false`
- Check internet connection

#### Error: "SMTP not configured"
**Fix:**
- Make sure all SMTP variables are in `.env`
- Restart the server after editing `.env`

---

## 🚀 For Vercel (Production)

After it works locally, add to Vercel:

1. Go to: https://vercel.com/dashboard
2. Click your project
3. Settings → Environment Variables
4. Add these 5 variables:

```
SMTP_HOST = smtp.gmail.com
SMTP_PORT = 587
SMTP_SECURE = false
SMTP_USER = dot.sppu.credential@gmail.com
SMTP_PASS = your-app-password
```

5. Redeploy

---

## 📧 Alternative: Use Resend (Easier)

If Gmail is too complicated, use Resend instead:

### 1. Sign up at Resend
- Go to: https://resend.com/signup
- Create account (free)

### 2. Get API Key
- Go to: https://resend.com/api-keys
- Create new key
- Copy it (starts with `re_`)

### 3. Update .env
```bash
# Comment out SMTP
# SMTP_HOST=smtp.gmail.com
# SMTP_PORT=587
# SMTP_SECURE=false
# SMTP_USER=dot.sppu.credential@gmail.com
# SMTP_PASS=your-password

# Add Resend
RESEND_API_KEY=re_your_api_key_here
RESEND_FROM_EMAIL=onboarding@resend.dev
```

### 4. Update lib/email.ts
Let me know if you want to switch to Resend and I'll update the code.

---

## 🎯 Quick Checklist

- [ ] Enable 2FA on Gmail
- [ ] Generate App Password
- [ ] Copy password (remove spaces)
- [ ] Update `.env` file
- [ ] Restart server (`npm run dev`)
- [ ] Test certificate generation
- [ ] Check email inbox
- [ ] Add to Vercel if working

---

## 💡 Need Help?

**Show me:**
1. What error message you see in the terminal
2. Screenshot of your `.env` SMTP section (hide the password)
3. Did you enable 2FA on Gmail?

I'll help you fix it!
