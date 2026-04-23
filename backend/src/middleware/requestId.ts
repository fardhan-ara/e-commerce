import { Request, Response, NextFunction } from 'express';
import { randomBytes } from 'crypto';

export interface RequestWithId extends Request {
  id?: string;
}

export const requestId = (req: RequestWithId, res: Response, next: NextFunction) => {
  // Generate unique request ID
  const id = randomBytes(16).toString('hex');
  req.id = id;
  
  // Add to response headers for tracking
  res.setHeader('X-Request-Id', id);
  
  // Log request
  console.log(`[${id}] ${req.method} ${req.path}`, {
    timestamp: new Date().toISOString(),
    ip: req.ip,
    userAgent: req.get('user-agent'),
  });
  
  next();
};
