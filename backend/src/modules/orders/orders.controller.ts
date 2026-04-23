import { Response } from 'express';
import { z } from 'zod';
import { AuthRequest } from '../../middleware/auth.js';
import * as ordersService from './orders.service.js';

const createOrderSchema = z.object({
  addressId: z.string().uuid('Address ID tidak valid'),
  shippingMethod: z.string().min(1, 'Metode pengiriman wajib diisi').max(50),
  shippingCost: z.number().min(0, 'Ongkir tidak valid').max(10000000),
  notes: z.string().max(500).optional(),
});

export const createOrder = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const validated = createOrderSchema.parse(req.body);
    const order = await ordersService.createOrder({
      userId: req.user.userId,
      ...validated,
    });

    res.status(201).json({
      message: 'Order berhasil dibuat',
      data: order,
    });
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return res.status(400).json({ error: error.errors[0].message });
    }
    res.status(400).json({ error: error.message });
  }
};

export const getOrders = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const page = req.query.page ? Math.min(Number(req.query.page), 1000) : 1;
    const limit = req.query.limit ? Math.min(Number(req.query.limit), 100) : 10;

    const result = await ordersService.getOrders(req.user.userId, page, limit);

    res.json({
      message: 'Orders berhasil diambil',
      data: result,
    });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

export const getOrderById = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { id } = req.params;
    const order = await ordersService.getOrderById(req.user.userId, id);

    res.json({
      message: 'Order detail berhasil diambil',
      data: order,
    });
  } catch (error: any) {
    res.status(404).json({ error: error.message });
  }
};

export const cancelOrder = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { id } = req.params;
    const result = await ordersService.cancelOrder(req.user.userId, id);

    res.json(result);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};
