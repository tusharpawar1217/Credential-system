import { NextApiRequest, NextApiResponse } from 'next';

export interface ApiError extends Error {
  statusCode?: number;
}

/**
 * Global error handler for API routes
 * Catches database and system errors and returns maintenance message
 */
export function handleApiError(error: any, res: NextApiResponse) {
  console.error('API Error:', error);

  // Check if it's a database connection error
  const isDatabaseError = 
    error.message?.toLowerCase().includes('database') ||
    error.message?.toLowerCase().includes('mongodb') ||
    error.message?.toLowerCase().includes('connection') ||
    error.message?.toLowerCase().includes('econnrefused') ||
    error.message?.toLowerCase().includes('timeout') ||
    error.name === 'MongoServerError' ||
    error.name === 'MongoNetworkError';

  if (isDatabaseError) {
    return res.status(503).json({
      error: 'Service Unavailable',
      message: 'The system is currently under maintenance. Please try again later.',
      maintenance: true,
    });
  }

  // Handle other errors
  const statusCode = (error as ApiError).statusCode || 500;
  const message = error.message || 'An unexpected error occurred';

  return res.status(statusCode).json({
    error: statusCode >= 500 ? 'Internal Server Error' : 'Error',
    message: statusCode >= 500 
      ? 'The system is experiencing technical difficulties. Please try again later.'
      : message,
  });
}

/**
 * Wrapper for API routes to automatically handle errors
 */
export function withErrorHandler(
  handler: (req: NextApiRequest, res: NextApiResponse) => Promise<void>
) {
  return async (req: NextApiRequest, res: NextApiResponse) => {
    try {
      await handler(req, res);
    } catch (error: any) {
      handleApiError(error, res);
    }
  };
}

/**
 * Check database health
 */
export async function checkDatabaseHealth(): Promise<{ healthy: boolean; message: string }> {
  try {
    const clientPromise = require('./mongodb').default;
    const client = await clientPromise;
    
    // Try to ping the database
    await client.db().admin().ping();
    
    return {
      healthy: true,
      message: 'Database connection is healthy',
    };
  } catch (error: any) {
    console.error('Database health check failed:', error.message);
    return {
      healthy: false,
      message: 'Database connection failed. System under maintenance.',
    };
  }
}
