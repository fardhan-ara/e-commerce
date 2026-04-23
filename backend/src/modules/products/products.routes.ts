import { Router } from 'express';
import * as productsController from './products.controller.js';

const router = Router();

router.get('/', productsController.getProducts);
router.get('/categories', productsController.getCategories);
router.get('/category/:slug', productsController.getProductsByCategory);
router.get('/slug/:slug', productsController.getProductBySlug);
router.get('/:id', productsController.getProductById);

export default router;
