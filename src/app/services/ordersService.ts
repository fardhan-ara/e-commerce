import api from './api';

export interface Order {
  id: string;
  orderNumber: string;
  status: string;
  subtotal: number;
  shippingCost: number;
  discountAmount: number;
  totalAmount: number;
  shippingMethod?: string;
  trackingNumber?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  items: OrderItem[];
  address: OrderAddress;
  payment?: OrderPayment;
}

export interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  productImage?: string;
  size?: string;
  color?: string;
  quantity: number;
  price: number;
  subtotal: number;
}

export interface OrderAddress {
  recipient: string;
  phone: string;
  street: string;
  district?: string;
  city: string;
  province: string;
  postalCode: string;
}

export interface OrderPayment {
  id: string;
  provider: string;
  transactionId?: string;
  paymentType?: string;
  amount: number;
  status: string;
  snapToken?: string;
  paidAt?: string;
  expiredAt?: string;
}

export interface CreateOrderData {
  addressId: string;
  shippingMethod: string;
  shippingCost: number;
  notes?: string;
}

export interface OrdersResponse {
  orders: Order[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export const ordersService = {
  async createOrder(data: CreateOrderData): Promise<Order> {
    const response = await api.post('/orders', data);
    return response.data.data;
  },

  async getOrders(page = 1, limit = 10): Promise<OrdersResponse> {
    const response = await api.get('/orders', { params: { page, limit } });
    return response.data.data;
  },

  async getOrderById(id: string): Promise<Order> {
    const response = await api.get(`/orders/${id}`);
    return response.data.data;
  },

  async cancelOrder(id: string): Promise<void> {
    await api.put(`/orders/${id}/cancel`);
  },
};
