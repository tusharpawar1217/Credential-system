# Resend Email Setup Guide

Resend is a modern email API that's much easier than Gmail and perfect for sending transactional emails like certificates.

## Why Resend?

✅ Free tier: 3,000 emails/month (100/day)
✅ No complex OAuth or App Passwords
✅ Works perfectly with Vercel
✅ Simple API key authentication
✅ Professional email delivery
✅ Built for developers

## Setup Steps (2 minutes)

### 1. Create Resend Account

1. Go to https://resend.com
2. Click "Start Building"
3. Sign up with GitHub or email
4. Verify your email

### 2. Get API Key

1. After login, you'll see the dashboard
2. Click "API Keys" in the sidebar
3. Click "Create API Key"
4. Name it: "DOT Certificate Platform"
5. Copy the API key (starts with `re_`)

### 3. Add to .env File

```env
RESEND_API_KEY=re_YourActualAPIKeyHere
```

### 4. Test Email (Development)

For testing, Resend provides a test email:
- From: `onboarding@resend.dev`
- This works immediately without domain verification

### 5. Add Your Domain (Production - Optional)

To send from `dot.sppu.credential@gmail.com` or your own domain:

1. Go to "Domains" in Resend dashboard
2. Click "Add Domain"
3. Enter your domain (e.g., `sppu.edu.in`)
4. Add DNS records provided by Resend
5. Wait for verification (usually 5-10 minutes)
6. Update email code to use your domain

## Current Setup

The platform is configured to:
- Use Resend API for email delivery
- Send from `onboarding@resend.dev` (test mode)
- Beautiful HTML email template with DOT branding
- Automatic fallback if API key not configured

## Email Template Features

✅ Professional DOT green color scheme
✅ Congratulations message
✅ Credential ID display
✅ Download certificate button
✅ Verification link
✅ Mobile-responsive design

## Free Tier Limits

- 3,000 emails per month
- 100 emails per day
- Perfect for certificate platform

## Upgrade (if needed)

If you need more:
- Pro: $20/month = 50,000 emails
- Business: Custom pricing

## Testing

1. Add your Resend API key to `.env`
2. Restart the server
3. Generate a test certificate
4. Check your email inbox
5. Email should arrive within seconds

## Troubleshooting

### Email not received?
- Check spam folder
- Verify API key is correct
- Check Resend dashboard logs
- Ensure recipient email is valid

### API key not working?
- Make sure it starts with `re_`
- No spaces before/after the key
- Key should be on one line

### Want to use custom domain?
- Add domain in Resend dashboard
- Update DNS records
- Change `from` address in `lib/email.ts`

## Support

- Resend Docs: https://resend.com/docs
- Resend Discord: https://resend.com/discord
