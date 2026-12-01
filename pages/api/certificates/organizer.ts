import type { NextApiResponse } from 'next';
import clientPromise from '@/lib/mongodb';
import { generateOrganizerCertificatePDF } from '@/lib/certificate-organizer';
import { uploadToStorage } from '@/lib/storage';
import { sendCertificateEmail } from '@/lib/email';
import { generateCredentialId, getCertificateDate } from '@/lib/utils';
import { withAuth, AuthenticatedRequest, getUserInstitutionId } from '@/lib/api-middleware';

// Function to clean text from invisible Unicode characters
function cleanText(text: string): string {
  if (!text) return text;
  
  return text
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/\u2060/g, '')
    .replace(/\u00A0/g, ' ')
    .replace(/[\u0000-\u001F\u007F-\u009F]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { name, email, role, category, eventName } = req.body;

    if (!name || !email || !role || !category) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const institutionId = getUserInstitutionId(req);
    if (!institutionId) {
      return res.status(400).json({ error: 'No institution associated with user' });
    }

    const client = await clientPromise;
    const db = client.db('dot-certificates');

    // Get institution and check quota
    const institution = await db.collection('institutions').findOne({ institutionId });
    if (!institution) {
      return res.status(404).json({ error: 'Institution not found' });
    }

    if (institution.status !== 'active') {
      return res.status(403).json({ error: 'Institution is not active' });
    }

    // Check quota
    if (institution.certificatesIssued >= institution.maxCertificates) {
      return res.status(403).json({ 
        error: 'Certificate quota exceeded',
        issued: institution.certificatesIssued,
        max: institution.maxCertificates
      });
    }

    // Clean all text fields to remove invisible Unicode characters
    const cleanName = cleanText(name);
    const cleanEmail = cleanText(email);
    const cleanRole = cleanText(role);
    const cleanEventName = eventName ? cleanText(eventName) : undefined;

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
      return res.status(409).json({ 
        error: 'Duplicate certificate detected',
        message: `An organizer certificate already exists for ${cleanName} as ${cleanRole}`,
        existingCredentialId: existingCert.credentialId
      });
    }

    const credentialId = generateCredentialId();
    const issueDate = getCertificateDate();

    const pdfBuffer = await generateOrganizerCertificatePDF(
      cleanName,
      cleanRole,
      credentialId,
      issueDate,
      category,
      cleanEventName
    );

    const storageUrl = await uploadToStorage(
      pdfBuffer,
      `${credentialId}_${cleanName.replace(/\s+/g, '_')}.pdf`
    );

    await sendCertificateEmail(cleanEmail, cleanName, eventDisplayName, storageUrl, credentialId);

    // Insert certificate with institutionId
    await db.collection('certificates').insertOne({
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

    // Increment institution certificate count
    await db.collection('institutions').updateOne(
      { institutionId },
      { $inc: { certificatesIssued: 1 } }
    );

    // Create audit log
    await db.collection('audit_logs').insertOne({
      userId: req.user.userId,
      userEmail: req.user.email,
      institutionId,
      action: 'organizer_certificate_created',
      resource: 'certificate',
      resourceId: credentialId,
      details: { name: cleanName, role: cleanRole, category },
      timestamp: new Date(),
    });

    res.status(200).json({ success: true, credentialId });
  } catch (error: any) {
    console.error('Organizer certificate error:', error);
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
}

export default withAuth(handler);
