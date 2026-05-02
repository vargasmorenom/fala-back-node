import { Request, Response, NextFunction, CookieOptions } from 'express';
import { authService } from '../../services/auth';

interface RegisterBody {
  email: string;
  password: string;
  name: string;
}

interface LoginBody {
  email: string;
  password: string;
}

const IS_PROD = process.env.NODE_ENV === 'production';

const ACCESS_COOKIE: CookieOptions = {
  httpOnly: true,
  secure: IS_PROD,
  sameSite: 'strict',
  maxAge: 15 * 60 * 1000,
};

const REFRESH_COOKIE: CookieOptions = {
  httpOnly: true,
  secure: IS_PROD,
  sameSite: 'strict',
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

const CLEAR_COOKIE: CookieOptions = {
  httpOnly: true,
  secure: IS_PROD,
  sameSite: 'strict',
};

export class AuthController {
  async register(req: Request<unknown, unknown, RegisterBody>, res: Response, next: NextFunction) {
    try {
      const { email, password, name } = req.body;
      const result = await authService.register(email, password, name);
      res.cookie('accessToken', result.accessToken, ACCESS_COOKIE);
      res.cookie('refreshToken', result.refreshToken, REFRESH_COOKIE);
      res.status(201).json({ data: { user: result.user }, message: 'Usuario registrado' });
    } catch (error) {
      next(error);
    }
  }

  async login(req: Request<unknown, unknown, LoginBody>, res: Response, next: NextFunction) {
    try {
      const { email, password } = req.body;
      const result = await authService.login(email, password);
      res.cookie('accessToken', result.accessToken, ACCESS_COOKIE);
      res.cookie('refreshToken', result.refreshToken, REFRESH_COOKIE);
      res.json({ data: { user: result.user }, message: 'Login exitoso' });
    } catch (error) {
      next(error);
    }
  }

  async refreshToken(req: Request, res: Response, next: NextFunction) {
    try {
      const token = req.cookies?.refreshToken;
      if (!token) {
        const error = new Error('Token no proporcionado') as Error & { code?: string };
        error.code = 'NO_TOKEN';
        return next(error);
      }
      const result = await authService.refreshToken(token);
      res.cookie('accessToken', result.accessToken, ACCESS_COOKIE);
      res.cookie('refreshToken', result.refreshToken, REFRESH_COOKIE);
      res.json({ data: { accessToken: result.accessToken }, message: 'Token refrescado' });
    } catch (error) {
      next(error);
    }
  }

  async logout(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user?.userId;
      await authService.logout(userId!);
      res.clearCookie('accessToken', CLEAR_COOKIE);
      res.clearCookie('refreshToken', CLEAR_COOKIE);
      res.json({ message: 'Logout exitoso' });
    } catch (error) {
      next(error);
    }
  }

  async me(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user?.userId;
      const user = await authService.getUserById(userId!);
      res.json({
        data: {
          id: user._id,
          email: user.email,
          name: user.name,
          role: user.role,
        },
        message: 'Usuario obtenido',
      });
    } catch (error) {
      next(error);
    }
  }
}

export const authController = new AuthController();
