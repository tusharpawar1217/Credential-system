# DOT Digital Certificate Platform - Cost Analysis & Service Details

## Executive Summary
This document outlines the services, free tier limits, and potential costs for the DOT Digital Certificate Generation Platform.

---

## 🎯 Platform Overview
A fully automated digital certificate generation and distribution system with:
- Secure certificate generation with QR codes
- Email delivery to recipients
- Public verification system
- LinkedIn integration for sharing
- Admin dashboard for management

---

## 💰 Service Costs Breakdown

### 1. **Hosting - Vercel**
**Current Plan:** Free (Hobby)

| Feature | Free Tier | Cost if Exceeded |
|---------|-----------|------------------|
| Bandwidth | 100 GB/month | $40 per 100 GB |
| Build Time | 100 hours/month | Rarely exceeded |
| Deployments | Unlimited | Free |
| Custom Domain | 1 domain | Free |

**Estimated Usage:**
- Each certificate PDF: ~200 KB
- 1000 certificates = ~200 MB bandwidth
- **Free tier can handle: ~500,000 certificate downloads/month**

**Recommendation:** Free tier is sufficient for DOT's needs. Upgrade only if downloads exceed 500,000/month.

---

### 2. **Database - MongoDB Atlas**
**Current Plan:** Free (M0 Cluster)

| Feature | Free Tier | Paid Tier (M10) |
|---------|-----------|-----------------|
| Storage | 512 MB | 10 GB |
| RAM | Shared | 2 GB Dedicated |
| Cost | ₹0/month | ~₹2,000/month (~$25) |

**Estimated Usage:**
- Each certificate record: ~1 KB
- 1000 certificates = ~1 MB
- **Free tier can store: ~500,000 certificates**

**Recommendation:** Free tier is sufficient. Upgrade to M10 only after 100,000+ certificates.

---

### 3. **File Storage - Supabase Storage**
**Current Plan:** Free

| Feature | Free Tier | Pro Plan |
|---------|-----------|----------|
| Storage | 1 GB | 100 GB |
| Bandwidth | 2 GB/month | 200 GB/month |
| Cost | ₹0/month | ~₹2,000/month (~$25) |

**Estimated Usage:**
- Each certificate PDF: ~200 KB
- 1000 certificates = ~200 MB storage
- **Free tier can store: ~5,000 certificates**
- **Free tier bandwidth: ~10,000 downloads/month**

**Recommendation:** Free tier good for initial phase. Upgrade to Pro after 5,000 certificates or if downloads exceed 10,000/month.

---

### 4. **Email Service - Brevo (formerly Sendinblue)**
**Current Plan:** Free

| Feature | Free Tier | Lite Plan | Premium Plan |
|---------|-----------|-----------|--------------|
| Emails/day | 300 | Unlimited | Unlimited |
| Emails/month | ~9,000 | 20,000 | 100,000 |
| Cost | ₹0/month | ~₹2,000/month (~$25) | ~₹5,500/month (~$69) |

**Estimated Usage:**
- 1 email per certificate
- Average event: 50-200 participants
- **Free tier: 300 certificates/day, 9,000/month**

**Recommendation:** 
- Free tier sufficient for regular events
- Upgrade to Lite if monthly certificates exceed 9,000
- For large events (500+ participants), consider Lite plan temporarily

---

## 📊 Cost Scenarios

### Scenario 1: Small Scale (Current)
**Monthly Usage:** 500 certificates
- Hosting: ₹0 (Free)
- Database: ₹0 (Free)
- Storage: ₹0 (Free)
- Email: ₹0 (Free)
**Total: ₹0/month**

### Scenario 2: Medium Scale
**Monthly Usage:** 5,000 certificates
- Hosting: ₹0 (Free)
- Database: ₹0 (Free)
- Storage: ₹2,000 (Pro - approaching limit)
- Email: ₹0 (Free - within 9,000 limit)
**Total: ₹2,000/month (~$25)**

### Scenario 3: Large Scale
**Monthly Usage:** 20,000 certificates
- Hosting: ₹0 (Free)
- Database: ₹2,000 (M10 - better performance)
- Storage: ₹2,000 (Pro)
- Email: ₹2,000 (Lite - 20,000 emails)
**Total: ₹6,000/month (~$75)**

### Scenario 4: Very Large Scale
**Monthly Usage:** 100,000 certificates
- Hosting: ₹3,200 (Bandwidth overage)
- Database: ₹4,000 (M20 cluster)
- Storage: ₹2,000 (Pro)
- Email: ₹5,500 (Premium)
**Total: ₹14,700/month (~$184)**

---

## 🎓 Recommended Plan for DOT SPPU

### Phase 1: Initial Launch (0-6 months)
**Expected Usage:** 1,000-2,000 certificates/month
- **Cost:** ₹0/month (All free tiers)
- **Action:** Monitor usage monthly

### Phase 2: Growth (6-12 months)
**Expected Usage:** 3,000-5,000 certificates/month
- **Cost:** ₹0-2,000/month
- **Action:** Upgrade Supabase Storage if needed

### Phase 3: Established (12+ months)
**Expected Usage:** 5,000-10,000 certificates/month
- **Cost:** ₹2,000-4,000/month
- **Action:** Consider Supabase Pro + MongoDB M10

---

## 💡 Cost Optimization Tips

1. **Storage Optimization**
   - Compress PDFs (currently ~200 KB, can reduce to ~150 KB)
   - Archive old certificates to cheaper storage after 1 year

2. **Email Optimization**
   - Use free tier for regular events
   - Upgrade temporarily for large events only
   - Batch processing to stay within daily limits

3. **Bandwidth Optimization**
   - Enable CDN caching (free on Vercel)
   - Compress certificate downloads

4. **Database Optimization**
   - Regular cleanup of test data
   - Archive old records after 2 years

---

## 🔒 Security & Compliance

All services are:
- ✅ GDPR Compliant
- ✅ SOC 2 Certified
- ✅ SSL/TLS Encrypted
- ✅ Regular backups included
- ✅ 99.9% uptime SLA

---

## 📈 Scalability

The platform can scale to:
- **100,000+ certificates/year** on free tier
- **1,000,000+ certificates/year** with paid plans (~₹10,000/month)
- Automatic scaling (no manual intervention needed)

---

## 🎯 Budget Recommendation for HOD

### Year 1 Budget
- **Months 1-6:** ₹0/month (Free tier)
- **Months 7-12:** ₹2,000/month (Storage upgrade)
- **Annual Total:** ₹12,000 (~$150)

### Year 2+ Budget
- **Regular Operations:** ₹4,000/month
- **Large Events (3-4/year):** ₹2,000 extra/event
- **Annual Total:** ₹56,000 (~$700)

### Emergency/Peak Budget
- **Maximum monthly cost:** ₹15,000 (~$188)
- Only if usage exceeds 100,000 certificates/month

---

## 📞 Support & Maintenance

### Included (Free)
- Community support forums
- Documentation
- Email support (48-hour response)

### Paid Support (Optional)
- Priority support: ~₹8,000/month (~$100)
- Dedicated account manager: ~₹16,000/month (~$200)

**Recommendation:** Free support is sufficient for DOT's needs.

---

## ✅ Conclusion

**Current Status:** Platform running entirely on free tier (₹0/month)

**Short-term (1 year):** Expected cost ₹0-2,000/month

**Long-term (2+ years):** Expected cost ₹4,000-6,000/month

**ROI:** Eliminates manual certificate printing, reduces paper costs, provides instant verification, and enhances DOT's digital presence.

---

## 📋 Next Steps for Approval

1. ✅ Platform is live and operational (₹0 cost)
2. ✅ Successfully tested with multiple certificates
3. ⏳ Approval for continued use
4. ⏳ Budget allocation for Year 2 (₹50,000-60,000)
5. ⏳ Plan for scaling if needed

---

**Prepared by:** DOT Technical Team  
**Date:** March 2026  
**Platform URL:** https://credential-system-two.vercel.app  
**Contact:** dot.sppu.credential@gmail.com
