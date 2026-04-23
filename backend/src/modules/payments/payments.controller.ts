import { Request, Response } from 'express';
import { AuthRequest } from '../../middleware/auth.js';
import * as paymentsService from './payments.service.js';

export const createPayment = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { orderId } = req.body;

    if (!orderId) {
      return res.status(400).json({ error: 'Order ID wajib diisi' });
    }

    const payment = await paymentsService.createPayment(req.user.userId, orderId);

    res.json({
      message: 'Payment berhasil dibuat',
      data: payment,
    });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

export const handleWebhook = async (req: Request, res: Response) => {
  try {
    const notification = req.body;
    const result = await paymentsService.handleWebhook(notification);

    res.json(result);
  } catch (error: any) {
    console.error('Webhook error:', error);
    res.status(400).json({ error: error.message });
  }
};

export const checkPaymentStatus = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { orderId } = req.params;
    const status = await paymentsService.checkPaymentStatus(req.user.userId, orderId);

    res.json({
      message: 'Status pembayaran berhasil diambil',
      data: status,
    });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};
