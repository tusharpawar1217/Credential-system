# Certificate Management Scripts

## Delete All Certificates

This script permanently deletes all certificates from the MongoDB database.

### Usage

1. **Check how many certificates exist:**
   ```bash
   node scripts/delete-all-certificates.js
   ```

2. **Delete all certificates (requires confirmation):**
   ```bash
   node scripts/delete-all-certificates.js --confirm
   ```

### ⚠️ Warning

- This action is **PERMANENT** and **CANNOT BE UNDONE**
- All certificate records will be deleted from the database
- The PDF files in Supabase storage will remain (you may want to delete them separately)
- Use this only when you want to start fresh with real certificate generation

### What Gets Deleted

- All certificate records from MongoDB database
- This includes:
  - Participant certificates
  - Organizer certificates
  - All metadata (names, emails, credential IDs, etc.)

### What Doesn't Get Deleted

- PDF files stored in Supabase (you need to delete them manually from Supabase dashboard if needed)
- Admin user accounts
- Application configuration

## Create Admin User

Creates a new admin user for the certificate platform.

### Usage

```bash
node scripts/create-admin.js
```

Follow the prompts to enter:
- Email address
- Password

The script will create an admin user with hashed password in the database.
