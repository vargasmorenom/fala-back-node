import { Request, Response, NextFunction } from 'express';
import { validaAdmin } from '../../middlewares/validaAdmin';

const mockNext = jest.fn() as jest.MockedFunction<NextFunction>;
const mockRes = {} as Response;

const buildReq = (user?: object) => ({ user } as unknown as Request);

describe('validaAdmin middleware', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('llama a next() si el usuario tiene rol admin', () => {
    const req = buildReq({ userId: '123', role: 'admin' });
    validaAdmin(req, mockRes, mockNext);

    expect(mockNext).toHaveBeenCalledWith();
  });

  it('llama a next(error) con FORBIDDEN si el rol no es admin', () => {
    const req = buildReq({ userId: '123', role: 'user' });
    validaAdmin(req, mockRes, mockNext);

    const err = (mockNext as jest.Mock).mock.calls[0][0];
    expect(err).toBeInstanceOf(Error);
    expect((err as any).code).toBe('FORBIDDEN');
  });

  it('llama a next(error) con FORBIDDEN si no hay usuario en la request', () => {
    const req = buildReq(undefined);
    validaAdmin(req, mockRes, mockNext);

    const err = (mockNext as jest.Mock).mock.calls[0][0];
    expect(err).toBeInstanceOf(Error);
    expect((err as any).code).toBe('FORBIDDEN');
  });
});
