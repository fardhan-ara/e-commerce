import { Router } from 'express';
import * as addressesController from './addresses.controller.js';
import { authenticate } from '../../middleware/auth.js';

const router = Router();

// All address routes require authentication
router.use(authenticate);

router.get('/', addressesController.getAddresses);
router.get('/:id', addressesController.getAddressById);
router.post('/', addressesController.createAddress);
router.put('/:id', addressesController.updateAddress);
router.delete('/:id', addressesController.deleteAddress);
router.put('/:id/default', addressesController.setDefaultAddress);

export default router;
