# Role-Based Access Control (RBAC) Guide

## Overview
The certification platform implements a three-tier role-based access control system to manage multi-tenant operations securely.

---

## Role Hierarchy

### 1. Super Admin (`super_admin`)
**Highest level of access - Platform administrators**

#### Permissions:
- ✅ Full access to all institutions and their data
- ✅ Create, read, update, and delete institutions
- ✅ Create and manage users across all institutions
- ✅ View all certificates across all institutions
- ✅ Access super admin dashboard with platform-wide analytics
- ✅ Manage global certificate themes and templates
- ✅ Update subscription plans and quotas
- ✅ Access audit logs for all institutions
- ✅ Override institution settings

#### Characteristics:
- `institutionId` is `null` or `undefined`
- Can impersonate any institution's context
- Has no certificate generation quota limits

#### Use Cases:
- Platform owners and operators
- System administrators
- Support staff with elevated privileges

---

### 2. Institution Admin (`institution_admin`)
**Institution-level administrators**

#### Permissions:
- ✅ Full access within their own institution only
- ✅ View and update their institution's settings
- ✅ Manage branding (logos, colors, signatures)
- ✅ Create and manage users within their institution
- ✅ Generate certificates (single and bulk)
- ✅ View all certificates issued by their institution
- ✅ Create and manage custom certificate themes
- ✅ View institution-specific analytics and reports
- ✅ Manage certificate quotas and usage
- ❌ Cannot access other institutions' data
- ❌ Cannot change subscription plan (super admin only)

#### Characteristics:
- `institutionId` is set to their institution
- All database queries are automatically filtered by `institutionId`
- Subject to their institution's certificate quota

#### Use Cases:
- University department heads
- College administrators
- Organization managers

---

### 3. Coordinator (`coordinator`)
**Limited operational role**

#### Permissions:
- ✅ Generate certificates (single and bulk)
- ✅ View certificates they created
- ✅ Access certificate generation dashboard
- ✅ Use existing certificate themes
- ❌ Cannot create or manage users
- ❌ Cannot update institution settings
- ❌ Cannot manage branding
- ❌ Cannot create custom themes
- ❌ Limited analytics access

#### Characteristics:
- `institutionId` is set to their institution
- Can only see their own generated certificates (future enhancement)
- Subject to their institution's certificate quota

#### Use Cases:
- Event coordinators
- Faculty members
- Administrative staff

---

## Implementation Details

### Token Structure
JWT tokens contain:
```typescript
{
  userId: string,
  email: string,
  role: 'super_admin' | 'institution_admin' | 'coordinator',
  institutionId?: string  // null for super_admin
}
```

### Middleware Protection

#### `withAuth(handler)`
Basic authentication check - ensures valid JWT token exists.
```typescript
// Usage
export default withAuth(async (req, res) => {
  // req.user is available here
});
```

#### `withSuperAdmin(handler)`
Requires super admin role.
```typescript
// Usage
export default withSuperAdmin(async (req, res) => {
  // Only super admins can access
});
```

#### `withInstitutionAccess(handler)`
Verifies user can access specific institution's data.
```typescript
// Usage
export default withInstitutionAccess(async (req, res) => {
  // User has access to req.query.institutionId or req.body.institutionId
});
```

### Authorization Helper Functions

```typescript
// Check if user is super admin
isSuperAdmin(user: UserPayload): boolean

// Check if user is institution admin
isInstitutionAdmin(user: UserPayload): boolean

// Check if user can manage an institution
canManageInstitution(user: UserPayload, institutionId: string): boolean

// Check if user can access institution data (read-only)
canAccessInstitutionData(user: UserPayload, institutionId: string): boolean

// Get the institution ID for current user's context
getUserInstitutionId(req: AuthenticatedRequest): string | null
```

---

## Data Isolation Strategy

### Super Admin
No filtering - can query any data across all institutions.

```typescript
// No institutionId filter needed
const certificates = await db.collection('certificates').find({}).toArray();
```

### Institution Admin & Coordinator
All queries must include `institutionId` filter.

```typescript
// Automatic filtering
const institutionId = getUserInstitutionId(req);
const certificates = await db.collection('certificates')
  .find({ institutionId })
  .toArray();
```

### Middleware Enforcement
The middleware automatically:
1. Extracts `institutionId` from token
2. Validates access permissions
3. Rejects unauthorized requests
4. Logs security events

---

## API Endpoint Protection

### Example 1: Super Admin Only
```typescript
// /api/institutions/create.ts
export default withSuperAdmin(async (req, res) => {
  // Only super admins can create institutions
});
```

### Example 2: Institution-Scoped Access
```typescript
// /api/certificates/list.ts
export default withAuth(async (req, res) => {
  const institutionId = getUserInstitutionId(req);
  
  if (!institutionId && !isSuperAdmin(req.user)) {
    return res.status(400).json({ error: 'No institution' });
  }
  
  const query = isSuperAdmin(req.user) 
    ? {} 
    : { institutionId };
  
  const certificates = await db.collection('certificates')
    .find(query)
    .toArray();
});
```

### Example 3: Role-Based Logic
```typescript
// /api/institutions/update.ts
export default withAuth(async (req, res) => {
  const { institutionId, subscriptionPlan } = req.body;
  
  // Check management permission
  if (!canManageInstitution(req.user, institutionId)) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  
  const updates: any = { /* safe updates */ };
  
  // Only super admin can change subscription
  if (subscriptionPlan && isSuperAdmin(req.user)) {
    updates.subscriptionPlan = subscriptionPlan;
  }
  
  await db.collection('institutions')
    .updateOne({ institutionId }, { $set: updates });
});
```

---

## Route Protection Patterns

### Frontend Routes

#### Public Routes
- `/` - Landing page
- `/login` - Login page
- `/verify/:id` - Certificate verification

#### Protected Routes (All Roles)
- `/dashboard` - Main dashboard (role-specific content)
- `/certificates` - Certificate management

#### Institution Admin Routes
- `/institution-admin/settings` - Institution settings
- `/institution-admin/users` - User management
- `/institution-admin/themes` - Theme management
- `/institution-admin/analytics` - Analytics dashboard

#### Super Admin Routes
- `/super-admin/dashboard` - Platform overview
- `/super-admin/institutions` - Institution management
- `/super-admin/users` - Global user management
- `/super-admin/analytics` - Platform analytics

---

## Security Best Practices

### 1. Never Trust Client Input
Always validate `institutionId` from request against user's token:
```typescript
if (req.body.institutionId !== req.user.institutionId && !isSuperAdmin(req.user)) {
  return res.status(403).json({ error: 'Forbidden' });
}
```

### 2. Use Middleware Consistently
Never implement auth logic directly in handlers:
```typescript
// ❌ Bad
export default async function handler(req, res) {
  const token = req.cookies.token;
  // Manual auth logic...
}

// ✅ Good
export default withAuth(async (req, res) => {
  // User already authenticated
});
```

### 3. Log Security Events
Always log important actions:
```typescript
await db.collection('audit_logs').insertOne({
  userId: req.user.userId,
  userEmail: req.user.email,
  institutionId: req.user.institutionId,
  action: 'certificate_deleted',
  resource: 'certificate',
  resourceId: credentialId,
  timestamp: new Date(),
});
```

### 4. Validate Institution Status
Check institution is active before operations:
```typescript
const institution = await db.collection('institutions')
  .findOne({ institutionId: req.user.institutionId });

if (institution.status !== 'active') {
  return res.status(403).json({ 
    error: 'Institution is not active' 
  });
}
```

### 5. Implement Rate Limiting
Protect against abuse (future enhancement):
```typescript
// Check quota before certificate generation
if (institution.certificatesUsed >= institution.certificateQuota) {
  return res.status(429).json({ 
    error: 'Certificate quota exceeded' 
  });
}
```

---

## Testing RBAC

### Test Cases

#### 1. Super Admin Access
```typescript
// Should access any institution's data
GET /api/institutions/list?institutionId=inst_123
Authorization: Bearer <super_admin_token>
// Expected: 200 OK
```

#### 2. Institution Admin - Valid Access
```typescript
// Should access own institution
GET /api/certificates/list
Authorization: Bearer <institution_admin_token_inst_123>
// Expected: 200 OK with inst_123 certificates only
```

#### 3. Institution Admin - Invalid Access
```typescript
// Should NOT access other institution
GET /api/institutions/inst_456
Authorization: Bearer <institution_admin_token_inst_123>
// Expected: 403 Forbidden
```

#### 4. Coordinator - Limited Access
```typescript
// Should generate certificates
POST /api/certificates/single
Authorization: Bearer <coordinator_token>
// Expected: 200 OK

// Should NOT create users
POST /api/institutions/users/create
Authorization: Bearer <coordinator_token>
// Expected: 403 Forbidden
```

---

## Migration Path

### Phase 1: Existing Users
1. All existing users become `institution_admin` of default "SPPU" institution
2. Create super admin user manually via script
3. Assign `institutionId` to existing users

### Phase 2: New Users
1. Created through institution management UI
2. Automatically assigned `institutionId`
3. Role selected during creation

### Phase 3: Self-Registration (Future)
1. Institutions can enable self-registration
2. New users start as `coordinator`
3. Institution admin can promote users

---

## Role Transition Matrix

| From Role | To Role | Who Can Change |
|-----------|---------|----------------|
| coordinator | institution_admin | Super Admin, Current Institution Admin |
| institution_admin | coordinator | Super Admin, Current Institution Admin |
| coordinator | super_admin | Manual database update only |
| institution_admin | super_admin | Manual database update only |
| super_admin | * | Not allowed (security) |

---

## Common RBAC Patterns

### Pattern 1: Institution-Scoped List
```typescript
export default withAuth(async (req, res) => {
  const query = isSuperAdmin(req.user)
    ? {}
    : { institutionId: req.user.institutionId };
    
  const items = await db.collection('items').find(query).toArray();
  res.json({ items });
});
```

### Pattern 2: Hierarchical Permission Check
```typescript
function canPerformAction(user: UserPayload, action: string): boolean {
  const permissions = {
    super_admin: ['*'],
    institution_admin: ['create', 'read', 'update', 'delete'],
    coordinator: ['create', 'read'],
  };
  
  const userPerms = permissions[user.role] || [];
  return userPerms.includes('*') || userPerms.includes(action);
}
```

### Pattern 3: Resource Owner Check
```typescript
// Check if user created the resource (future)
const certificate = await db.collection('certificates').findOne({ credentialId });

if (certificate.createdBy !== req.user.userId && !isSuperAdmin(req.user)) {
  return res.status(403).json({ error: 'Not authorized' });
}
```

