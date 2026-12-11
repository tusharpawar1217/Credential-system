import type { NextApiRequest, NextApiResponse } from 'next';
import clientPromise from '@/lib/mongodb';
import { generateThemedCertificatePDF } from '@/lib/certificate-themed';
import { generateCertificatePDF } from '@/lib/certificate';
import { uploadToStorage } from '@/lib/storage';
import { sendCertificateEmail } from '@/lib/email';
import { generateCredentialId, getCertificateDate, normalizeGrade } from '@/lib/utils';
import { withAuth, AuthenticatedRequest, resolveInstitutionForIssuance, getQuotaRemaining } from '@/lib/api-middleware';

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
    const { name, email, grade, eventName, certificateType, category, themeId } = req.body;

    if (!name || !email || !grade || !eventName || !certificateType || !category) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const client = await clientPromise;
    const db = client.db('dot-certificates');

    // Resolve user's institution (allows legacy admin fallback)
    const resolved = await resolveInstitutionForIssuance(db, req);
    if (!resolved.ok) {
      return res.status(resolved.status).json({ error: resolved.error });
    }
    const { institutionId, institution } = resolved;

    // Clean all text fields
    const cleanName = cleanText(name);
    const cleanEmail = cleanText(email);
    const cleanGrade = normalizeGrade(cleanText(grade));
    const cleanEventName = cleanText(eventName);

    const credentialId = generateCredentialId();
    const issueDate = getCertificateDate();

    // Check certificate quota if institution exists
    const remaining = getQuotaRemaining(institution);
    if (remaining !== null && remaining <= 0) {
      return res.status(429).json({
        error: 'Certificate quota exceeded. Please contact your administrator.',
      });
    }

    // Get theme (use specified theme, default theme, or first available)
    let theme;

    if (themeId) {
      theme = await db.collection('certificate_themes').findOne({ themeId });

      if (theme && institutionId && theme.institutionId !== institutionId && !theme.isPublic) {
        return res.status(403).json({ error: 'You do not have access to this theme' });
      }
    }

    if (!theme && institutionId) {
      theme = await db.collection('certificate_themes').findOne({
        institutionId,
        isDefault: true,
      });
    }

    if (!theme && institutionId) {
      theme = await db.collection('certificate_themes').findOne({ institutionId });
    }

    // Generate certificate PDF
    let pdfBuffer: Buffer;

    if (theme && institution) {
      // Use new themed generation
      pdfBuffer = await generateThemedCertificatePDF(
        {
          name: cleanName,
          eventName: cleanEventName,
          grade: cleanGrade,
          credentialId,
          issueDate,
          certificateType,
          category,
        },
        theme as any,
        {
          primaryLogo: institution.branding?.primaryLogo,
          secondaryLogo: institution.branding?.secondaryLogo,
          signature: institution.branding?.signature,
          signatoryName: institution.branding?.signatoryName,
          signatoryTitle: institution.branding?.signatoryTitle,
          institutionDisplayName: institution.defaultContent?.institutionDisplayName,
        }
      );
    } else {
      // Fallback to old generation (for backward compatibility)
      pdfBuffer = await generateCertificatePDF(
        cleanName,
        cleanEventName,
        cleanGrade,
        credentialId,
        issueDate,
        certificateType,
        category
      );
    }

    // Upload to storage
    const storageUrl = await uploadToStorage(
      pdfBuffer,
      `${credentialId}_${cleanName.replace(/\s+/g, '_')}.pdf`
    );

    // Send email
    await sendCertificateEmail(cleanEmail, cleanName, cleanEventName, storageUrl, credentialId);

    // Check for existing certificate
    const duplicateQuery: Record<string, any> = {
      name: cleanName,
      eventName: cleanEventName,
      grade: cleanGrade,
      certificateType,
      category,
    };
    if (institutionId) {
      duplicateQuery.institutionId = institutionId;
    }
    const existingCert = await db.collection('certificates').findOne(duplicateQuery);

    if (existingCert) {
      return res.status(409).json({ 
        error: 'Duplicate certificate detected',
        message: `A certificate already exists for ${cleanName} in ${cleanEventName} with grade ${cleanGrade}`,
        existingCredentialId: existingCert.credentialId
      });
    }

    // Save certificate to database
    await db.collection('certificates').insertOne({
      name: cleanName,
      email: cleanEmail,
      grade: cleanGrade,
      eventName: cleanEventName,
      certificateType,
      category,
      credentialId,
      certificateUrl: storageUrl,
      issueDate,
      ...(institutionId ? { institutionId } : {}),
      themeId: theme?.themeId || null,
      createdAt: new Date(),
      createdBy: req.user.userId,
    });

    // Increment institution's certificate count if institution exists
    if (institutionId) {
      await db.collection('institutions').updateOne(
        { institutionId },
        { 
          $inc: { certificatesUsed: 1, certificatesIssued: 1 },
          $set: { updatedAt: new Date() }
        }
      );
    }

    // Create audit log
    await db.collection('audit_logs').insertOne({
      userId: req.user.userId,
      userEmail: req.user.email,
      institutionId,
      action: 'certificate_generated',
      resource: 'certificate',
      resourceId: credentialId,
      details: { name: cleanName, eventName: cleanEventName, themeId: theme?.themeId },
      timestamp: new Date(),
    });

    res.status(200).json({ success: true, credentialId });
  } catch (error: any) {
    console.error('Single certificate error:', error);
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
}

export default withAuth(handler);
