import { Request, Response } from 'express';
import { z } from 'zod';
import * as authService from './auth.service.js';
import { AuthRequest } from '../../middleware/auth.js';

const registerSchema = z.object({
  name: z.string().min(2, 'Nama minimal 2 karakter').max(100, 'Nama maksimal 100 karakter'),
  email: z.string().email('Email tidak valid').max(100, 'Email maksimal 100 karakter'),
  password: z.string()
    .min(8, 'Password minimal 8 karakter')
    .max(100, 'Password maksimal 100 karakter')
    .regex(/[A-Z]/, 'Password harus mengandung minimal 1 huruf besar')
    .regex(/[a-z]/, 'Password harus mengandung minimal 1 huruf kecil')
    .regex(/[0-9]/, 'Password harus mengandung minimal 1 angka'),
  phone: z.string().min(10, 'Nomor telepon minimal 10 digit').max(15, 'Nomor telepon maksimal 15 digit').regex(/^[0-9+\-\s()]+$/, 'Format nomor telepon tidak valid').optional(),
});

const loginSchema = z.object({
  email: z.string().email('Email tidak valid').max(100),
  password: z.string().min(1, 'Password wajib diisi').max(100),
});

export const register = async (req: Request, res: Response) => {
  try {
    const validated = registerSchema.parse(req.body);
    const result = await authService.register(validated);

    res.status(201).json({
      message: 'Registrasi berhasil',
      data: result,
    });
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return res.status(400).json({ error: error.errors[0].message });
    }
    res.status(400).json({ error: error.message });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const validated = loginSchema.parse(req.body);
    const result = await authService.login(validated);

    res.json({
      message: 'Login berhasil',
      data: result,
    });
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return res.status(400).json({ error: error.errors[0].message });
    }
    res.status(401).json({ error: error.message });
  }
};

export const refresh = async (req: Request, res: Response) => {
  try {
    const refreshTokenSchema = z.object({
      refreshToken: z.string().min(10, 'Refresh token tidak valid').max(500, 'Refresh token tidak valid'),
    });

    const validated = refreshTokenSchema.parse(req.body);
    const result = await authService.refreshAccessToken(validated.refreshToken);

    res.json({
      message: 'Token berhasil diperbarui',
      data: result,
    });
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return res.status(400).json({ error: 'Invalid refresh token format' });
    }
    res.status(401).json({ error: error.message });
  }
};

export const logout = async (req: AuthRequest, res: Response) => {
  try {
    const refreshTokenSchema = z.object({
      refreshToken: z.string().min(10).max(500),
    });

    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const validated = refreshTokenSchema.parse(req.body);
    await authService.logout(req.user.userId, validated.refreshToken);

    res.json({ message: 'Logout berhasil' });
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return res.status(400).json({ error: 'Invalid refresh token format' });
    }
    res.status(400).json({ error: error.message });
  }
};

export const getMe = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const user = await authService.getUserById(req.user.userId);

    res.json({ data: user });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};
