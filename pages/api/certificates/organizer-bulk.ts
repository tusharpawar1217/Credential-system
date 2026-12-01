import type { NextApiResponse } from 'next';
import formidable from 'formidable';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import fs from 'fs';
import clientPromise from '@/lib/mongodb';
import { generateOrganizerCertificatePDF } from '@/lib/certificate-organizer';
import { uploadToStorage } from '@/lib/storage';
import { sendCertificateEmail } from '@/lib/email';
import { generateCredentialId, getCertificateDate, normalizeGrade } from '@/lib/utils';
import { withAuth, AuthenticatedRequest, getUserInstitutionId } from '@/lib/api-middleware';

// Function to clean text from invisible Unicode characters
function cleanText(text: string): string {
  if (!text) return text;
  
  return text
    // Remove zero-width characters
    .replace(/[\u200B-\u200D\uFEFF]/g, '') // Zero-width space, joiner, non-joiner, BOM
    .replace(/\u2060/g, '') // Word joiner
    .replace(/\u00A0/g, ' ') // Non-breaking space to regular space
    // Remove other problematic Unicode characters
    .replace(/[\u0000-\u001F\u007F-\u009F]/g, '') // Control characters
    // Normalize whitespace
    .replace(/\s+/g, ' ')
    .trim();
}

export const config = {
  api: {
    bodyParser: false,
  },
};

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    console.log('📦 Bulk organizer upload started...');
    
    const institutionId = getUserInstitutionId(req);
    if (!institutionId) {
      return res.status(400).json({ error: 'No institution associated with user' });
    }

    const client = await clientPromise;
    const db = client.db('dot-certificates');

    // Get institution and check status
    const institution = await db.collection('institutions').findOne({ institutionId });
    if (!institution) {
      return res.status(404).json({ error: 'Institution not found' });
    }

    if (institution.status !== 'active') {
      return res.status(403).json({ error: 'Institution is not active' });
    }
    
    const form = formidable({});
    const [fields, files] = await form.parse(req);

    const category = fields.category?.[0];
    const file = files.file?.[0];

    if (!category || !file) {
      console.error('❌ Missing required fields');
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const fileName = file.originalFilename || '';
    const fileExtension = fileName.split('.').pop()?.toLowerCase();

    console.log(`📄 Processing file: ${fileName}`);
    console.log(`🏷️  Category: ${category}`);
    console.log(`🏢 Institution: ${institutionId}`);

    let data: any[] = [];

    // Handle Excel files (.xlsx, .xls)
    if (fileExtension === 'xlsx' || fileExtension === 'xls') {
      console.log('📊 Detected Excel file, parsing...');
      const workbook = XLSX.readFile(file.filepath);
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      data = XLSX.utils.sheet_to_json(worksheet);
      console.log(`📊 Parsed ${data.length} rows from Excel`);
    }
    // Handle CSV files
    else if (fileExtension === 'csv') {
      console.log('📄 Detected CSV file, parsing...');
      const csvContent = fs.readFileSync(file.filepath, 'utf-8');
      const parsed = Papa.parse(csvContent, { header: true, skipEmptyLines: true });
      data = parsed.data;
      console.log(`📄 Parsed ${data.length} rows from CSV`);
    }
    else {
      console.error('❌ Unsupported file format');
      return res.status(400).json({ error: 'Unsupported file format. Please upload CSV or Excel (.xlsx, .xls) file' });
    }

    // Check quota before processing
    const requiredQuota = data.length;
    const availableQuota = institution.maxCertificates - institution.certificatesIssued;
    
    if (requiredQuota > availableQuota) {
      return res.status(403).json({ 
        error: 'Insufficient certificate quota',
        required: requiredQuota,
        available: availableQuota,
        issued: institution.certificatesIssued,
        max: institution.maxCertificates
      });
    }

    const certificates = [];
    let processedCount = 0;

    for (const row of data as any[]) {
      const { Name, Email, Role, 'Role/Position': RolePosition, EventName, 'Event Name': EventNameAlt } = row;
      
      // Support both "Role" and "Role/Position" column names
      const role = Role || RolePosition;
      // Support both "EventName" and "Event Name" column names
      const eventName = EventName || EventNameAlt;
      
      if (!Name || !Email || !role) {
        console.log(`⚠️  Skipping invalid row: ${JSON.stringify(row)}`);
        continue;
      }

      // Clean all text fields to remove invisible Unicode characters
      const cleanName = cleanText(Name);
      const cleanEmail = cleanText(Email);
      const cleanRole = cleanText(role);
      const cleanEventName = eventName ? cleanText(eventName) : undefined;

      processedCount++;
      console.log(`\n🔄 Processing ${processedCount}/${data.length}: ${cleanName} - ${cleanRole}${cleanEventName ? ` (${cleanEventName})` : ''}`);

      const eventDisplayName = cleanEventName || `Organizer - ${cleanRole}`;

      // Check for existing organizer certificate (within institution)
      const existingCert = await db.collection('certificates').findOne({
        institutionId,
        name: cleanName,
        eventName: eventDisplayName,
        grade: cleanRole,
        category,
        isOrganizer: true
      });

      if (existingCert) {
        console.log(`⚠️  Skipping duplicate: ${cleanName} already has an organizer certificate as ${cleanRole}`);
        continue;
      }

      const credentialId = generateCredentialId();
      const issueDate = getCertificateDate();

      console.log(`📝 Generating organizer PDF for ${cleanName}...`);
      const pdfBuffer = await generateOrganizerCertificatePDF(
        cleanName,
        cleanRole,
        credentialId,
        issueDate,
        category as 'TECHNICAL' | 'CULTURAL' | 'SPORTS' | 'MARKETING',
        cleanEventName
      );

      console.log(`☁️  Uploading to storage...`);
      const storageUrl = await uploadToStorage(
        pdfBuffer,
        `${credentialId}_${cleanName.replace(/\s+/g, '_')}.pdf`
      );

      console.log(`📧 Sending email to ${cleanEmail}...`);
      await sendCertificateEmail(cleanEmail, cleanName, eventDisplayName, storageUrl, credentialId);

      certificates.push({
        institutionId,
        name: cleanName,
        email: cleanEmail,
        grade: cleanRole,
        eventName: eventDisplayName,
        certificateType: 'APPRECIATION',
        category,
        isOrganizer: true,
        credentialId,
        certificateUrl: storageUrl,
        issueDate,
        createdAt: new Date(),
      });

      console.log(`✅ Completed ${cleanName}`);
    }

    if (certificates.length > 0) {
      console.log(`\n💾 Saving ${certificates.length} organizer certificates to database...`);
      await db.collection('certificates').insertMany(certificates);
      
      // Increment institution certificate count
      await db.collection('institutions').updateOne(
        { institutionId },
        { $inc: { certificatesIssued: certificates.length } }
      );

      // Create batch audit log
      await db.collection('audit_logs').insertOne({
        userId: req.user.userId,
        userEmail: req.user.email,
        institutionId,
        action: 'bulk_organizer_certificates_created',
        resource: 'certificate',
        resourceId: `batch_${Date.now()}`,
        details: { 
          count: certificates.length,
          category,
          fileName
        },
        timestamp: new Date(),
      });

      console.log(`✅ All organizer certificates saved!`);
    }

    console.log(`\n🎉 Bulk organizer upload complete! Processed ${certificates.length} certificates`);
    res.status(200).json({ success: true, count: certificates.length });
  } catch (error: any) {
    console.error('❌ Bulk organizer upload error:', error);
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
}

export default withAuth(handler);