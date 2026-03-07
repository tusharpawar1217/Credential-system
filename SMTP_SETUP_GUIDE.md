# 📧 SMTP Email Setup Guide - Gmail

## Overview

The platform now uses SMTP (Simple Mail Transfer Protocol) to send emails directly through Gmail. This is more reliable and uses your actual Gmail account.

---

## 🔧 Gmail SMTP Setup

### Step 1: Enable 2-Factor Authentication

1. Go to: https://myaccount.google.com/security
2. Scroll to "How you sign in to Google"
3. Click "2-Step Verification"
4. Follow the steps to enable 2FA
5. Verify with your phone

**Why needed?** Gmail requires 2FA to generate App Passwords for security.

---

### Step 2: Generate App Password

1. Go to: https://myaccount.google.com/apppasswords
2. You might need to sign in again
3. In "Select app" dropdown: Choose **Mail**
4. In "Select device" dropdown: Choose **Other (Custom name)**
5. Enter name: `DOT Certificate Platform`
6. Click **Generate**
7. Copy the 16-character password (e.g., `abcd efgh ijkl mnop`)
8. **Save it securely** - you won't see it again!

**Important:** This is NOT your regular Gmail password. It's a special app-specific password.

---

### Step 3: Configure Environment Variables

Add these to your `.env` file (locally) and Vercel (production):

```bash
# SMTP Configuration for Gmail
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=dot.sppu.credential@gmail.com
SMTP_PASS=abcdefghijklmnop

# Replace SMTP_PASS with your actual 16-character app password
# Remove spaces from the app password
```

---

## 🚀 Vercel Configuration

### Add Environment Variables to Vercel:

1. Go to: https://vercel.com/dashboard
2. Click your project: **Credential-system**
3. Go to **Settings** → **Environment Variables**
4. Add each variable for **all environments** (Production, Preview, Development):

```
Key: SMTP_HOST
Value: smtp.gmail.com

Key: SMTP_PORT
Value: 587

Key: SMTP_SECURE
Value: false

Key: SMTP_USER
Value: dot.sppu.credential@gmail.com

Key: SMTP_PASS
Value: your-16-character-app-password
```

5. Click **Save** for each
6. Go to **Deployments** → Click latest → **Redeploy**

---

## 📝 Local Testing

### 1. Create `.env` file:

```bash
# MongoDB
MONGODB_URI=your-mongodb-uri

# JWT
JWT_SECRET=your-jwt-secret

# Supabase
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# SMTP Email
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=dot.sppu.credential@gmail.com
SMTP_PASS=your-app-password-here

# App URL
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 2. Test Locally:

```bash
npm run dev
```

1. Go to: http://localhost:3000/login
2. Login as admin
3. Generate a test certificate with your email
4. Check your inbox!

---

## 🔍 Troubleshooting

### Issue: "Invalid login: 535-5.7.8 Username and Password not accepted"

**Solutions:**
1. ✅ Verify 2FA is enabled on Gmail
2. ✅ Use App Password (not regular password)
3. ✅ Remove spaces from app password
4. ✅ Check email address is correct
5. ✅ Generate a new app password if needed

### Issue: "Connection timeout"

**Solutions:**
1. ✅ Check `SMTP_PORT=587` (not 465)
2. ✅ Check `SMTP_SECURE=false`
3. ✅ Verify internet connection
4. ✅ Check firewall settings

### Issue: Emails going to spam

**Solutions:**
1. ✅ Ask recipients to mark as "Not Spam"
2. ✅ Add sender to contacts
3. ✅ Check email content (avoid spam words)
4. ✅ Verify SPF/DKIM records (advanced)

### Issue: "Less secure app access"

**Solution:**
- Gmail no longer uses "Less secure apps"
- You MUST use App Passwords with 2FA
- Regular password won't work

---

## 📊 Gmail Sending Limits

### Free Gmail Account:
- **500 emails per day**
- **500 recipients per email**
- Limit resets at midnight PST

### Google Workspace (Paid):
- **2,000 emails per day**
- Better deliverability
- Custom domain support

**For large events (>500 certificates/day):**
- Consider Google Workspace
- Or use batch processing over multiple days
- Or use professional email service (SendGrid, Mailgun)

---

## 🔐 Security Best Practices

1. **Never commit `.env` file to Git**
   - Already in `.gitignore`
   - Keep app passwords secret

2. **Rotate App Passwords regularly**
   - Generate new password every 3-6 months
   - Revoke old passwords

3. **Monitor Gmail activity**
   - Check: https://myaccount.google.com/device-activity
   - Review recent security events

4. **Use strong passwords**
   - For your main Gmail account
   - Enable 2FA on all accounts

---

## 📧 Email Template

Recipients will receive:

```
From: DOT SPPU Credentials <dot.sppu.credential@gmail.com>
Subject: Your Certificate - [Event Name]

🎉 Congratulations!

Dear [Name],

Your certificate for [Event] is ready!

Credential ID: DOT-SPPU-XXXXXXXX

[Download Certificate Button]

Verify Your Certificate:
[Verification Link]

---
Department of Technology
Savitribai Phule Pune University
```

---

## 🆚 SMTP vs Resend Comparison

### SMTP (Gmail) - Current Setup:
✅ Uses your actual Gmail account  
✅ Free (500 emails/day)  
✅ Familiar Gmail interface  
✅ Direct control  
❌ Requires App Password setup  
❌ 500/day limit  
❌ May go to spam  

### Resend (Previous Setup):
✅ Easy setup (just API key)  
✅ Better deliverability  
✅ 100 emails/day (free)  
✅ Professional appearance  
❌ Requires account signup  
❌ Can't use @gmail.com  

**Recommendation:** Use SMTP for now, upgrade to Resend or SendGrid for production.

---

## 🔄 Switching Back to Resend

If you want to switch back to Resend:

1. Install Resend:
```bash
npm install resend
```

2. Update environment variables:
```bash
RESEND_API_KEY=re_your_api_key
RESEND_FROM_EMAIL=onboarding@resend.dev
```

3. Restore old `lib/email.ts` from Git history

---

## ✅ Quick Setup Checklist

- [ ] Enable 2FA on Gmail
- [ ] Generate App Password
- [ ] Copy 16-character password
- [ ] Add to `.env` locally
- [ ] Add to Vercel environment variables
- [ ] Redeploy on Vercel
- [ ] Test certificate generation
- [ ] Check email delivery
- [ ] Verify email not in spam

---

## 📞 Need Help?

### Gmail Help:
- 2FA Setup: https://support.google.com/accounts/answer/185839
- App Passwords: https://support.google.com/accounts/answer/185833
- SMTP Settings: https://support.google.com/mail/answer/7126229

### Common Gmail SMTP Settings:
```
Host: smtp.gmail.com
Port: 587 (TLS) or 465 (SSL)
Security: STARTTLS (587) or SSL/TLS (465)
Authentication: Required
Username: your-email@gmail.com
Password: 16-character app password
```

---

## 🎉 You're All Set!

Once configured, emails will be sent automatically when certificates are generated. Recipients will receive professional HTML emails with download links and verification information.

**Test it now:**
1. Generate a test certificate
2. Check your email
3. Verify the certificate looks good
4. Share with your team!
