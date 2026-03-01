# QR Code Verification Fix

## Issues Fixed:

### 1. Bold Dynamic Fields on Certificate ✅
- **Name**: Already bold (34pt, TimesRomanBold)
- **Grade**: Now bold (e.g., "Winner", "First Prize")
- **Event Name**: Now bold (e.g., "Hackathon", "Coding Competition")

The certificate now displays:
```
Who has secured the Winner prize in the Hackathon category
                      ^^^^^^              ^^^^^^^^
                      (bold)              (bold)
```

### 2. QR Code URL Fallback ✅
Added fallback URL in case `NEXT_PUBLIC_APP_URL` is not set:
- Primary: Uses `NEXT_PUBLIC_APP_URL` from environment variables
- Fallback: Uses `https://credential-system.vercel.app`

## Important: Update Your Vercel Environment Variable

To ensure QR codes work correctly with your actual domain:

### Step 1: Get Your Vercel URL
1. Go to: https://vercel.com/dashboard
2. Click on your project: **Credential-system**
3. Copy your production URL (e.g., `https://credential-system-abc123.vercel.app`)

### Step 2: Update Environment Variable
1. In Vercel project, go to **Settings** → **Environment Variables**
2. Find `NEXT_PUBLIC_APP_URL`
3. Update the value to your actual Vercel URL
4. Make sure it's set for all environments (Production, Preview, Development)

### Step 3: Redeploy
1. Go to **Deployments** tab
2. Click latest deployment
3. Click "..." → "Redeploy"

## Testing QR Code

After redeployment:

1. Generate a test certificate
2. Download the PDF
3. Scan the QR code with your phone
4. It should open: `https://your-vercel-url.vercel.app/verify/DOT-SPPU-XXXXXXXX`
5. The verification page should show certificate details

## Troubleshooting

### QR Code Not Working?

**Check 1: Environment Variable**
```bash
# In Vercel Settings → Environment Variables
NEXT_PUBLIC_APP_URL=https://your-actual-url.vercel.app
```

**Check 2: MongoDB Connection**
- Ensure MongoDB URI is correct
- Check that certificates are being saved to database
- Verify credential ID format: `DOT-SPPU-XXXXXXXX`

**Check 3: Certificate in Database**
- Go to MongoDB Atlas
- Browse Collections → `dot-certificates` → `certificates`
- Find your certificate by credential ID
- Verify it has all required fields

**Check 4: Verify Page**
- Manually visit: `https://your-url.vercel.app/verify/DOT-SPPU-XXXXXXXX`
- Replace `DOT-SPPU-XXXXXXXX` with actual credential ID
- Should show certificate details or "Invalid Certificate"

### Certificate Not Downloading?

**Check Supabase:**
1. Go to Supabase dashboard
2. Storage → `certificates` bucket
3. Check if PDF files are being uploaded
4. Verify bucket is set to **Public**

**Check Service Role Key:**
- In Vercel, verify `SUPABASE_SERVICE_ROLE_KEY` is correct
- It should be the **service_role** key, not the anon key

## Current Status

✅ Certificate fields are now bold
✅ QR code has fallback URL
✅ Build successful
✅ Pushed to GitHub
✅ Vercel will auto-deploy

**Next:** Update `NEXT_PUBLIC_APP_URL` in Vercel with your actual URL!
