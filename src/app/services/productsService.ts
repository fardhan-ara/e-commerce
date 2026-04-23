import api from './api';
import { Product } from '../data/mockData';

export interface ProductFilter {
  search?: string;
  categoryId?: string;
  minPrice?: number;
  maxPrice?: number;
  sortBy?: 'newest' | 'price-asc' | 'price-desc' | 'popular' | 'rating';
  page?: number;
  limit?: number;
}

export interface ProductsResponse {
  products: Product[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  productCount: number;
}

export const productsService = {
  async getProducts(filter?: ProductFilter): Promise<ProductsResponse> {
    const response = await api.get('/products', { params: filter });
    return response.data.data;
  },

  async getProductById(id: string): Promise<Product> {
    const response = await api.get(`/products/${id}`);
    return response.data.data;
  },

  async getProductBySlug(slug: string): Promise<Product> {
    const response = await api.get(`/products/slug/${slug}`);
    return response.data.data;
  },

  async getCategories(): Promise<Category[]> {
    const response = await api.get('/products/categories');
    return response.data.data;
  },

  async getProductsByCategory(slug: string, page = 1, limit = 12): Promise<ProductsResponse> {
    const response = await api.get(`/products/category/${slug}`, {
      params: { page, limit },
    });
    return response.data.data;
  },
};
