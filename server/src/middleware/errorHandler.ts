import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { sendError } from '../utils/response.js';

export class HttpError extends Error {
  public readonly statusCode: number;

  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
    this.name = 'HttpError';
  }
}

export function errorHandler(
  err: Error & { status?: number; statusCode?: number },
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof ZodError) {
    sendError(res, 'Validation failed', 400, err.flatten().fieldErrors);
    return;
  }

  let statusCode = err.statusCode ?? err.status ?? 500;
  let message = err.message || 'Internal Server Error';

  // Server-side log only; never expose secrets or DB internals to clients
  console.error(`[Error] ${req.method} ${req.originalUrl}:`, err.name, err.message);

  const isDatabaseError =
    err.name?.includes('Prisma') ||
    /prisma|DATABASE_URL|DIRECT_URL|database|invocation/i.test(err.message ?? '');

  if (isDatabaseError) {
    statusCode = 500;
    message = 'A database service error occurred. Please try again later.';
  } else if (statusCode >= 500 && !(err instanceof HttpError)) {
    message = 'Internal Server Error';
  }

  sendError(res, message, statusCode);
}

export function notFoundHandler(req: Request, res: Response): void {
  sendError(res, `Endpoint ${req.method} ${req.originalUrl} not found`, 404);
}
