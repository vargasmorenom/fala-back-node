import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { User, IUserDocument, IUserModel } from '../../models/User';

interface TokenPayload {
  userId: string;
  email: string;
  role: string;
}

export class AuthService {
  private accessSecret: string;
  private refreshSecret: string;
  private accessExpiry: string;
  private refreshExpiry: string;

  constructor() {
    this.accessSecret = process.env.JWT_ACCESS_SECRET || 'access-secret';
    this.refreshSecret = process.env.JWT_REFRESH_SECRET || 'refresh-secret';
    this.accessExpiry = process.env.JWT_ACCESS_EXPIRY || '15m';
    this.refreshExpiry = process.env.JWT_REFRESH_EXPIRY || '7d';
  }

  private generateTokens(user: IUserDocument): { accessToken: string; refreshToken: string } {
    const payload: TokenPayload = {
      userId: (user._id as mongoose.Types.ObjectId).toString(),
      email: user.email,
      role: user.role,
    };

    const accessToken = jwt.sign(payload, this.accessSecret, {
      expiresIn: this.accessExpiry,
    } as jwt.SignOptions);

    const refreshToken = jwt.sign(payload, this.refreshSecret, {
      expiresIn: this.refreshExpiry,
    } as jwt.SignOptions);

    return { accessToken, refreshToken };
  }

  async register(email: string, password: string, name: string) {
    const existingUser = await (User as IUserModel).findOne({ email });
    if (existingUser) {
      const error = new Error('El email ya está registrado') as Error & { code?: string };
      error.code = 'DUPLICATE_EMAIL';
      throw error;
    }

    const user = await (User as IUserModel).create({
      email,
      password,
      name,
    });

    const { accessToken, refreshToken } = this.generateTokens(user);

    await (User as IUserModel).findByIdAndUpdate(user._id, { refreshToken });

    return {
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
      accessToken,
      refreshToken,
    };
  }

  async login(email: string, password: string) {
    const user = await (User as IUserModel).findOne({ email }).select('+password');
    if (!user) {
      const error = new Error('Credenciales inválidas') as Error & { code?: string };
      error.code = 'INVALID_CREDENTIALS';
      throw error;
    }

    const isValid = await user.comparePassword(password);
    if (!isValid) {
      const error = new Error('Credenciales inválidas') as Error & { code?: string };
      error.code = 'INVALID_CREDENTIALS';
      throw error;
    }

    const { accessToken, refreshToken } = this.generateTokens(user);

    await (User as IUserModel).findByIdAndUpdate(user._id, { refreshToken });

    return {
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
      accessToken,
      refreshToken,
    };
  }

  async refreshToken(token: string) {
    try {
      const decoded = jwt.verify(token, this.refreshSecret) as TokenPayload;
      
      const user = await (User as IUserModel).findById(decoded.userId);
      if (!user || user.refreshToken !== token) {
        const error = new Error('Token inválido') as Error & { code?: string };
        error.code = 'INVALID_TOKEN';
        throw error;
      }

      const tokens = this.generateTokens(user);
      await (User as IUserModel).findByIdAndUpdate(user._id, { refreshToken: tokens.refreshToken });

      return {
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
      };
    } catch (error) {
      const err = new Error('Token inválido o expirado') as Error & { code?: string };
      err.code = 'INVALID_TOKEN';
      throw err;
    }
  }

  async logout(userId: string) {
    await (User as IUserModel).findByIdAndUpdate(userId, { refreshToken: undefined });
  }

  async getUserById(userId: string) {
    const user = await (User as IUserModel).findById(userId);
    if (!user) {
      const error = new Error('Usuario no encontrado') as Error & { code?: string };
      error.code = 'USER_NOT_FOUND';
      throw error;
    }
    return user;
  }
}

export const authService = new AuthService();