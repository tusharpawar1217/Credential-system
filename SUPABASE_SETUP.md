# Supabase Storage Setup Guide

## Why Supabase Instead of Google Drive?

- Simpler setup (no service accounts or OAuth)
- Better integration with serverless
- Free tier: 1GB storage + 2GB bandwidth
- Direct public URLs
- Built-in CDN
- No complex API configuration

## Step-by-Step Setup

### 1. Create Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Sign up or log in
3. Click "New Project"
4. Fill in:
   - Name: `dot-certificates`
   - Database Password: (generate strong password)
   - Region: Choose closest to your users
5. Wait for project to be created (~2 minutes)

### 2. Create Storage Bucket

1. In your project dashboard, click "Storage" in sidebar
2. Click "Create a new bucket"
3. Bucket name: `certificates`
4. Make it public:
   - Toggle "Public bucket" to ON
   - This allows anyone with the URL to view certificates
5. Click "Create bucket"

### 3. Get API Credentials

1. Go to Settings (gear icon) > API
2. Copy these values:

```
Project URL: https://xxxxxxxxxxxxx.supabase.co
anon public key: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
service_role key: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 4. Configure Environment Variables

Add to your `.env` file:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

### 5. Test Upload (Optional)

You can test by uploading a file manually:

1. Go to Storage > certificates bucket
2. Click "Upload file"
3. Upload any PDF
4. Click on the file
5. Copy the public URL
6. Open in browser to verify it's accessible

## Storage Policies (Already Configured)

Since we made the bucket public, anyone can:
- ✅ Read/download files (needed for certificate viewing)
- ❌ Upload files (only your backend can upload)
- ❌ Delete files (only your backend can delete)

## Free Tier Limits

- Storage: 1 GB
- Bandwidth: 2 GB/month
- Requests: Unlimited

For a certificate platform:
- Average PDF size: ~100KB
- 1GB = ~10,000 certificates
- 2GB bandwidth = ~20,000 downloads/month

## Monitoring Usage

1. Go to Settings > Usage
2. Monitor:
   - Storage used
   - Bandwidth used
   - API requests

## Upgrade Path

If you exceed free tier:
- Pro Plan: $25/month
  - 100 GB storage
  - 200 GB bandwidth
  - Priority support

## Security Best Practices

1. Never expose `SUPABASE_SERVICE_ROLE_KEY` in frontend
2. Use `NEXT_PUBLIC_SUPABASE_ANON_KEY` for client-side
3. Keep service role key in server-side code only
4. Rotate keys if compromised (Settings > API > Reset)

## Troubleshooting

### Upload fails with 403 error
- Check bucket is public
- Verify service role key is correct
- Ensure bucket name is exactly `certificates`

### Files not accessible
- Verify bucket is set to public
- Check the public URL format
- Test URL in incognito browser

### Storage full
- Check usage in Settings > Usage
- Delete old test files
- Consider upgrading plan

## Backup Strategy

Supabase doesn't auto-backup storage. Consider:

1. Keep certificate records in MongoDB (we do this)
2. Periodic exports of storage bucket
3. Use Supabase CLI for backups:

```bash
supabase storage download certificates --recursive
```

## Alternative: Cloudflare R2

If you need more storage:
- 10 GB free storage
- No egress fees
- S3-compatible API
- Requires more setup
