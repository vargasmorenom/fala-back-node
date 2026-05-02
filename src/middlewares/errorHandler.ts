import { Request, Response, NextFunction } from 'express';

interface AppError extends Error {
  code?: string;
  statusCode?: number;
}

const errorCodes: Record<string, { statusCode: number; message: string }> = {
  DUPLICATE_EMAIL: { statusCode: 409, message: 'El email ya está registrado' },
  INVALID_CREDENTIALS: { statusCode: 401, message: 'Credenciales inválidas' },
  INVALID_TOKEN: { statusCode: 401, message: 'Token inválido o expirado' },
  NO_TOKEN: { statusCode: 401, message: 'Token no proporcionado' },
  USER_NOT_FOUND: { statusCode: 404, message: 'Usuario no encontrado' },
  POST_NOT_FOUND: { statusCode: 404, message: 'Post no encontrado' },
  UNAUTHORIZED: { statusCode: 403, message: 'No autorizado' },
  FORBIDDEN: { statusCode: 403, message: 'Acceso denegado' },
  VALIDATION_ERROR: { statusCode: 400, message: 'Error de validación' },
};

export const errorHandler = (
  err: AppError,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
  console.error('Error:', err.message);

  const errorInfo = errorCodes[err.code || ''];
  const statusCode = errorInfo?.statusCode || err.statusCode || 500;
  const message = errorInfo?.message || err.message || 'Error interno del servidor';

  res.status(statusCode).json({
    error: {
      message,
      code: err.code || 'INTERNAL_ERROR',
    },
  });
};