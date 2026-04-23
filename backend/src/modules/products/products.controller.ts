import { Request, Response } from 'express';
import { z } from 'zod';
import * as productsService from './products.service.js';

const productFilterSchema = z.object({
  search: z.string().max(100).optional(),
  categoryId: z.string().uuid().optional(),
  minPrice: z.string().transform(Number).pipe(z.number().min(0).max(999999999)).optional(),
  maxPrice: z.string().transform(Number).pipe(z.number().min(0).max(999999999)).optional(),
  sortBy: z.enum(['newest', 'price-asc', 'price-desc', 'popular', 'rating']).optional(),
  page: z.string().transform(Number).pipe(z.number().min(1).max(1000)).optional(),
  limit: z.string().transform(Number).pipe(z.number().min(1).max(100)).optional(),
});

export const getProducts = async (req: Request, res: Response) => {
  try {
    const validated = productFilterSchema.parse(req.query);
    const result = await productsService.getProducts(validated);

    res.json({
      message: 'Produk berhasil diambil',
      data: result,
    });
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return res.status(400).json({ error: error.errors[0].message });
    }
    res.status(400).json({ error: error.message });
  }
};

export const getProductById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const product = await productsService.getProductById(id);

    res.json({
      message: 'Detail produk berhasil diambil',
      data: product,
    });
  } catch (error: any) {
    res.status(404).json({ error: error.message });
  }
};

export const getProductBySlug = async (req: Request, res: Response) => {
  try {
    const { slug } = req.params;
    const product = await productsService.getProductBySlug(slug);

    res.json({
      message: 'Detail produk berhasil diambil',
      data: product,
    });
  } catch (error: any) {
    res.status(404).json({ error: error.message });
  }
};

export const getCategories = async (req: Request, res: Response) => {
  try {
    const categories = await productsService.getCategories();

    res.json({
      message: 'Kategori berhasil diambil',
      data: categories,
    });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

export const getProductsByCategory = async (req: Request, res: Response) => {
  try {
    const { slug } = req.params;
    const page = req.query.page ? Math.min(Number(req.query.page), 1000) : 1;
    const limit = req.query.limit ? Math.min(Number(req.query.limit), 100) : 12;

    const result = await productsService.getProductsByCategory(slug, page, limit);

    res.json({
      message: 'Produk berhasil diambil',
      data: result,
    });
  } catch (error: any) {
    res.status(404).json({ error: error.message });
  }
};
