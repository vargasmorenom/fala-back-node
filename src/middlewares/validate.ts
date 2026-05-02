import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';

export const validate = (schema: ZodSchema) => (req: Request, res: Response, next: NextFunction) => {
  try {
    schema.parse({ body: req.body, params: req.params, query: req.query });
    next();
  } catch (error) {
    if (error instanceof ZodError) {
      return res.status(400).json({
        error: {
          message: 'Datos inválidos',
          code: 'VALIDATION_ERROR',
          details: error.issues.map(e => ({ field: e.path.slice(1).join('.'), message: e.message })),
        },
      });
    }
    next(error);
  }
};
