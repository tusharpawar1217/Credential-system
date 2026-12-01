# Multi-Tenant Database Schema

## Overview
This document outlines the database schema for transforming the certification platform into a multi-tenant SaaS application.

## Collections

### 1. institutions
Stores information about each institution using the platform.

```typescript
{
  _id: ObjectId,
  institutionId: string,              // Unique identifier (e.g., "inst_abc123")
  name: string,                       // Institution name
  slug: string,                       // URL-friendly slug (e.g., "mit-college")
  email: string,                      // Primary contact email
  phone: string,                      // Contact phone
  address: {
    line1: string,
    line2?: string,
    city: string,
    state: string,
    postalCode: string,
    country: string
  },
  website?: string,
  
  // Subscription & Status
  subscriptionPlan: 'free' | 'basic' | 'premium' | 'enterprise',
  status: 'active' | 'suspended' | 'trial' | 'cancelled',
  certificateQuota: number,           // Monthly certificate limit
  certificatesUsed: number,           // Current month usage
  quotaResetDate: Date,
  
  // Branding Assets (stored as URLs to storage)
  branding: {
    primaryLogo?: string,             // Main institution logo URL
    secondaryLogo?: string,           // Optional second logo URL
    primaryColor: string,             // Hex color (e.g., "#17594A")
    accentColor: string,              // Hex color
    signature?: string,               // Authority signature image URL
    signatoryName?: string,           // Name of signatory
    signatoryTitle?: string,          // Title (e.g., "Principal", "Dean")
  },
  
  // Default Certificate Content
  defaultContent: {
    institutionDisplayName?: string,  // Override for certificates
    footer?: string,                  // Custom footer text
  },
  
  createdAt: Date,
  updatedAt: Date,
  createdBy: ObjectId,                // Super admin who created it
}
```

**Indexes:**
- `institutionId` (unique)
- `slug` (unique)
- `email` (unique)
- `status`

---

### 2. users (Modified)
Extended to support multi-tenant user roles.

```typescript
{
  _id: ObjectId,
  email: string,
  password: string,                   // Hashed
  
  // Role-based access
  role: 'super_admin' | 'institution_admin' | 'coordinator',
  
  // Institution Association
  institutionId?: string,             // null for super_admin, required for others
  
  // Profile
  firstName: string,
  lastName: string,
  phone?: string,
  
  // Status
  status: 'active' | 'inactive' | 'pending',
  
  // Metadata
  lastLogin?: Date,
  createdAt: Date,
  updatedAt: Date,
  createdBy?: ObjectId,
}
```

**Role Definitions:**
- **super_admin**: Full system access, manages all institutions
- **institution_admin**: Full access within their institution only
- **coordinator**: Limited access within their institution (can generate certificates)

**Indexes:**
- `email` (unique)
- `institutionId`
- `role`

---

### 3. certificate_themes
Predefined and custom certificate themes/templates.

```typescript
{
  _id: ObjectId,
  themeId: string,                    // Unique identifier
  name: string,                       // Theme name
  description?: string,
  
  // Ownership
  institutionId?: string,             // null = global/demo theme, specific = custom
  isPublic: boolean,                  // Can other institutions see/use it?
  isDefault: boolean,                 // Default for the institution
  
  // Visual Design
  layout: 'landscape' | 'portrait',
  
  // Color Palette
  colors: {
    primaryColor: string,             // Main color (hex)
    accentColor: string,              // Secondary color
    textColor: string,                // Main text color
    backgroundColor: string,          // Background color
    borderColor: string,              // Border color
  },
  
  // Typography
  fonts: {
    titleFont: 'TimesRoman' | 'Helvetica' | 'Courier',
    bodyFont: 'TimesRoman' | 'Helvetica' | 'Courier',
    titleSize: number,
    bodySize: number,
  },
  
  // Border & Decorations
  border: {
    style: 'solid' | 'double' | 'decorative' | 'none',
    width: number,
    color: string,
  },
  
  // Corner Accents
  cornerAccents: boolean,
  
  // Badge Style (for event name)
  badge: {
    style: 'rounded' | 'rectangular' | 'none',
    color: string,
  },
  
  // Certificate Type Support
  supportedTypes: Array<'APPRECIATION' | 'PARTICIPATION' | 'ACHIEVEMENT'>,
  
  // Category Customization (optional color overrides per category)
  categoryColors?: {
    TECHNICAL?: { primaryColor: string, accentColor: string },
    CULTURAL?: { primaryColor: string, accentColor: string },
    SPORTS?: { primaryColor: string, accentColor: string },
    MARKETING?: { primaryColor: string, accentColor: string },
  },
  
  // Preview
  previewUrl?: string,                // Screenshot/preview image
  
  createdAt: Date,
  updatedAt: Date,
}
```

**Indexes:**
- `themeId` (unique)
- `institutionId`
- `isPublic`

---

### 4. certificates (Modified)
Extended to include institution and theme references.

```typescript
{
  _id: ObjectId,
  
  // Institution Association
  institutionId: string,              // Which institution issued this
  
  // Certificate Details
  name: string,
  email: string,
  grade: string,
  eventName: string,
  certificateType: 'APPRECIATION' | 'PARTICIPATION' | 'ACHIEVEMENT',
  category: 'TECHNICAL' | 'CULTURAL' | 'SPORTS' | 'MARKETING',
  
  // Organizer specific (if applicable)
  isOrganizer: boolean,
  organizerRole?: string,
  
  // Certificate Identity
  credentialId: string,               // Unique credential ID
  certificateUrl: string,             // PDF URL in storage
  issueDate: string,
  
  // Theme Used
  themeId?: string,                   // Reference to certificate_themes
  
  // QR & Verification
  qrCodeData: string,                 // Verification URL
  verificationCount: number,          // How many times verified
  lastVerified?: Date,
  
  // Metadata
  createdAt: Date,
  createdBy: ObjectId,                // User who generated it
  batchId?: string,                   // If part of bulk upload
}
```

**Indexes:**
- `credentialId` (unique)
- `institutionId`
- `email`
- `eventName`
- `createdAt`

---

### 5. batches (New)
Track bulk certificate generation jobs.

```typescript
{
  _id: ObjectId,
  batchId: string,                    // Unique batch identifier
  institutionId: string,
  
  // Batch Info
  fileName: string,                   // Original uploaded file name
  eventName: string,
  certificateType: string,
  category: string,
  themeId?: string,
  
  // Status
  status: 'processing' | 'completed' | 'failed' | 'partial',
  totalRecords: number,
  successCount: number,
  failedCount: number,
  
  // Error Tracking
  errors?: Array<{
    row: number,
    name: string,
    email: string,
    error: string,
  }>,
  
  // Metadata
  createdAt: Date,
  completedAt?: Date,
  createdBy: ObjectId,
}
```

**Indexes:**
- `batchId` (unique)
- `institutionId`
- `status`

---

### 6. audit_logs (New)
Track important system activities for security and compliance.

```typescript
{
  _id: ObjectId,
  
  // Actor
  userId: ObjectId,
  userEmail: string,
  institutionId?: string,
  
  // Action
  action: string,                     // e.g., "certificate_generated", "user_created", "institution_created"
  resource: string,                   // e.g., "certificate", "user", "institution"
  resourceId?: string,                // ID of affected resource
  
  // Details
  details: object,                    // Additional context
  
  // Request Info
  ipAddress?: string,
  userAgent?: string,
  
  timestamp: Date,
}
```

**Indexes:**
- `userId`
- `institutionId`
- `action`
- `timestamp`

---

### 7. demo_templates (New)
Pre-built certificate templates for new institutions to use.

```typescript
{
  _id: ObjectId,
  templateId: string,
  name: string,
  description: string,
  category: 'professional' | 'academic' | 'modern' | 'classic',
  
  // Associated Theme
  themeId: string,                    // Reference to certificate_themes
  
  // Preview
  previewUrl: string,                 // Screenshot
  thumbnailUrl: string,               // Smaller preview
  
  // Sample Data for Preview
  sampleCertificate: {
    name: string,
    eventName: string,
    grade: string,
    institutionName: string,
  },
  
  // Usage Stats
  timesUsed: number,
  rating?: number,
  
  // Status
  isActive: boolean,
  featured: boolean,
  
  createdAt: Date,
  updatedAt: Date,
}
```

**Indexes:**
- `templateId` (unique)
- `category`
- `featured`

---

## Migration Strategy

### Phase 1: Add New Collections
1. Create `institutions`, `certificate_themes`, `batches`, `audit_logs`, `demo_templates`
2. Keep existing collections intact

### Phase 2: Migrate Existing Data
1. Create a default "SPPU" institution with existing branding
2. Create default super admin user
3. Migrate existing users to link with SPPU institution
4. Migrate existing certificates to link with SPPU institution
5. Create default theme based on current certificate design

### Phase 3: Update Application Logic
1. Add institutionId checks to all queries
2. Implement role-based access control
3. Update certificate generation to use themes
4. Add institution management APIs

---

## Data Isolation Rules

1. **Super Admin**: Can access all data across all institutions
2. **Institution Admin**: Can only access data where `institutionId` matches their institution
3. **Coordinator**: Same as Institution Admin but with limited write permissions

All database queries for non-super-admins must include:
```javascript
{ institutionId: user.institutionId }
```

---

## Default Theme IDs

- `theme_sppu_default`: Current SPPU design
- `theme_modern_blue`: Modern design with blue theme
- `theme_classic_gold`: Classic design with gold accents
- `theme_minimal_bw`: Minimalist black and white
- `theme_corporate_teal`: Professional teal design

