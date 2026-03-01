# 📧 Email Setup Guide - DOT SPPU Credentials

## Current Configuration

The platform is configured to send emails with:
- **Sender Name**: "DOT SPPU Credentials"
- **From Email**: `onboarding@resend.dev` (Resend's verified domain)
- **Reply-To**: `dot.sppu.credential@gmail.com` (your Gmail)

This means:
- Recipients see "DOT SPPU Credentials" as the sender
- When they reply, the email goes to `dot.sppu.credential@gmail.com`
- No Gmail configuration needed!

---

## Option 1: Current Setup (Recommended for Now)

### What You Have:
✅ Emails send from "DOT SPPU Credentials"  
✅ Replies go to your Gmail  
✅ No additional setup needed  
✅ Works immediately  

### Vercel Environment Variables:
```bash
RESEND_API_KEY=re_your_resend_api_key
RESEND_FROM_EMAIL=onboarding@resend.dev
```

### How Recipients See It:
```
From: DOT SPPU Credentials <onboarding@resend.dev>
Reply-To: dot.sppu.credential@gmail.com
Subject: Your Certificate - Hackathon
```

---

## Option 2: Add Custom Domain (Production)

If DOT has an official domain (e.g., `sppu.edu`, `dot.sppu.ac.in`), you can use it:

### Step 1: Add Domain to Resend

1. Go to: https://resend.com/domains
2. Click "Add Domain"
3. Enter your domain (e.g., `sppu.edu`)
4. Resend will provide DNS records

### Step 2: Add DNS Records

Add these records to your domain's DNS settings:

**Example DNS Records:**
```
Type: TXT
Name: resend._domainkey
Value: [provided by Resend]

Type: TXT  
Name: @
Value: [SPF record provided by Resend]

Type: CNAME
Name: resend
Value: [provided by Resend]
```

### Step 3: Wait for Verification

- Usually takes 24-48 hours
- Check status in Resend dashboard

### Step 4: Update Vercel Environment Variable

```bash
RESEND_FROM_EMAIL=credentials@sppu.edu
# or
RESEND_FROM_EMAIL=certificates@dot.sppu.ac.in
```

### Step 5: Update Email Code

If you want to change the sender name, edit `lib/email.ts`:

```typescript
from: 'DOT SPPU <credentials@sppu.edu>',
```

---

## Option 3: Use Gmail Directly (Not Recommended)

Gmail doesn't allow third-party services like Resend to send from `@gmail.com` addresses.

**Why not recommended:**
- Gmail blocks most third-party senders
- Emails may go to spam
- Requires app passwords and less secure settings
- Daily sending limits (500 emails/day)

**If you still want to try:**

1. Enable 2-Factor Authentication on Gmail
2. Generate App Password:
   - Go to: https://myaccount.google.com/apppasswords
   - Create password for "Mail"
3. Use a different email library (Nodemailer instead of Resend)

**This requires code changes and is not recommended for production.**

---

## Recommended Setup for DOT

### For Testing/Development:
✅ **Use Option 1** (Current Setup)
- From: "DOT SPPU Credentials <onboarding@resend.dev>"
- Reply-To: dot.sppu.credential@gmail.com
- Works immediately, no setup needed

### For Production:
✅ **Use Option 2** (Custom Domain)
- Get official domain from SPPU IT department
- Examples: `sppu.edu`, `dot.sppu.ac.in`, `technology.sppu.ac.in`
- Professional appearance
- Better email deliverability
- No daily limits

---

## Current Email Template

Recipients receive a professional HTML email with:

- 🎉 Congratulations header
- Certificate details (Name, Event, Grade)
- Credential ID
- Download button
- Verification link
- QR code mention
- DOT SPPU branding

**Preview:**
```
From: DOT SPPU Credentials <onboarding@resend.dev>
Reply-To: dot.sppu.credential@gmail.com
Subject: Your Certificate - Hackathon

🎉 Congratulations!

Dear [Name],

Your certificate for Hackathon is ready!

Credential ID: DOT-SPPU-XXXXXXXX

[Download Certificate Button]

Verify Your Certificate:
https://your-app.vercel.app/verify/DOT-SPPU-XXXXXXXX

---
Department of Technology
Savitribai Phule Pune University
```

---

## Testing Email Delivery

### Test Locally:

1. Make sure `.env` has:
   ```
   RESEND_API_KEY=re_your_api_key
   RESEND_FROM_EMAIL=onboarding@resend.dev
   ```

2. Run the app:
   ```bash
   npm run dev
   ```

3. Generate a test certificate with your email

4. Check your inbox (and spam folder)

### Test on Vercel:

1. Ensure environment variables are set in Vercel
2. Generate a certificate
3. Check Vercel function logs for errors
4. Check Resend dashboard for delivery status

---

## Troubleshooting

### Emails Not Sending

**Check Resend Dashboard:**
- Go to: https://resend.com/emails
- See delivery status and errors

**Check Vercel Logs:**
- Go to: Vercel Dashboard → Deployments → Function Logs
- Look for email-related errors

**Common Issues:**

1. **Invalid API Key**
   - Verify `RESEND_API_KEY` in Vercel
   - Check it starts with `re_`

2. **Domain Not Verified**
   - If using custom domain, check verification status
   - Use `onboarding@resend.dev` for testing

3. **Rate Limit Exceeded**
   - Free tier: 100 emails/day, 3,000/month
   - Check usage in Resend dashboard

4. **Emails in Spam**
   - Add custom domain for better deliverability
   - Ask recipients to whitelist sender

---

## Upgrading Email Service

### Resend Free Tier:
- 100 emails/day
- 3,000 emails/month
- Perfect for testing and small events

### Resend Pro ($20/month):
- 50,000 emails/month
- Custom domains
- Better support
- Analytics

### When to Upgrade:
- Sending more than 100 certificates/day
- Need custom domain immediately
- Want detailed analytics
- Require priority support

---

## Summary

**Current Setup (No Changes Needed):**
```
✅ Sender: DOT SPPU Credentials
✅ From: onboarding@resend.dev
✅ Reply-To: dot.sppu.credential@gmail.com
✅ Works immediately
✅ Professional appearance
✅ Free tier: 100 emails/day
```

**For Production (Future):**
```
📧 Get official SPPU domain
🔧 Add domain to Resend
⏰ Wait for DNS verification
✅ Update RESEND_FROM_EMAIL
🎉 Professional @sppu.edu emails
```

---

## Need Help?

- **Resend Docs**: https://resend.com/docs
- **Resend Support**: support@resend.com
- **Check Logs**: Vercel Dashboard → Function Logs
- **Test Emails**: Resend Dashboard → Emails

---

**Current configuration is production-ready and requires no changes!**
