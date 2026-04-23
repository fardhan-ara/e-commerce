import { Response } from 'express';
import { z } from 'zod';
import { AuthRequest } from '../../middleware/auth.js';
import * as adminService from './admin.service.js';

export const getDashboard = async (req: AuthRequest, res: Response) => {
  try {
    const stats = await adminService.getDashboardStats();

    res.json({
      message: 'Dashboard stats berhasil diambil',
      data: stats,
    });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

export const getAllOrders = async (req: AuthRequest, res: Response) => {
  try {
    const status = req.query.status as string | undefined;
    const page = req.query.page ? Math.min(Number(req.query.page), 1000) : 1;
    const limit = req.query.limit ? Math.min(Number(req.query.limit), 100) : 20;

    const result = await adminService.getAllOrders(status, page, limit);

    res.json({
      message: 'Orders berhasil diambil',
      data: result,
    });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

const updateOrderStatusSchema = z.object({
  status: z.enum([
    'PENDING',
    'PAID',
    'PROCESSING',
    'SHIPPED',
    'DELIVERED',
    'COMPLETED',
    'CANCELLED',
  ]),
  trackingNumber: z.string().optional(),
});

export const updateOrderStatus = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const validated = updateOrderStatusSchema.parse(req.body);

    const result = await adminService.updateOrderStatus(
      id,
      validated.status,
      validated.trackingNumber
    );

    res.json({
      message: 'Status order berhasil diupdate',
      data: result,
    });
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return res.status(400).json({ error: error.errors[0].message });
    }
    res.status(400).json({ error: error.message });
  }
};

export const getAllProducts = async (req: AuthRequest, res: Response) => {
  try {
    const page = req.query.page ? Math.min(Number(req.query.page), 1000) : 1;
    const limit = req.query.limit ? Math.min(Number(req.query.limit), 100) : 20;

    const result = await adminService.getAllProducts(page, limit);

    res.json({
      message: 'Products berhasil diambil',
      data: result,
    });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

export const deleteProduct = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const result = await adminService.deleteProduct(id);

    res.json(result);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

export const getAllUsers = async (req: AuthRequest, res: Response) => {
  try {
    const page = req.query.page ? Math.min(Number(req.query.page), 1000) : 1;
    const limit = req.query.limit ? Math.min(Number(req.query.limit), 100) : 20;

    const result = await adminService.getAllUsers(page, limit);

    res.json({
      message: 'Users berhasil diambil',
      data: result,
    });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};
