# Multi-Tenant Testing Guide

## Quick Start Testing

### 1. Setup (One-Time)

```bash
# Set environment variables
export MONGODB_URI="your-mongodb-uri"
export JWT_SECRET="your-secret"

# Run migration
node scripts/migrate-to-multitenant.js

# Seed demo themes
node scripts/seed-demo-templates.js

# Start dev server
npm run dev
```

### 2. Test Super Admin

```
URL: http://localhost:3000/login
Email: admin@sppu.edu
Password: admin123

Expected:
✓ Redirects to /super-admin/dashboard
✓ Can see all institutions
✓ Can create new institutions
✓ Platform-wide statistics visible
```

### 3. Test Institution Admin

**Create Test Institution:**
1. Login as super admin
2. Go to /super-admin/create-institution
3. Create "Test University"
4. Create user: admin@test.edu (role: institution_admin)

**Test Access:**
```
Login: admin@test.edu
Expected:
✓ Redirects to /admin/dashboard
✓ Can see only own institution data
✓ Can manage users, themes, settings
✓ Cannot see other institution data
```

### 4. Test Data Isolation

**Generate certificates in both institutions:**
1. Login as admin@sppu.edu
2. Generate certificate → Check institutionId in DB
3. Logout
4. Login as admin@test.edu
5. Generate certificate → Check different institutionId
6. Verify SPPU admin cannot see Test Univ certificates

**Expected Results:**
✓ Each institution sees only their certificates
✓ Super admin sees all certificates
✓ Database has correct institutionId on all records

### 5. Test Quota Enforcement

```bash
# Set low quota for test
# In MongoDB:
db.institutions.updateOne(
  { email: "admin@test.edu" },
  { $set: { maxCertificates: 5 } }
)

# Try generating 6 certificates
Expected:
✓ First 5 succeed
✓ 6th returns 403 quota exceeded error
```

### 6. Test Theme System

```
1. Login as institution admin
2. Go to /admin/themes
3. Create custom theme
4. Set as default
5. Generate certificate
6. Verify certificate uses new theme colors
```

### 7. Test Branding Upload

```
1. Go to /admin/settings
2. Upload logo (PNG, <2MB)
3. Upload signature (PNG, <2MB)
4. Generate certificate
5. Verify logo and signature appear on PDF
```

## Automated Test Checklist

### Security Tests
- [ ] Unauthenticated requests rejected (401)
- [ ] Wrong role cannot access admin routes (403)
- [ ] Institution A cannot access Institution B data (403)
- [ ] Super admin can access all data (200)
- [ ] Inactive institution blocked from API (403)

### Data Isolation Tests
- [ ] Certificate list filtered by institutionId
- [ ] Statistics scoped to institution
- [ ] Theme list shows only own + public themes
- [ ] User list shows only institution users
- [ ] Delete only works for own certificates

### Quota Tests
- [ ] Generation blocked when quota exceeded
- [ ] Bulk upload checks quota before processing
- [ ] Delete decrements quota
- [ ] certificatesIssued matches actual count

### Theme Tests
- [ ] Create theme with custom colors
- [ ] Duplicate public theme
- [ ] Set default theme
- [ ] Generate with theme applies correct colors
- [ ] Category color overrides work

### Upload Tests
- [ ] Logo upload validates file type
- [ ] Logo upload validates size (<2MB)
- [ ] Signature upload works
- [ ] Uploaded images appear on certificates
- [ ] Invalid files rejected

## Performance Tests

```bash
# Test with multiple institutions
# Create 10 institutions
# Generate 100 certificates in each
# Measure query times

Expected:
- List query < 500ms
- Certificate generation < 2s
- Statistics query < 1s
```

## Database Verification

```javascript
// Check all certificates have institutionId
db.certificates.find({ institutionId: null }).count()
// Expected: 0

// Check quota accuracy
db.institutions.find().forEach(inst => {
  const count = db.certificates.count({ institutionId: inst._id });
  print(`${inst.name}: issued=${inst.certificatesIssued}, actual=${count}`);
});
// Expected: All match

// Check indexes exist
db.certificates.getIndexes()
// Expected: institutionId_1_credentialId_1 exists
```

## Common Issues

### Issue: "No institution associated with user"
**Fix:** User needs institutionId in JWT token. Re-login.

### Issue: Quota not updating
**Fix:** Check API increments certificatesIssued on generation

### Issue: Cannot see certificates
**Fix:** Verify institutionId filter in list API

### Issue: Theme not applying
**Fix:** Check theme fetch in single.ts, verify themeId saved

### Issue: Upload fails
**Fix:** Check Supabase keys, file size limits

## Success Criteria

✅ All 11 certificate APIs have data isolation
✅ Super admin sees all data
✅ Institution admin sees only own data
✅ Coordinator can generate but not manage
✅ Quota enforced before generation
✅ Themes apply correctly to certificates
✅ Logo/signature appear on PDFs
✅ All audit logs created
✅ No cross-institution data leaks
✅ Performance acceptable (<2s generation)

## Next: Production Checklist

- [ ] Environment variables set correctly
- [ ] MongoDB indexes created
- [ ] SSL/TLS enabled
- [ ] Rate limiting configured
- [ ] Backup strategy in place
- [ ] Error logging configured
- [ ] Monitoring dashboards set up
