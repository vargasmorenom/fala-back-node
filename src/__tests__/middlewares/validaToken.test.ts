import { Request, Response, NextFunction } from 'express';
import { validaToken } from '../../middlewares/validaToken';
import jwt from 'jsonwebtoken';

jest.mock('jsonwebtoken');

const mockNext = jest.fn() as jest.MockedFunction<NextFunction>;

const buildReq = (accessToken?: string) =>
  ({ cookies: accessToken ? { accessToken } : {} } as Request);

const mockRes = {} as Response;

describe('validaToken middleware', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('llama a next() y adjunta el usuario cuando el token es válido', () => {
    const payload = { userId: '123', email: 'a@b.com', role: 'user' };
    (jwt.verify as jest.Mock).mockReturnValue(payload);

    const req = buildReq('valid-token');
    validaToken(req, mockRes, mockNext);

    expect(req.user).toEqual(payload);
    expect(mockNext).toHaveBeenCalledWith();
  });

  it('llama a next(error) con NO_TOKEN cuando no hay cookie', () => {
    const req = buildReq();
    validaToken(req, mockRes, mockNext);

    const err = (mockNext as jest.Mock).mock.calls[0][0];
    expect(err).toBeInstanceOf(Error);
    expect((err as any).code).toBe('NO_TOKEN');
  });

  it('llama a next(error) con INVALID_TOKEN cuando el token es inválido', () => {
    (jwt.verify as jest.Mock).mockImplementation(() => { throw new Error('invalid'); });

    const req = buildReq('bad-token');
    validaToken(req, mockRes, mockNext);

    const err = (mockNext as jest.Mock).mock.calls[0][0];
    expect(err).toBeInstanceOf(Error);
    expect((err as any).code).toBe('INVALID_TOKEN');
  });
});
