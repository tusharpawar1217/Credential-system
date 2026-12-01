# Getting Started - Multi-Tenant Certificate Platform

## 🎯 What You're Building

You're transforming a single-institution certificate platform into a **multi-tenant SaaS** where multiple educational institutions can:
- Manage their own certificates with custom branding
- Create custom certificate themes
- Manage users with role-based access
- Track certificate quotas and usage

---

## 📊 Current Progress: 5/11 Tasks Done (45%)

✅ Database schema designed  
✅ Institution management APIs created  
✅ Role-based access control implemented  
✅ Certificate theme system built  
✅ Migration scripts ready  

🚧 Remaining: UI development, certificate generation update, testing

---

## 🚀 Setup Your Development Environment

### Prerequisites
- Node.js 18+ installed
- MongoDB (local or Atlas)
- Supabase account (for file storage)
- Git

### Step 1: Clone and Install
```bash
cd "g:\DOT project\Credential-system"
npm install
```

### Step 2: Environment Setup
Create `.env.local` file:
```env
# MongoDB - Your local or cloud MongoDB
MONGODB_URI=mongodb://localhost:27017

# JWT Secret - Generate with: openssl rand -base64 32
JWT_SECRET=your-super-secret-key-here

# Supabase - For certificate file storage
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-key

# Email - Resend.com for sending certificates
RESEND_API_KEY=re_xxxxx

# App URL
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### Step 3: Run Migration (IMPORTANT!)
This converts your existing single-tenant data to multi-tenant structure:

```bash
node scripts/migrate-to-multitenant.js
```

**What this does:**
- Creates default "SPPU" institution with existing data
- Converts existing users to new role system (admin → institution_admin)
- Links all existing certificates to SPPU institution
- Creates default theme based on current design
- Prompts you to create super admin user

**Super Admin Credentials:**
- Save these! You'll need them to access the system
- Super admin can create new institutions
- Example: admin@platform.com / YourSecurePassword123

### Step 4: Seed Demo Templates
```bash
node scripts/seed-demo-templates.js
```

**What this does:**
- Creates 5 professional certificate themes
- Creates demo templates for new institutions
- Themes: Classic Professional, Modern Minimal, Elegant Gold, Academic Burgundy, Tech Cyan

### Step 5: Start Development Server
```bash
npm run dev
```

Visit: `http://localhost:3000`

---

## 🏗️ Project Architecture

### Database Collections
```
dot-certificates/
├── institutions      # Institution details, branding, quotas
├── users            # Users with role and institutionId
├── certificates     # Certificates linked to institutions
├── certificate_themes  # Custom certificate themes
├── batches          # Bulk generation jobs
├── audit_logs       # Security and compliance tracking
└── demo_templates   # Pre-built template catalog
```

### API Structure
```
/api/
├── auth/
│   └── login.ts              # Authentication
├── institutions/
│   ├── create.ts             # Create institution (super admin)
│   ├── list.ts               # List institutions
│   ├── [id].ts               # Get institution details
│   ├── update.ts             # Update institution
│   ├── delete.ts             # Delete institution
│   ├── upload-branding.ts    # Upload logos/signatures
│   └── users/
│       ├── create.ts         # Create institution user
│       └── list.ts           # List users
├── themes/
│   ├── create.ts             # Create theme
│   ├── list.ts               # List themes
│   ├── [id].ts               # Get theme
│   ├── update.ts             # Update theme
│   ├── delete.ts             # Delete theme
│   ├── duplicate.ts          # Clone theme
│   └── templates.ts          # Get demo templates
└── certificates/
    ├── single.ts             # Generate single certificate
    ├── bulk.ts               # Generate bulk certificates
    ├── list.ts               # List certificates
    └── [TO BE UPDATED]       # Need to add institutionId filters
```

---

## 🔐 Understanding Roles

### Super Admin (`super_admin`)
```typescript
{
  role: 'super_admin',
  institutionId: null,  // ← No institution!
  // Can access everything across all institutions
}
```

**What they can do:**
- Create/delete institutions
- Manage any institution's settings
- View all certificates across all institutions
- Create users for any institution
- Platform-wide analytics

### Institution Admin (`institution_admin`)
```typescript
{
  role: 'institution_admin',
  institutionId: 'inst_xyz123',  // ← Linked to institution
  // Can only access this institution's data
}
```

**What they can do:**
- Manage their institution's branding
- Create/manage users in their institution
- Generate certificates
- Create custom themes
- View their institution's analytics

### Coordinator (`coordinator`)
```typescript
{
  role: 'coordinator',
  institutionId: 'inst_xyz123',
  // Limited access within institution
}
```

**What they can do:**
- Generate certificates
- View certificates they created
- Basic dashboard access

---

## 🎨 Working with Themes

### Theme Structure
```typescript
{
  themeId: 'theme_xyz',
  name: 'My Custom Theme',
  institutionId: 'inst_xyz',  // Owner institution
  isPublic: false,            // Can others use it?
  isDefault: true,            // Default for institution?
  
  // Visual design
  colors: {
    primaryColor: '#17594A',
    accentColor: '#4FB09E',
    textColor: '#333333',
    backgroundColor: '#FFFFFF',
    borderColor: '#17594A',
  },
  
  fonts: {
    titleFont: 'TimesRoman',
    bodyFont: 'TimesRoman',
    titleSize: 58,
    bodySize: 14,
  },
  
  border: {
    style: 'double',  // solid, double, decorative, none
    width: 2,
    color: '#17594A',
  },
  
  badge: {
    style: 'rounded',  // rounded, rectangular, none
    color: '#4FB09E',
  },
  
  // Category-specific colors (optional)
  categoryColors: {
    TECHNICAL: { primaryColor: '#...',  accentColor: '#...' },
    CULTURAL:  { primaryColor: '#...',  accentColor: '#...' },
  }
}
```

### Creating a Theme via API
```bash
POST /api/themes/create
{
  "name": "My Theme",
  "colors": {
    "primaryColor": "#1E3A8A",
    "accentColor": "#3B82F6"
  },
  "fonts": {
    "titleFont": "TimesRoman",
    "bodyFont": "Helvetica"
  },
  "border": {
    "style": "double",
    "width": 2
  },
  "badge": {
    "style": "rounded",
    "color": "#3B82F6"
  }
}
```

---

## 🧪 Testing Your Changes

### Test Flow 1: Super Admin Creates Institution
```bash
# 1. Login as super admin
POST /api/auth/login
{
  "email": "admin@platform.com",
  "password": "YourPassword"
}

# 2. Create new institution
POST /api/institutions/create
{
  "name": "Test University",
  "email": "admin@test.edu",
  "phone": "+1234567890",
  "address": {
    "line1": "123 Main St",
    "city": "Boston",
    "state": "MA",
    "postalCode": "02101",
    "country": "USA"
  }
}

# 3. Create institution admin user
POST /api/institutions/users/create
{
  "institutionId": "inst_...",  # From step 2
  "email": "admin@test.edu",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe",
  "role": "institution_admin"
}
```

### Test Flow 2: Institution Admin Creates Theme
```bash
# 1. Login as institution admin
POST /api/auth/login
{
  "email": "admin@test.edu",
  "password": "password123"
}

# 2. List available themes (own + public)
GET /api/themes/list

# 3. Duplicate a public theme
POST /api/themes/duplicate
{
  "themeId": "theme_classic_professional",
  "newName": "Test University Theme"
}

# 4. Customize the duplicated theme
PUT /api/themes/update
{
  "themeId": "theme_...",  # From step 3
  "colors": {
    "primaryColor": "#7C2D12"  # University brand color
  },
  "isDefault": true
}
```

### Test Flow 3: Generate Certificate
```bash
# Generate certificate with institution's theme
POST /api/certificates/single
{
  "name": "Student Name",
  "email": "student@test.edu",
  "grade": "Winner",
  "eventName": "Hackathon 2024",
  "certificateType": "APPRECIATION",
  "category": "TECHNICAL"
  # Will automatically use institution's default theme
}
```

---

## 🐛 Common Issues & Solutions

### Issue 1: "Institution not found"
**Cause:** Migration script not run  
**Solution:** Run `node scripts/migrate-to-multitenant.js`

### Issue 2: "Forbidden: Cannot access this institution"
**Cause:** User trying to access another institution's data  
**Solution:** Check `institutionId` matches user's institution

### Issue 3: "No token provided"
**Cause:** Not logged in or token expired  
**Solution:** Login again to get fresh token

### Issue 4: Theme not applying to certificate
**Cause:** Certificate generation not updated yet (Task #8)  
**Solution:** This is pending - will update `lib/certificate.ts`

### Issue 5: MongoDB connection failed
**Cause:** MongoDB not running or wrong URI  
**Solution:** 
```bash
# Check MongoDB is running
mongosh

# Or update MONGODB_URI in .env.local
```

---

## 📁 Important Files to Know

### Core Libraries
- `lib/auth.ts` - Authentication and role helpers
- `lib/api-middleware.ts` - API route protection
- `lib/theme-utils.ts` - Theme color manipulation
- `lib/certificate.ts` - Certificate PDF generation (needs update)

### React Components
- `components/RoleGuard.tsx` - Conditional rendering by role
- `components/Footer.tsx` - Site footer
- `components/Navbar.tsx` - Navigation bar

### Configuration
- `middleware.ts` - Next.js middleware for route protection
- `next.config.js` - Next.js configuration
- `tsconfig.json` - TypeScript configuration

### Scripts
- `scripts/migrate-to-multitenant.js` - Data migration
- `scripts/seed-demo-templates.js` - Seed themes
- `scripts/create-admin.js` - Create admin (old, use migration now)

---

## 🎯 Next Tasks (Priority Order)

### 1. Update Certificate Generation (Critical)
**File:** `lib/certificate.ts`

**What to do:**
- Accept `themeId` parameter
- Fetch theme from database
- Apply theme colors dynamically instead of hardcoded
- Use institution logos from database
- Use institution signature from database

**Current:**
```typescript
// Hardcoded colors
const darkColor = rgb(0.09, 0.35, 0.29);  // ❌ Remove
const accentColor = rgb(0.31, 0.69, 0.62); // ❌ Remove
```

**Target:**
```typescript
// Dynamic from theme
const themeColors = getThemeColors(theme, category);
const darkColor = themeColors.primaryColor;  // ✅
const accentColor = themeColors.accentColor; // ✅
```

### 2. Add Data Isolation to Existing APIs
**Files:** `pages/api/certificates/*`

**What to do:**
- Add `withAuth` middleware
- Filter queries by `institutionId`
- Update responses to include institution check

**Example:**
```typescript
// Before
const certificates = await db.collection('certificates')
  .find({})
  .toArray();

// After
const institutionId = getUserInstitutionId(req);
const certificates = await db.collection('certificates')
  .find({ institutionId })  // ✅ Filter by institution
  .toArray();
```

### 3. Build Institution Admin Portal UI
**What to create:**
- `/pages/institution-admin/settings.tsx` - Institution settings
- `/pages/institution-admin/users.tsx` - User management
- `/pages/institution-admin/themes.tsx` - Theme management
- `/pages/institution-admin/branding.tsx` - Logo/signature upload

### 4. Build Super Admin Dashboard
**What to create:**
- `/pages/super-admin/dashboard.tsx` - Platform overview
- `/pages/super-admin/institutions.tsx` - Institution list
- `/pages/super-admin/analytics.tsx` - Platform analytics

---

## 💡 Tips for Development

### Use Console Logging
```typescript
console.log('User:', req.user);
console.log('InstitutionId:', getUserInstitutionId(req));
```

### Test API with curl
```bash
# Get auth token first
TOKEN=$(curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@platform.com","password":"password"}' \
  -c cookies.txt)

# Use token in subsequent requests
curl -X GET http://localhost:3000/api/institutions/list \
  -b cookies.txt
```

### Use MongoDB Compass
- Visual interface for MongoDB
- Download: https://www.mongodb.com/products/compass
- Connect to your database and browse collections

### Use Postman Collection
Create a Postman collection with all API endpoints for easy testing.

---

## 📚 Additional Resources

- **Next.js Docs:** https://nextjs.org/docs
- **MongoDB Docs:** https://docs.mongodb.com
- **pdf-lib Docs:** https://pdf-lib.js.org
- **Supabase Docs:** https://supabase.com/docs

---

## 🤝 Need Help?

1. Check documentation files:
   - `MULTI_TENANT_IMPLEMENTATION_SUMMARY.md`
   - `DATABASE_SCHEMA.md`
   - `API_DOCUMENTATION.md`
   - `RBAC_GUIDE.md`

2. Review existing API implementations in `pages/api/institutions/`

3. Check similar patterns in other multi-tenant apps

4. Test with Postman/curl before building UI

---

**Happy Coding! 🚀**

Remember: We're 45% done. Focus on getting certificate generation working with themes next!
