import { Router } from 'express';
import * as paymentsController from './payments.controller.js';
import { authenticate } from '../../middleware/auth.js';

const router = Router();

router.post('/create', authenticate, paymentsController.createPayment);
router.post('/webhook', paymentsController.handleWebhook); // No auth for webhook
router.get('/status/:orderId', authenticate, paymentsController.checkPaymentStatus);

export default router;
