import { Request, Response, NextFunction } from 'express';

export const errorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {
  // Log full error server-side with context
  console.error('[ERROR]', {
    timestamp: new Date().toISOString(),
    method: req.method,
    path: req.path,
    error: err.message,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
    userId: (req as any).user?.userId,
  });

  const isProduction = process.env.NODE_ENV === 'production';

  // Validation errors
  if (err.name === 'ValidationError' || err.name === 'ZodError') {
    return res.status(400).json({ 
      error: 'Invalid input',
      details: isProduction ? undefined : err.errors,
    });
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({ error: 'Authentication failed' });
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({ error: 'Session expired' });
  }

  // Prisma errors
  if (err.code === 'P2002') {
    return res.status(409).json({ error: 'Resource already exists' });
  }

  if (err.code === 'P2025') {
    return res.status(404).json({ error: 'Resource not found' });
  }

  if (err.code === 'P2003') {
    return res.status(400).json({ error: 'Invalid reference' });
  }

  // Generic error (hide details in production)
  res.status(err.status || 500).json({
    error: isProduction ? 'An error occurred' : err.message,
  });
};
