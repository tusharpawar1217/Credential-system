# ⚡ QUICK START - Multi-Tenant SaaS

## 🚀 Get Running in 5 Minutes

### Step 1: Install Dependencies (30 seconds)
```bash
npm install
```

### Step 2: Setup Environment (1 minute)
Create `.env.local`:
```env
MONGODB_URI=your-mongodb-connection-string
JWT_SECRET=your-random-secret-key
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
SUPABASE_SERVICE_ROLE_KEY=your-supabase-key
RESEND_API_KEY=your-resend-api-key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### Step 3: Migrate Database (2 minutes)
```bash
# This creates default SPPU institution & admin user
node scripts/migrate-to-multitenant.js

# When prompted, create super admin:
# Email: admin@sppu.edu
# Password: admin123 (or your choice)
```

### Step 4: Seed Demo Themes (30 seconds)
```bash
node scripts/seed-demo-templates.js
```

### Step 5: Start Development Server (10 seconds)
```bash
npm run dev
```

### Step 6: Login & Test (1 minute)
1. Go to: http://localhost:3000/login
2. Login with:
   - Email: `admin@sppu.edu`
   - Password: `admin123` (or what you set)
3. You'll be redirected to `/super-admin/dashboard`

---

## 🎯 What to Test First

### Create Your First Test Institution
1. Click "New Institution"
2. Fill in:
   - Name: Test University
   - Email: admin@test.edu
   - Quota: 1000
3. Click "Create Institution"

### Create Admin User for Test Institution
1. Go to Institutions list
2. Create user:
   - Email: admin@test.edu
   - Password: test123
   - Role: Institution Admin

### Test Institution Admin Access
1. Logout
2. Login as `admin@test.edu` / `test123`
3. You'll see institution dashboard
4. Test features:
   - ✅ Upload logo
   - ✅ Create theme
   - ✅ Generate certificate
   - ✅ View statistics

---

## 📊 Verify Everything Works

### Test 1: Data Isolation ✅
```bash
# Generate certificate as SPPU admin
# Generate certificate as Test Univ admin
# Verify each institution sees only their own data
```

### Test 2: Quota System ✅
```bash
# Check quota on dashboard
# Generate certificates
# Verify quota decreases
# Try exceeding quota (should fail)
```

### Test 3: Theme System ✅
```bash
# Create custom theme
# Set as default
# Generate certificate
# Verify certificate uses theme colors
```

---

## 🔧 Troubleshooting

### "Cannot connect to MongoDB"
- Check MONGODB_URI in .env.local
- Verify MongoDB is running
- Check network connectivity

### "JWT token invalid"
- Clear localStorage
- Login again
- Check JWT_SECRET is set

### "No institution found"
- Run migration script again
- Check MongoDB has 'institutions' collection

### "File upload fails"
- Check Supabase keys
- Verify storage bucket exists
- Check file size (<2MB)

---

## 📁 Project Structure

```
├── pages/
│   ├── admin/           # Institution admin portal
│   │   ├── dashboard.tsx
│   │   ├── settings.tsx
│   │   ├── users.tsx
│   │   └── themes.tsx
│   ├── super-admin/     # Super admin portal
│   │   ├── dashboard.tsx
│   │   ├── institutions.tsx
│   │   └── create-institution.tsx
│   └── api/             # Backend APIs
│       ├── institutions/
│       ├── themes/
│       └── certificates/
├── components/
│   ├── AdminLayout.tsx  # Admin navigation
│   └── RoleGuard.tsx    # RBAC component
├── lib/
│   ├── auth.ts          # Authentication
│   ├── certificate-themed.ts  # PDF generation
│   └── api-middleware.ts      # Auth middleware
└── scripts/
    ├── migrate-to-multitenant.js
    └── seed-demo-templates.js
```

---

## 🎓 Learn More

- **Full Documentation:** See `README.md`
- **API Reference:** See `API_DOCUMENTATION.md`
- **Security Guide:** See `RBAC_GUIDE.md`
- **Testing Guide:** See `TEST_GUIDE.md`
- **Database Schema:** See `DATABASE_SCHEMA.md`

---

## 💡 Common Tasks

### Add New Institution
```
Super Admin → New Institution → Fill form → Create
```

### Create User
```
Institution Admin → Users → Add User → Select role → Create
```

### Customize Theme
```
Institution Admin → Themes → Create Theme → Edit colors → Save
```

### Generate Certificate
```
Certificates → Single/Bulk → Fill form → Generate
```

### Upload Branding
```
Settings → Upload Logo → Upload Signature → Save
```

---

## 🚀 Production Deployment

See `DEPLOYMENT_READY.md` for complete deployment guide.

Quick version:
1. Push to GitHub
2. Deploy to Vercel/Railway
3. Set environment variables
4. Run migration on production DB
5. Test with production URL

---

## ✅ Success Checklist

- [ ] npm install completed
- [ ] .env.local configured
- [ ] Migration script run successfully
- [ ] Demo themes seeded
- [ ] Dev server running
- [ ] Can login as super admin
- [ ] Can create test institution
- [ ] Can create institution admin
- [ ] Can login as institution admin
- [ ] Can generate certificate
- [ ] Data isolation verified
- [ ] Quota system working

---

## 🎉 You're All Set!

Your multi-tenant certificate platform is ready!

**Next Steps:**
1. Create your institutions
2. Invite users
3. Customize themes
4. Start generating certificates!

**Need Help?**
- Check documentation in project root
- Review API_DOCUMENTATION.md for API details
- See TEST_GUIDE.md for testing scenarios

---

**Built with:** Next.js, MongoDB, Supabase, Resend
**Features:** Multi-tenancy, RBAC, Themes, Branding, Quotas, Audit Logs
**Status:** Production Ready 🚀
