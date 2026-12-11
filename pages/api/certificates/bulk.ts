import type { NextApiResponse } from 'next';
import formidable from 'formidable';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import fs from 'fs';
import clientPromise from '@/lib/mongodb';
import { generateThemedCertificatePDF } from '@/lib/certificate-themed';
import { generateCertificatePDF } from '@/lib/certificate';
import { uploadToStorage } from '@/lib/storage';
import { sendCertificateEmail } from '@/lib/email';
import { generateCredentialId, getCertificateDate, normalizeGrade, generateBatchId } from '@/lib/utils';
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
    console.log('📦 Bulk upload started...');

    const client = await clientPromise;
    const db = client.db('dot-certificates');

    const resolved = await resolveInstitutionForIssuance(db, req);
    if (!resolved.ok) {
      return res.status(resolved.status).json({ error: resolved.error });
    }
    const { institutionId, institution } = resolved;

    const form = formidable({});
    const [fields, files] = await form.parse(req);

    const eventName = fields.eventName?.[0];
    const certificateType = fields.certificateType?.[0];
    const category = fields.category?.[0];
    const themeId = fields.themeId?.[0]; // Optional theme override
    const file = files.file?.[0];

    if (!eventName || !certificateType || !category || !file) {
      console.error('❌ Missing required fields');
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const fileName = file.originalFilename || '';
    const fileExtension = fileName.split('.').pop()?.toLowerCase();

    console.log(`📄 Processing file: ${fileName}`);
    console.log(`🏢 Institution: ${institution?.name || 'Legacy SPPU DOT'}`);
    console.log(`🎯 Event: ${eventName}`);

    let data: any[] = [];

    // Parse file (Excel or CSV)
    if (fileExtension === 'xlsx' || fileExtension === 'xls') {
      console.log('📊 Detected Excel file, parsing...');
      const workbook = XLSX.readFile(file.filepath);
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      data = XLSX.utils.sheet_to_json(worksheet);
      console.log(`📊 Parsed ${data.length} rows from Excel`);
    } else if (fileExtension === 'csv') {
      console.log('📄 Detected CSV file, parsing...');
      const csvContent = fs.readFileSync(file.filepath, 'utf-8');
      const parsed = Papa.parse(csvContent, { header: true, skipEmptyLines: true });
      data = parsed.data;
      console.log(`📄 Parsed ${data.length} rows from CSV`);
    } else {
      console.error('❌ Unsupported file format');
      return res.status(400).json({ 
        error: 'Unsupported file format. Please upload CSV or Excel (.xlsx, .xls) file' 
      });
    }

    // Check quota if institution exists
    const remaining = getQuotaRemaining(institution);
    if (remaining !== null && data.length > remaining) {
      return res.status(429).json({
        error: `Certificate quota exceeded. Needed: ${data.length}, Available: ${remaining}`,
      });
    }

    // Get theme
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

    // Create batch record
    const batchId = generateBatchId();
    
    await db.collection('batches').insertOne({
      batchId,
      institutionId,
      fileName,
      eventName,
      certificateType,
      category,
      themeId: theme?.themeId,
      status: 'processing',
      totalRecords: data.length,
      successCount: 0,
      failedCount: 0,
      errors: [],
      createdAt: new Date(),
      createdBy: req.user.userId,
    });

    const certificates = [];
    const errors = [];
    let processedCount = 0;
    let successCount = 0;

    for (const row of data as any[]) {
      const { Name, Email, Grade, 'Grade/Role': GradeRole } = row;
      const grade = Grade || GradeRole;
      
      if (!Name || !Email || !grade) {
        console.log(`⚠️  Skipping invalid row: ${JSON.stringify(row)}`);
        errors.push({
          row: processedCount + 1,
          name: Name || 'N/A',
          email: Email || 'N/A',
          error: 'Missing required fields',
        });
        processedCount++;
        continue;
      }

      const cleanName = cleanText(Name);
      const cleanEmail = cleanText(Email);
      const cleanGrade = normalizeGrade(cleanText(grade));
      const cleanEventName = cleanText(eventName);

      processedCount++;
      console.log(`\n🔄 Processing ${processedCount}/${data.length}: ${cleanName}`);

      try {
        // Check for duplicate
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
          console.log(`⚠️  Skipping duplicate: ${cleanName}`);
          errors.push({
            row: processedCount,
            name: cleanName,
            email: cleanEmail,
            error: 'Duplicate certificate',
          });
          continue;
        }

        const credentialId = generateCredentialId();
        const issueDate = getCertificateDate();

        console.log(`📝 Generating PDF for ${cleanName}...`);
        
        let pdfBuffer: Buffer;
        
        if (theme && institution) {
          pdfBuffer = await generateThemedCertificatePDF(
            {
              name: cleanName,
              eventName: cleanEventName,
              grade: cleanGrade,
              credentialId,
              issueDate,
              certificateType: certificateType as any,
              category: category as any,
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
          pdfBuffer = await generateCertificatePDF(
            cleanName,
            cleanEventName,
            cleanGrade,
            credentialId,
            issueDate,
            certificateType as any,
            category as any
          );
        }

        console.log(`☁️  Uploading to storage...`);
        const storageUrl = await uploadToStorage(
          pdfBuffer,
          `${credentialId}_${cleanName.replace(/\s+/g, '_')}.pdf`
        );

        console.log(`📧 Sending email to ${cleanEmail}...`);
        await sendCertificateEmail(cleanEmail, cleanName, cleanEventName, storageUrl, credentialId);

        certificates.push({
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
          batchId,
          createdAt: new Date(),
          createdBy: req.user.userId,
        });

        successCount++;
        console.log(`✅ Completed ${cleanName}`);
      } catch (error: any) {
        console.error(`❌ Error processing ${cleanName}:`, error);
        errors.push({
          row: processedCount,
          name: cleanName,
          email: cleanEmail,
          error: error.message,
        });
      }
    }

    // Save certificates
    if (certificates.length > 0) {
      console.log(`\n💾 Saving ${certificates.length} certificates to database...`);
      await db.collection('certificates').insertMany(certificates);
      console.log(`✅ All certificates saved!`);
      
      // Update institution certificate count
      if (institutionId) {
        await db.collection('institutions').updateOne(
          { institutionId },
          { 
            $inc: { certificatesUsed: certificates.length, certificatesIssued: certificates.length },
            $set: { updatedAt: new Date() }
          }
        );
      }
    }

    // Update batch status
    await db.collection('batches').updateOne(
      { batchId },
      {
        $set: {
          status: errors.length > 0 ? 'partial' : 'completed',
          successCount: successCount,
          failedCount: errors.length,
          errors: errors,
          completedAt: new Date(),
        }
      }
    );

    // Create audit log
    await db.collection('audit_logs').insertOne({
      userId: req.user.userId,
      userEmail: req.user.email,
      institutionId,
      action: 'bulk_certificates_generated',
      resource: 'batch',
      resourceId: batchId,
      details: { 
        fileName,
        totalRecords: data.length,
        successCount,
        failedCount: errors.length,
      },
      timestamp: new Date(),
    });

    console.log(`\n🎉 Bulk upload complete! Success: ${successCount}, Failed: ${errors.length}`);
    res.status(200).json({ 
      success: true, 
      count: certificates.length,
      batchId,
      errors: errors.length > 0 ? errors : undefined,
    });
  } catch (error: any) {
    console.error('❌ Bulk upload error:', error);
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
}

export default withAuth(handler);
