import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { TokenPayload } from '../types';

export const validaToken = (req: Request, res: Response, next: NextFunction) => {
  const token = req.cookies?.accessToken;

  if (!token) {
    const error = new Error('Token no proporcionado') as Error & { code?: string };
    error.code = 'NO_TOKEN';
    return next(error);
  }

  const accessSecret = process.env.JWT_ACCESS_SECRET || 'access-secret';

  try {
    const decoded = jwt.verify(token, accessSecret) as TokenPayload;
    req.user = decoded;
    next();
  } catch {
    const err = new Error('Token inválido o expirado') as Error & { code?: string };
    err.code = 'INVALID_TOKEN';
    next(err);
  }
};
