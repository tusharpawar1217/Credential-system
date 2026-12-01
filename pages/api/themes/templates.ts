import type { NextApiResponse } from 'next';
import clientPromise from '@/lib/mongodb';
import { withAuth, AuthenticatedRequest } from '@/lib/api-middleware';

/**
 * GET /api/themes/templates
 * Get demo/template themes for new institutions
 */
async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { category, featured } = req.query;

    const client = await clientPromise;
    const db = client.db('dot-certificates');

    // Build query
    const query: any = { isActive: true };
    
    if (category) {
      query.category = category;
    }
    
    if (featured === 'true') {
      query.featured = true;
    }

    // Get demo templates
    const templates = await db.collection('demo_templates')
      .find(query)
      .sort({ featured: -1, timesUsed: -1 })
      .toArray();

    // Get associated themes
    const templatesWithThemes = await Promise.all(
      templates.map(async (template) => {
        const theme = await db.collection('certificate_themes')
          .findOne({ themeId: template.themeId });
        
        return {
          ...template,
          theme,
        };
      })
    );

    res.status(200).json({
      templates: templatesWithThemes,
    });
  } catch (error: any) {
    console.error('Get templates error:', error);
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
}

export default withAuth(handler);
