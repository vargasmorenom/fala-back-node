import { Request, Response, NextFunction } from 'express';
import { validate } from '../../middlewares/validate';
import { registerSchema } from '../../schemas/auth.schemas';
import { createPostSchema } from '../../schemas/post.schemas';

const mockNext = jest.fn() as jest.MockedFunction<NextFunction>;

const buildReq = (body: object) =>
  ({ body, params: {}, query: {} } as unknown as Request);

const mockRes = {
  status: jest.fn().mockReturnThis(),
  json: jest.fn().mockReturnThis(),
} as unknown as Response;

describe('validate middleware', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('con registerSchema', () => {
    const middleware = validate(registerSchema);

    it('llama a next() cuando el body es válido', () => {
      const req = buildReq({ email: 'test@example.com', password: 'pass123', name: 'Test' });
      middleware(req, mockRes, mockNext);

      expect(mockNext).toHaveBeenCalledWith();
      expect(mockRes.status).not.toHaveBeenCalled();
    });

    it('responde 400 cuando falta el email', () => {
      const req = buildReq({ password: 'pass123', name: 'Test' });
      middleware(req, mockRes, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({ error: expect.objectContaining({ code: 'VALIDATION_ERROR' }) })
      );
    });

    it('responde 400 cuando el email tiene formato inválido', () => {
      const req = buildReq({ email: 'no-es-email', password: 'pass123', name: 'Test' });
      middleware(req, mockRes, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      const body = (mockRes.json as jest.Mock).mock.calls[0][0];
      expect(body.error.details[0].field).toBe('email');
    });

    it('responde 400 cuando la contraseña tiene menos de 6 caracteres', () => {
      const req = buildReq({ email: 'test@example.com', password: '123', name: 'Test' });
      middleware(req, mockRes, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      const body = (mockRes.json as jest.Mock).mock.calls[0][0];
      expect(body.error.details[0].field).toBe('password');
    });
  });

  describe('con createPostSchema', () => {
    const middleware = validate(createPostSchema);

    it('llama a next() con título válido', () => {
      const req = buildReq({ title: 'Mi tarea' });
      middleware(req, mockRes, mockNext);

      expect(mockNext).toHaveBeenCalledWith();
    });

    it('responde 400 cuando el título está vacío', () => {
      const req = buildReq({ title: '' });
      middleware(req, mockRes, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(400);
    });

    it('responde 400 cuando el status no es un valor permitido', () => {
      const req = buildReq({ title: 'Mi tarea', status: 'invalido' });
      middleware(req, mockRes, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(400);
    });
  });
});
