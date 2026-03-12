# Certificate Management Scripts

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


## Normalize Grades

Normalizes all grade/achievement values in existing certificates to ensure consistent statistics.

This script converts variations like:
- "Runner-up" → "Runner Up"
- "runner up" → "Runner Up"
- "first" → "First Prize"
- "1st" → "First Prize"
- etc.

### Usage

```bash
node scripts/normalize-grades.js
```

The script will:
1. Connect to your MongoDB database
2. Find all certificates
3. Normalize grade values to standard format
4. Update records that need normalization
5. Display a summary of changes

### When to Use

Run this script when:
- You notice duplicate entries in statistics (e.g., "Runner-up" and "Runner Up" shown separately)
- After importing old data with inconsistent formatting
- After changing grade naming conventions

### Note

This is a one-time migration script. New certificates will automatically use normalized values.

## Fix Organizer Flags

Fixes organizer certificates that are missing the `isOrganizer` flag in the database.

This script identifies organizer certificates by:
- Event names starting with "Organizer -"
- Specific event names like "Hackathon", "Esports", "Tech Quiz", "Tech Debate"
- Organizer role names in the grade field

### Usage

```bash
node scripts/fix-organizer-flags.js
```

The script will:
1. Connect to your MongoDB database
2. Find certificates that should be organizer certificates
3. Add the `isOrganizer: true` flag
4. Update event names to include "Organizer -" prefix if missing
5. Display a summary of changes

### When to Use

Run this script when:
- Organizer certificates appear in participant statistics
- You notice missing organizer data in statistics
- After importing old organizer data without proper flags
- When organizer/participant separation is not working correctly

### Note

This is a one-time migration script to fix existing data. New organizer certificates will automatically have the correct flags.