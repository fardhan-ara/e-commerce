import { Response } from 'express';
import { z } from 'zod';
import { AuthRequest } from '../../middleware/auth.js';
import * as cartService from './cart.service.js';

const addToCartSchema = z.object({
  productId: z.string().uuid('Product ID tidak valid'),
  variantId: z.string().uuid().optional(),
  quantity: z.number().int().min(1, 'Quantity minimal 1').max(100, 'Quantity maksimal 100'),
});

const updateCartItemSchema = z.object({
  quantity: z.number().int().min(1, 'Quantity minimal 1').max(100, 'Quantity maksimal 100'),
});

export const getCart = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const cart = await cartService.getCart(req.user.userId);

    res.json({
      message: 'Cart berhasil diambil',
      data: cart,
    });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

export const addToCart = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const validated = addToCartSchema.parse(req.body);
    const cart = await cartService.addToCart({
      userId: req.user.userId,
      ...validated,
    });

    res.json({
      message: 'Produk berhasil ditambahkan ke cart',
      data: cart,
    });
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return res.status(400).json({ error: error.errors[0].message });
    }
    res.status(400).json({ error: error.message });
  }
};

export const updateCartItem = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { id } = req.params;
    const validated = updateCartItemSchema.parse(req.body);

    const cart = await cartService.updateCartItem(req.user.userId, id, validated.quantity);

    res.json({
      message: 'Cart berhasil diupdate',
      data: cart,
    });
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return res.status(400).json({ error: error.errors[0].message });
    }
    res.status(400).json({ error: error.message });
  }
};

export const removeCartItem = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { id } = req.params;
    const cart = await cartService.removeCartItem(req.user.userId, id);

    res.json({
      message: 'Item berhasil dihapus dari cart',
      data: cart,
    });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

export const clearCart = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const result = await cartService.clearCart(req.user.userId);

    res.json(result);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};
