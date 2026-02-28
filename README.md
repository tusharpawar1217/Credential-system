# DOT Digital Certificate Platform

Automated certificate generation and verification system for Department of Technology, SPPU.

## Features

- Admin & Coordinator login with role-based access
- Bulk certificate generation via CSV upload
- Single certificate creation
- Automatic Google Drive storage
- Real-time email delivery
- QR code verification
- LinkedIn shareable certificates
- Public verification portal

## Tech Stack

- Next.js 14 (React + API Routes)
- MongoDB Atlas (Database)
- Supabase Storage (File storage)
- Nodemailer (Email)
- PDF-lib (Certificate generation)
- Vercel (Hosting)

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Variables

Copy `.env.example` to `.env` and configure:

```env
MONGODB_URI=your-mongodb-connection-string
JWT_SECRET=your-secret-key
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
NEXT_PUBLIC_APP_URL=https://your-domain.vercel.app
```

### 3. Supabase Setup

1. Go to [Supabase](https://supabase.com)
2. Create a new project
3. Create a storage bucket named `certificates`
4. Make the bucket public
5. Copy your project URL and API keys

### 4. Gmail Setup

1. Enable 2-Factor Authentication
2. Generate App Password
3. Use in EMAIL_PASSWORD

### 5. Create Admin User

```bash
npx ts-node scripts/create-admin.ts
```

### 6. Run Development Server

```bash
npm run dev
```

### 7. Deploy to Vercel

```bash
npm install -g vercel
vercel
```

## CSV Format

```csv
Name,Email,Grade
Tushar Pawar,tushar@example.com,Winner
John Doe,john@example.com,Participant
```

## Usage

1. Login at `/login`
2. Upload CSV or create single certificate
3. System generates PDF, uploads to Drive, sends email
4. Recipients receive email with certificate link
5. Anyone can verify at `/verify/[credential-id]`

## API Endpoints

- `POST /api/auth/login` - User authentication
- `POST /api/certificates/bulk` - Bulk certificate generation
- `POST /api/certificates/single` - Single certificate generation
- `GET /verify/[id]` - Public verification page

## Security

- JWT-based authentication
- HTTP-only cookies
- Password hashing with bcrypt
- Unique credential IDs
- Supabase Row Level Security
- Public certificate verification

## License

MIT
