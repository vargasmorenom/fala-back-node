import { Request, Response, NextFunction } from 'express';

export const validaAdmin = (req: Request, res: Response, next: NextFunction) => {
  if (!req.user || req.user.role !== 'admin') {
    const error = new Error('Acceso denegado. Se requiere rol de administrador') as Error & { code?: string };
    error.code = 'FORBIDDEN';
    return next(error);
  }

  next();
};
