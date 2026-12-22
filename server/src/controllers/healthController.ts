import { Request, Response } from 'express';
import { sendSuccess } from '../utils/response.js';

export function getHealth(_req: Request, res: Response): void {
  sendSuccess(res, {
    status: 'UP',
    service: 'fulcrum-cosmotech-server',
    timestamp: new Date().toISOString(),
  });
}
