import api from './api';
import { CartItem } from '../data/mockData';

export interface Cart {
  id: string;
  items: CartItem[];
  total: number;
}

export interface AddToCartData {
  productId: string;
  variantId?: string;
  quantity: number;
}

export const cartService = {
  async getCart(): Promise<Cart> {
    const response = await api.get('/cart');
    return response.data.data;
  },

  async addToCart(data: AddToCartData): Promise<Cart> {
    const response = await api.post('/cart/items', data);
    return response.data.data;
  },

  async updateCartItem(itemId: string, quantity: number): Promise<Cart> {
    const response = await api.put(`/cart/items/${itemId}`, { quantity });
    return response.data.data;
  },

  async removeCartItem(itemId: string): Promise<Cart> {
    const response = await api.delete(`/cart/items/${itemId}`);
    return response.data.data;
  },

  async clearCart(): Promise<void> {
    await api.delete('/cart');
  },
};
