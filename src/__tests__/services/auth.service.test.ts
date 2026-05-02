import { AuthService } from '../../services/auth/index';
import { User } from '../../models/User';
import jwt from 'jsonwebtoken';

jest.mock('../../models/User', () => ({
  User: {
    findOne: jest.fn(),
    create: jest.fn(),
    findById: jest.fn(),
    findByIdAndUpdate: jest.fn(),
  },
}));

jest.mock('jsonwebtoken');

const VALID_ID = '507f1f77bcf86cd799439011';

const mockUser = {
  _id: { toString: () => VALID_ID },
  email: 'test@example.com',
  name: 'Test User',
  role: 'user' as const,
  refreshToken: 'valid-refresh-token',
  comparePassword: jest.fn(),
};

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new AuthService();
    (jwt.sign as jest.Mock).mockReturnValue('mocked-token');
  });

  describe('register', () => {
    it('crea el usuario y devuelve tokens cuando el email no existe', async () => {
      (User.findOne as jest.Mock).mockResolvedValue(null);
      (User.create as jest.Mock).mockResolvedValue(mockUser);
      (User.findByIdAndUpdate as jest.Mock).mockResolvedValue(null);

      const result = await service.register('test@example.com', 'pass123', 'Test User');

      expect(result.user.email).toBe('test@example.com');
      expect(result.accessToken).toBe('mocked-token');
      expect(result.refreshToken).toBe('mocked-token');
      expect(User.create as jest.Mock).toHaveBeenCalledTimes(1);
    });

    it('lanza DUPLICATE_EMAIL si el email ya existe', async () => {
      (User.findOne as jest.Mock).mockResolvedValue(mockUser);

      await expect(
        service.register('test@example.com', 'pass123', 'Test User')
      ).rejects.toMatchObject({ code: 'DUPLICATE_EMAIL' });
    });
  });

  describe('login', () => {
    it('devuelve usuario y tokens con credenciales válidas', async () => {
      const userWithPassword = { ...mockUser, comparePassword: jest.fn().mockResolvedValue(true) };
      (User.findOne as jest.Mock).mockReturnValue({
        select: jest.fn().mockResolvedValue(userWithPassword),
      });
      (User.findByIdAndUpdate as jest.Mock).mockResolvedValue(null);

      const result = await service.login('test@example.com', 'pass123');

      expect(result.user.email).toBe('test@example.com');
      expect(result.accessToken).toBe('mocked-token');
    });

    it('lanza INVALID_CREDENTIALS si el usuario no existe', async () => {
      (User.findOne as jest.Mock).mockReturnValue({
        select: jest.fn().mockResolvedValue(null),
      });

      await expect(
        service.login('noexiste@example.com', 'pass123')
      ).rejects.toMatchObject({ code: 'INVALID_CREDENTIALS' });
    });

    it('lanza INVALID_CREDENTIALS si la contraseña es incorrecta', async () => {
      const userWithWrongPass = { ...mockUser, comparePassword: jest.fn().mockResolvedValue(false) };
      (User.findOne as jest.Mock).mockReturnValue({
        select: jest.fn().mockResolvedValue(userWithWrongPass),
      });

      await expect(
        service.login('test@example.com', 'wrongpass')
      ).rejects.toMatchObject({ code: 'INVALID_CREDENTIALS' });
    });
  });

  describe('refreshToken', () => {
    it('devuelve nuevos tokens con un refresh token válido', async () => {
      (jwt.verify as jest.Mock).mockReturnValue({ userId: VALID_ID, email: 'test@example.com', role: 'user' });
      (User.findById as jest.Mock).mockResolvedValue({ ...mockUser, refreshToken: 'valid-refresh-token' });
      (User.findByIdAndUpdate as jest.Mock).mockResolvedValue(null);

      const result = await service.refreshToken('valid-refresh-token');

      expect(result.accessToken).toBe('mocked-token');
      expect(result.refreshToken).toBe('mocked-token');
    });

    it('lanza INVALID_TOKEN si jwt.verify lanza un error', async () => {
      (jwt.verify as jest.Mock).mockImplementation(() => { throw new Error('expired'); });

      await expect(
        service.refreshToken('bad-token')
      ).rejects.toMatchObject({ code: 'INVALID_TOKEN' });
    });

    it('lanza INVALID_TOKEN si el token almacenado no coincide', async () => {
      (jwt.verify as jest.Mock).mockReturnValue({ userId: VALID_ID });
      (User.findById as jest.Mock).mockResolvedValue({ ...mockUser, refreshToken: 'other-token' });

      await expect(
        service.refreshToken('valid-refresh-token')
      ).rejects.toMatchObject({ code: 'INVALID_TOKEN' });
    });

    it('lanza INVALID_TOKEN si el usuario no existe en BD', async () => {
      (jwt.verify as jest.Mock).mockReturnValue({ userId: VALID_ID });
      (User.findById as jest.Mock).mockResolvedValue(null);

      await expect(
        service.refreshToken('valid-refresh-token')
      ).rejects.toMatchObject({ code: 'INVALID_TOKEN' });
    });
  });

  describe('logout', () => {
    it('limpia el refreshToken del usuario', async () => {
      (User.findByIdAndUpdate as jest.Mock).mockResolvedValue(null);

      await service.logout(VALID_ID);

      expect(User.findByIdAndUpdate as jest.Mock).toHaveBeenCalledWith(
        VALID_ID,
        { refreshToken: undefined }
      );
    });
  });

  describe('getUserById', () => {
    it('devuelve el usuario si existe', async () => {
      (User.findById as jest.Mock).mockResolvedValue(mockUser);

      const result = await service.getUserById(VALID_ID);

      expect(result.email).toBe('test@example.com');
    });

    it('lanza USER_NOT_FOUND si el usuario no existe', async () => {
      (User.findById as jest.Mock).mockResolvedValue(null);

      await expect(
        service.getUserById('nonexistent-id')
      ).rejects.toMatchObject({ code: 'USER_NOT_FOUND' });
    });
  });
});
