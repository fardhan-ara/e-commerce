import { z } from 'zod';

// Products
export const productFilterSchema = z.object({
  search: z.string().max(100).optional(),
  categoryId: z.string().uuid().optional(),
  minPrice: z.number().min(0).max(999999999).optional(),
  maxPrice: z.number().min(0).max(999999999).optional(),
  sortBy: z.enum(['newest', 'price-asc', 'price-desc', 'popular', 'rating']).optional(),
  page: z.number().min(1).max(1000).optional(),
  limit: z.number().min(1).max(100).optional(),
});

// Cart
export const addToCartSchema = z.object({
  productId: z.string().uuid(),
  variantId: z.string().uuid().optional(),
  quantity: z.number().min(1).max(100),
});

export const updateCartItemSchema = z.object({
  quantity: z.number().min(1).max(100),
});

// Orders
export const createOrderSchema = z.object({
  addressId: z.string().uuid(),
  shippingMethod: z.string().min(1).max(50),
  shippingCost: z.number().min(0).max(10000000),
  notes: z.string().max(500).optional(),
});

// Addresses
export const createAddressSchema = z.object({
  label: z.string().max(50).optional(),
  recipient: z.string().min(1).max(100),
  phone: z.string().min(10).max(15).regex(/^[0-9+\-\s()]+$/),
  street: z.string().min(5).max(200),
  district: z.string().max(100).optional(),
  city: z.string().min(1).max(100),
  province: z.string().min(1).max(100),
  postalCode: z.string().min(5).max(10).regex(/^[0-9]+$/),
});

export const updateAddressSchema = createAddressSchema.partial();

// Auth
export const registerSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email().max(100),
  password: z.string().min(8).max(100),
  phone: z.string().min(10).max(15).regex(/^[0-9+\-\s()]+$/).optional(),
});

export const loginSchema = z.object({
  email: z.string().email().max(100),
  password: z.string().min(1).max(100),
});

// Payments
export const createPaymentSchema = z.object({
  orderId: z.string().uuid(),
});

// Admin
export const updateOrderStatusSchema = z.object({
  status: z.enum(['PENDING', 'PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'COMPLETED', 'CANCELLED']),
  trackingNumber: z.string().max(100).optional(),
});

export const updateProductSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  price: z.number().min(0).max(999999999).optional(),
  stock: z.number().min(0).max(999999).optional(),
  isActive: z.boolean().optional(),
});

// Pagination
export const paginationSchema = z.object({
  page: z.number().min(1).max(1000).optional(),
  limit: z.number().min(1).max(100).optional(),
});
