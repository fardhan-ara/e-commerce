import { Router } from 'express';
import * as ordersController from './orders.controller.js';
import { authenticate } from '../../middleware/auth.js';

const router = Router();

// All order routes require authentication
router.use(authenticate);

router.post('/', ordersController.createOrder);
router.get('/', ordersController.getOrders);
router.get('/:id', ordersController.getOrderById);
router.put('/:id/cancel', ordersController.cancelOrder);

export default router;
