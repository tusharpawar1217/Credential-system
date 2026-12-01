import { NextApiRequest, NextApiResponse } from 'next';
import { checkDatabaseHealth } from '@/lib/error-handler';

/**
 * Health check endpoint
 * Returns system status and database connectivity
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const dbHealth = await checkDatabaseHealth();
    
    const response = {
      status: dbHealth.healthy ? 'operational' : 'maintenance',
      timestamp: new Date().toISOString(),
      database: {
        connected: dbHealth.healthy,
        message: dbHealth.message,
      },
      version: process.env.npm_package_version || '1.0.0',
    };

    // Return 503 if database is down
    const statusCode = dbHealth.healthy ? 200 : 503;
    
    return res.status(statusCode).json(response);
  } catch (error: any) {
    console.error('Health check failed:', error);
    return res.status(503).json({
      status: 'maintenance',
      timestamp: new Date().toISOString(),
      database: {
        connected: false,
        message: 'System under maintenance',
      },
      error: error.message,
    });
  }
}
