import type { NextApiResponse } from 'next';
import clientPromise from '@/lib/mongodb';
import { withAuth, AuthenticatedRequest } from '@/lib/api-middleware';
import { canManageInstitution } from '@/lib/auth';
import { uploadToStorage } from '@/lib/storage';
import formidable from 'formidable';
import fs from 'fs';

export const config = {
  api: {
    bodyParser: false,
  },
};

/**
 * POST /api/institutions/upload-branding
 * Upload branding assets (logo, signature) for an institution
 */
async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Parse form data
    const form = formidable({
      maxFileSize: 5 * 1024 * 1024, // 5MB
      keepExtensions: true,
    });

    const [fields, files] = await new Promise<[formidable.Fields, formidable.Files]>(
      (resolve, reject) => {
        form.parse(req, (err, fields, files) => {
          if (err) reject(err);
          else resolve([fields, files]);
        });
      }
    );

    const institutionId = Array.isArray(fields.institutionId) 
      ? fields.institutionId[0] 
      : fields.institutionId;

    const assetType = Array.isArray(fields.assetType) 
      ? fields.assetType[0] 
      : fields.assetType; // 'primaryLogo', 'secondaryLogo', 'signature'

    if (!institutionId || !assetType) {
      return res.status(400).json({ 
        error: 'Institution ID and asset type are required' 
      });
    }

    // Check permission
    if (!canManageInstitution(req.user, institutionId)) {
      return res.status(403).json({ 
        error: 'Forbidden: Cannot manage this institution' 
      });
    }

    // Get uploaded file
    const file = Array.isArray(files.file) ? files.file[0] : files.file;
    
    if (!file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    // Validate file type
    const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg'];
    if (!allowedTypes.includes(file.mimetype || '')) {
      return res.status(400).json({ 
        error: 'Invalid file type. Only PNG and JPEG are allowed' 
      });
    }

    // Read file buffer
    const fileBuffer = fs.readFileSync(file.filepath);

    // Upload to storage
    const fileName = `institutions/${institutionId}/${assetType}_${Date.now()}.${
      file.mimetype === 'image/png' ? 'png' : 'jpg'
    }`;
    
    const storageUrl = await uploadToStorage(fileBuffer, fileName);

    // Update institution with new asset URL
    const client = await clientPromise;
    const db = client.db('dot-certificates');

    const updateField = `branding.${assetType}`;
    
    await db.collection('institutions').updateOne(
      { institutionId },
      { 
        $set: { 
          [updateField]: storageUrl,
          updatedAt: new Date(),
        } 
      }
    );

    // Clean up temp file
    fs.unlinkSync(file.filepath);

    // Create audit log
    await db.collection('audit_logs').insertOne({
      userId: req.user.userId,
      userEmail: req.user.email,
      institutionId,
      action: 'branding_uploaded',
      resource: 'institution',
      resourceId: institutionId,
      details: { assetType, fileName },
      timestamp: new Date(),
    });

    res.status(200).json({ 
      success: true, 
      url: storageUrl,
      message: 'Branding asset uploaded successfully' 
    });
  } catch (error: any) {
    console.error('Upload branding error:', error);
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
}

export default withAuth(handler);
