# Complete Services Guide - DOT Certificate Platform

## 📋 Table of Contents
1. [Vercel (Hosting)](#1-vercel-hosting)
2. [MongoDB Atlas (Database)](#2-mongodb-atlas-database)
3. [Supabase (File Storage)](#3-supabase-file-storage)
4. [Brevo (Email Service)](#4-brevo-email-service)
5. [Summary Comparison](#summary-comparison)

---

## 1. Vercel (Hosting)

### What is Vercel?
Vercel is a cloud platform for hosting web applications. It hosts our certificate platform website and handles all user requests.

### What We Use It For:
- Hosting the admin dashboard
- Hosting the public verification pages
- Running the certificate generation APIs
- Serving the website to users worldwide

### Free Tier Details (Hobby Plan)

| Feature | Free Tier Limit | Details |
|---------|----------------|---------|
| **Bandwidth** | 100 GB/month | Data transferred to users |
| **Build Execution** | 100 hours/month | Time to deploy updates |
| **Serverless Functions** | 100 GB-hours | API processing time |
| **Deployments** | Unlimited | Can update anytime |
| **Team Members** | 1 | Single admin account |
| **Custom Domain** | 1 domain | Can use custom URL |
| **SSL Certificate** | Free | HTTPS security included |
| **CDN** | Global | Fast loading worldwide |

### Real Usage Calculation:
- **Certificate PDF size:** ~200 KB
- **Web page load:** ~500 KB
- **1 certificate generation:** ~700 KB total
- **Free tier allows:** ~142,000 certificate generations/month
- **Typical DOT usage:** 1,000-5,000/month ✅ Well within limit

### When to Upgrade:
- If bandwidth exceeds 100 GB/month
- If you need team collaboration (multiple admins)
- If you need advanced analytics

### Paid Plans:
- **Pro Plan:** $20/month (~₹1,600)
  - 1 TB bandwidth
  - Unlimited team members
  - Advanced analytics
  - Priority support

### Current Status: ✅ FREE (Using 1-5% of free tier)

---

## 2. MongoDB Atlas (Database)

### What is MongoDB Atlas?
MongoDB Atlas is a cloud database service that stores all certificate records, admin credentials, and system data.

### What We Use It For:
- Storing certificate information (name, email, credential ID, etc.)
- Storing admin login credentials
- Tracking issued certificates
- Enabling search and filtering

### Free Tier Details (M0 Cluster)

| Feature | Free Tier Limit | Details |
|---------|----------------|---------|
| **Storage** | 512 MB | Total database size |
| **RAM** | Shared | Memory for operations |
| **Connections** | 500 concurrent | Simultaneous users |
| **Backup** | Not included | Manual export only |
| **Clusters** | 1 per project | One database |
| **Regions** | Limited | Mumbai available |
| **Support** | Community | Forum support only |

### Real Usage Calculation:
- **Each certificate record:** ~1 KB (1,024 bytes)
  - Name: ~50 bytes
  - Email: ~50 bytes
  - Event name: ~50 bytes
  - Credential ID: ~20 bytes
  - URLs: ~200 bytes
  - Dates: ~50 bytes
  - Metadata: ~600 bytes
- **Free tier can store:** ~500,000 certificates
- **Typical DOT usage:** 1,000-10,000 certificates ✅ Well within limit

### Database Size Examples:
- 1,000 certificates = ~1 MB (0.2% of free tier)
- 10,000 certificates = ~10 MB (2% of free tier)
- 100,000 certificates = ~100 MB (20% of free tier)
- 500,000 certificates = ~500 MB (98% of free tier)

### When to Upgrade:
- After storing 400,000+ certificates
- If you need automated backups
- If you need dedicated resources for better performance

### Paid Plans:
- **M10 (Shared):** $0.08/hour = ~₹2,000/month
  - 10 GB storage
  - 2 GB RAM
  - Automated backups
  - Better performance
  
- **M20 (Dedicated):** $0.20/hour = ~₹5,000/month
  - 20 GB storage
  - 4 GB RAM
  - Dedicated cluster

### Current Status: ✅ FREE (Using <1% of free tier)

---

## 3. Supabase (File Storage)

### What is Supabase?
Supabase is an open-source Firebase alternative that provides file storage. We use it to store the generated PDF certificates.

### What We Use It For:
- Storing certificate PDF files
- Providing download links to users
- Serving PDFs for verification
- Public access to certificates

### Free Tier Details

| Feature | Free Tier Limit | Details |
|---------|----------------|---------|
| **Storage** | 1 GB | Total file storage |
| **Bandwidth** | 2 GB/month | Download traffic |
| **File Uploads** | Unlimited | No limit on uploads |
| **API Requests** | 50,000/month | Storage operations |
| **Projects** | 2 | Separate environments |
| **Support** | Community | Forum support |

### Real Usage Calculation:
- **Each certificate PDF:** ~200 KB (with images, QR code, formatting)
- **Free tier can store:** ~5,000 certificates (1 GB ÷ 200 KB)
- **Free tier bandwidth:** ~10,000 downloads/month (2 GB ÷ 200 KB)
- **Typical DOT usage:** 
  - Storage: 500-2,000 certificates ✅ Within limit
  - Downloads: 1,000-5,000/month ✅ Within limit

### Storage Size Examples:
- 100 certificates = 20 MB (2% of free tier)
- 500 certificates = 100 MB (10% of free tier)
- 1,000 certificates = 200 MB (20% of free tier)
- 5,000 certificates = 1,000 MB (100% of free tier)

### Bandwidth Examples:
- 1,000 downloads = 200 MB (10% of free tier)
- 5,000 downloads = 1 GB (50% of free tier)
- 10,000 downloads = 2 GB (100% of free tier)

### When to Upgrade:
- After storing 4,000+ certificates
- If downloads exceed 10,000/month
- If you need automated backups

### Paid Plans:
- **Pro Plan:** $25/month (~₹2,000)
  - 100 GB storage
  - 200 GB bandwidth/month
  - Automated backups
  - 7-day point-in-time recovery
  - Priority support

### Current Status: ✅ FREE (Using 10-20% of free tier)

---

## 4. Brevo (Email Service)

### What is Brevo?
Brevo (formerly Sendinblue) is an email marketing and transactional email service. We use it to send certificate emails to recipients.

### What We Use It For:
- Sending certificate emails to winners/participants
- Delivering download links
- Sending verification links
- Professional email templates with DOT branding

### Free Tier Details

| Feature | Free Tier Limit | Details |
|---------|----------------|---------|
| **Emails per Day** | 300 | Daily sending limit |
| **Emails per Month** | ~9,000 | Monthly total |
| **Contacts** | Unlimited | No contact limit |
| **Email Templates** | Unlimited | Custom designs |
| **API Access** | Full | Complete API access |
| **Sender Email** | Any verified | dot.sppu.credential@gmail.com |
| **Tracking** | Included | Open/click tracking |
| **Support** | Email | 48-hour response |
| **Brevo Branding** | Small footer | "Sent via Brevo" |

### Real Usage Calculation:
- **1 certificate = 1 email**
- **Daily limit:** 300 certificates/day
- **Monthly limit:** ~9,000 certificates/month
- **Typical DOT usage:**
  - Small event: 50-100 certificates ✅ Easy
  - Medium event: 200-500 certificates ✅ Within limit
  - Large event: 1,000+ certificates ✅ Spread over 4 days
  - Monthly total: 1,000-5,000 ✅ Well within limit

### Usage Scenarios:

**Scenario 1: Regular Events**
- 10 events/month × 100 participants = 1,000 emails ✅ FREE

**Scenario 2: Large Event**
- 1 big event with 2,000 participants
- Day 1: 300 emails
- Day 2: 300 emails
- Day 3: 300 emails
- Day 4: 300 emails
- Day 5: 300 emails
- Day 6: 300 emails
- Day 7: 200 emails
- Total: 2,000 emails over 7 days ✅ FREE

**Scenario 3: Multiple Large Events**
- 3 events × 500 participants = 1,500 emails/month ✅ FREE

**Scenario 4: Very High Volume**
- 15,000 emails/month ❌ Exceeds free tier
- Need paid plan

### Email Features Included:
- ✅ Professional HTML templates
- ✅ Personalization (name, event, etc.)
- ✅ Attachments (can attach PDFs if needed)
- ✅ Open tracking (see who opened)
- ✅ Click tracking (see who clicked links)
- ✅ Bounce handling (invalid emails detected)
- ✅ Spam score checking
- ✅ SMTP & API access
- ✅ Real-time analytics

### When to Upgrade:
- If sending more than 300 emails/day regularly
- If monthly emails exceed 9,000
- If you want to remove Brevo branding
- If you need priority support

### Paid Plans:

**Lite Plan:** $25/month (~₹2,000)
- 20,000 emails/month
- No daily limit
- Remove Brevo branding
- Email support
- Advanced statistics

**Premium Plan:** $69/month (~₹5,500)
- 100,000 emails/month
- Marketing automation
- Landing pages
- Facebook ads
- Phone support

**Enterprise Plan:** Custom pricing
- 1,000,000+ emails/month
- Dedicated IP
- Account manager
- Custom contracts

### Brevo vs Other Services:

| Service | Free Tier | Cost After Free |
|---------|-----------|-----------------|
| **Brevo** | 300/day (9,000/month) | $25 for 20,000 |
| SendGrid | 100/day (3,000/month) | $15 for 40,000 |
| Mailgun | 5,000/month | $35 for 50,000 |
| Amazon SES | None (pay per email) | $0.10 per 1,000 |
| Gmail SMTP | 500/day | Not for bulk |

**Why Brevo?**
- ✅ Best free tier (9,000/month)
- ✅ No domain verification required
- ✅ Easy API integration
- ✅ Professional templates
- ✅ Good deliverability
- ✅ Indian support available

### Current Status: ✅ FREE (Using 10-50% of free tier)

---

## Summary Comparison

### All Services at a Glance

| Service | Purpose | Free Tier | Current Usage | Status |
|---------|---------|-----------|---------------|--------|
| **Vercel** | Hosting | 100 GB bandwidth | 1-5 GB | ✅ FREE |
| **MongoDB** | Database | 512 MB storage | 1-10 MB | ✅ FREE |
| **Supabase** | File Storage | 1 GB + 2 GB bandwidth | 100-200 MB | ✅ FREE |
| **Brevo** | Email | 9,000 emails/month | 1,000-5,000 | ✅ FREE |

### Total Current Cost: ₹0/month

---

## Detailed Usage Projections

### Year 1 (Months 1-12)

**Conservative Estimate:**
- 500 certificates/month
- All services: FREE
- Total cost: ₹0/month

**Moderate Estimate:**
- 2,000 certificates/month
- All services: FREE
- Total cost: ₹0/month

**Aggressive Estimate:**
- 5,000 certificates/month
- Supabase may need upgrade (approaching 1 GB)
- Total cost: ₹0-2,000/month

### Year 2 (Months 13-24)

**Conservative Estimate:**
- 1,000 certificates/month
- Supabase upgrade needed
- Total cost: ₹2,000/month

**Moderate Estimate:**
- 5,000 certificates/month
- Supabase + MongoDB upgrade
- Total cost: ₹4,000/month

**Aggressive Estimate:**
- 10,000 certificates/month
- All services upgraded
- Total cost: ₹6,000-8,000/month

---

## Cost Optimization Strategies

### 1. Storage Optimization
- **Current PDF size:** 200 KB
- **Optimized size:** 150 KB (25% reduction)
- **Benefit:** Store 33% more certificates

### 2. Email Batching
- Spread large events over multiple days
- Stay within 300/day limit
- Avoid paid plan

### 3. Archive Old Certificates
- Move certificates older than 2 years to cheaper storage
- Keep database lean
- Reduce costs

### 4. CDN Caching
- Enable on Vercel (free)
- Reduce bandwidth usage
- Faster loading

### 5. Compression
- Enable gzip compression
- Reduce bandwidth by 70%
- Free on Vercel

---

## Upgrade Decision Matrix

### When to Upgrade Each Service:

**Vercel:**
- ❌ Don't upgrade unless bandwidth exceeds 100 GB
- Unlikely for DOT's use case

**MongoDB:**
- ⚠️ Consider upgrade at 400,000 certificates
- Or if you need automated backups
- Estimated: Year 3-4

**Supabase:**
- ⚠️ Consider upgrade at 4,000 certificates
- Or if downloads exceed 10,000/month
- Estimated: Year 1-2

**Brevo:**
- ⚠️ Consider upgrade if consistently hitting 9,000/month
- Or for large events (500+ participants/day)
- Estimated: Year 2-3

---

## Frequently Asked Questions

### Q1: Can we use everything for free forever?
**A:** Yes, if monthly usage stays under:
- 5,000 certificates/month (storage limit)
- 10,000 downloads/month (bandwidth limit)
- 9,000 emails/month (email limit)

### Q2: What happens if we exceed free tier?
**A:** 
- Vercel: Service continues, charged for overage
- MongoDB: Need to upgrade or delete old data
- Supabase: Need to upgrade or delete old files
- Brevo: Emails queue until next day or upgrade

### Q3: Can we downgrade after upgrading?
**A:** Yes, all services allow downgrading. Data is retained.

### Q4: Are there any hidden costs?
**A:** No hidden costs. All pricing is transparent and predictable.

### Q5: What if we need more than free tier temporarily?
**A:** 
- Brevo: Spread emails over multiple days
- Supabase: Upgrade for 1 month, then downgrade
- All services: Pay only for what you use

### Q6: Is our data safe?
**A:** Yes, all services are:
- SOC 2 certified
- GDPR compliant
- Encrypted at rest and in transit
- Regular backups (on paid plans)

### Q7: Can we export our data?
**A:** Yes, all services allow full data export anytime.

### Q8: What if a service shuts down?
**A:** All services are established companies with millions of users. Risk is minimal. We can migrate to alternatives if needed.

---

## Alternative Services (Comparison)

### If We Need to Switch:

**Hosting Alternatives:**
- Netlify (100 GB free)
- Railway ($5/month)
- Render (750 hours free)

**Database Alternatives:**
- PostgreSQL on Supabase (500 MB free)
- Firebase Firestore (1 GB free)
- PlanetScale (5 GB free)

**Storage Alternatives:**
- Cloudinary (25 GB free)
- AWS S3 (5 GB free for 12 months)
- Backblaze B2 (10 GB free)

**Email Alternatives:**
- SendGrid (100/day free)
- Mailgun (5,000/month free)
- Amazon SES ($0.10 per 1,000)

**Current choice is optimal for DOT's needs.**

---

## Recommendations for HOD

### Immediate (Month 1-6):
- ✅ Continue with all free tiers
- ✅ Monitor usage monthly
- ✅ No budget needed

### Short-term (Month 7-12):
- ⚠️ Allocate ₹2,000/month for potential Supabase upgrade
- ✅ Still likely to stay free

### Long-term (Year 2+):
- ⚠️ Allocate ₹4,000-6,000/month budget
- ⚠️ Plan for growth

### Emergency Budget:
- ⚠️ Keep ₹10,000 reserve for unexpected spikes
- Unlikely to be needed

---

## Contact Information

**Service Support:**
- Vercel: support@vercel.com
- MongoDB: support@mongodb.com
- Supabase: support@supabase.io
- Brevo: contact@brevo.com

**Platform Admin:**
- Email: dot.sppu.credential@gmail.com
- Dashboard: https://credential-system-two.vercel.app

---

**Document Version:** 1.0  
**Last Updated:** March 2026  
**Prepared for:** Dr. Aditya Abhyankar, HOD, Department of Technology, SPPU
