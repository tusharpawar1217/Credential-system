# Institution Management API Documentation

## Overview
This document describes the API endpoints for managing institutions, users, and multi-tenant functionality in the certification platform.

## Authentication
All endpoints require a valid JWT token in the cookie named `token`. The token contains:
- `userId`: User's unique identifier
- `email`: User's email address
- `role`: User role (super_admin | institution_admin | coordinator)
- `institutionId`: Associated institution ID (null for super_admin)

## Authorization Levels

### Super Admin
- Full access to all institutions and data
- Can create, update, and delete institutions
- Can manage users across all institutions

### Institution Admin
- Full access within their own institution
- Can manage users within their institution
- Can update institution settings and branding
- Cannot access other institutions' data

### Coordinator
- Limited access within their institution
- Can generate certificates
- Cannot manage users or institution settings

---

## Institution Endpoints

### 1. Create Institution
**POST** `/api/institutions/create`

**Access:** Super Admin only

**Request Body:**
```json
{
  "name": "Massachusetts Institute of Technology",
  "email": "admin@mit.edu",
  "phone": "+1-617-253-1000",
  "address": {
    "line1": "77 Massachusetts Avenue",
    "line2": "",
    "city": "Cambridge",
    "state": "Massachusetts",
    "postalCode": "02139",
    "country": "USA"
  },
  "website": "https://www.mit.edu",
  "subscriptionPlan": "premium",
  "certificateQuota": 1000,
  "primaryColor": "#A31F34",
  "accentColor": "#8A8B8C"
}
```

**Response:**
```json
{
  "success": true,
  "institutionId": "inst_xyz123",
  "slug": "massachusetts-institute-of-technology",
  "message": "Institution created successfully"
}
```

---

### 2. List Institutions
**GET** `/api/institutions/list`

**Access:** All authenticated users
- Super Admin: Returns all institutions
- Others: Returns only their institution

**Query Parameters:**
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10)
- `status`: Filter by status (active, suspended, trial, cancelled)
- `search`: Search by name, email, or ID

**Response:**
```json
{
  "institutions": [
    {
      "_id": "...",
      "institutionId": "inst_xyz123",
      "name": "MIT",
      "slug": "mit",
      "email": "admin@mit.edu",
      "status": "active",
      "subscriptionPlan": "premium",
      "certificateQuota": 1000,
      "certificatesUsed": 245,
      "stats": {
        "totalCertificates": 245,
        "totalUsers": 12
      }
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 50,
    "pages": 5
  }
}
```

---

### 3. Get Institution Details
**GET** `/api/institutions/[id]`

**Access:** Users with access to the institution

**Response:**
```json
{
  "institution": {
    "_id": "...",
    "institutionId": "inst_xyz123",
    "name": "MIT",
    "branding": {
      "primaryLogo": "https://...",
      "signature": "https://...",
      "primaryColor": "#A31F34",
      "accentColor": "#8A8B8C"
    }
  },
  "stats": {
    "totalCertificates": 245,
    "totalUsers": 12,
    "totalThemes": 3,
    "certificatesUsed": 245,
    "certificateQuota": 1000,
    "quotaPercentage": 25
  },
  "recentCertificates": [...],
  "monthlyCertificates": [...]
}
```

---

### 4. Update Institution
**PUT** `/api/institutions/update`

**Access:** Institution Admin or Super Admin

**Request Body:**
```json
{
  "institutionId": "inst_xyz123",
  "name": "Updated Name",
  "phone": "+1-123-456-7890",
  "branding": {
    "primaryColor": "#FF0000",
    "signatoryName": "Dr. John Doe",
    "signatoryTitle": "Dean"
  },
  "defaultContent": {
    "institutionDisplayName": "MIT - Cambridge",
    "footer": "Custom footer text"
  }
}
```

**Response:**
```json
{
  "success": true,
  "message": "Institution updated successfully"
}
```

---

### 5. Delete Institution
**DELETE** `/api/institutions/delete`

**Access:** Super Admin only

**Request Body:**
```json
{
  "institutionId": "inst_xyz123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Institution deleted successfully"
}
```

**Note:** This is a soft delete. Status is set to 'cancelled' and all users are deactivated.

---

### 6. Upload Branding Assets
**POST** `/api/institutions/upload-branding`

**Access:** Institution Admin or Super Admin

**Content-Type:** `multipart/form-data`

**Form Fields:**
- `institutionId`: Institution ID
- `assetType`: Asset type (primaryLogo | secondaryLogo | signature)
- `file`: Image file (PNG or JPEG, max 5MB)

**Response:**
```json
{
  "success": true,
  "url": "https://storage.../logo.png",
  "message": "Branding asset uploaded successfully"
}
```

---

## User Management Endpoints

### 7. Create Institution User
**POST** `/api/institutions/users/create`

**Access:** Institution Admin or Super Admin

**Request Body:**
```json
{
  "institutionId": "inst_xyz123",
  "email": "john.doe@mit.edu",
  "password": "SecurePassword123!",
  "firstName": "John",
  "lastName": "Doe",
  "phone": "+1-123-456-7890",
  "role": "coordinator"
}
```

**Response:**
```json
{
  "success": true,
  "userId": "64f5a8b2c3d4e5f6g7h8i9j0",
  "message": "User created successfully"
}
```

---

### 8. List Institution Users
**GET** `/api/institutions/users/list`

**Access:** All authenticated users (scoped to their institution)

**Query Parameters:**
- `institutionId`: Institution ID (super admin only)
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 20)
- `status`: Filter by status
- `role`: Filter by role

**Response:**
```json
{
  "users": [
    {
      "_id": "...",
      "email": "john.doe@mit.edu",
      "role": "coordinator",
      "institutionId": "inst_xyz123",
      "firstName": "John",
      "lastName": "Doe",
      "status": "active",
      "createdAt": "2024-01-15T10:30:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 12,
    "pages": 1
  }
}
```

---

## Middleware & Helper Functions

### Authentication Middleware
```typescript
withAuth(handler)         // Requires valid JWT token
withSuperAdmin(handler)   // Requires super admin role
withInstitutionAccess(handler) // Checks institution access
```

### Authorization Helpers
```typescript
isSuperAdmin(user)                              // Check if user is super admin
isInstitutionAdmin(user)                        // Check if user is institution admin
canManageInstitution(user, institutionId)       // Check manage permission
canAccessInstitutionData(user, institutionId)   // Check read permission
getUserInstitutionId(req)                       // Get user's institution ID
```

---

## Error Responses

All endpoints return consistent error responses:

```json
{
  "error": "Error message describing what went wrong"
}
```

**Common HTTP Status Codes:**
- `200`: Success
- `201`: Created
- `400`: Bad Request (validation error)
- `401`: Unauthorized (no token or invalid token)
- `403`: Forbidden (insufficient permissions)
- `404`: Not Found
- `409`: Conflict (duplicate resource)
- `500`: Internal Server Error

---

## Security Features

1. **JWT Authentication**: All endpoints require valid JWT tokens
2. **Role-Based Access Control**: Three-tier permission system
3. **Data Isolation**: Automatic filtering by institutionId for non-super-admins
4. **Audit Logging**: All critical actions are logged
5. **Soft Deletes**: Important data is never permanently deleted
6. **Password Hashing**: Bcrypt with salt rounds
7. **File Upload Validation**: Type and size limits on uploads

---

## Next Steps

1. **Certificate Theme APIs**: Create, list, update themes
2. **Certificate Generation**: Update to use institution themes
3. **Data Migration**: Migrate existing data to multi-tenant structure
4. **UI Components**: Build institution admin dashboard
5. **Testing**: Comprehensive testing of all endpoints

