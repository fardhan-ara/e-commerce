import api from './api';

export interface DashboardStats {
  totalRevenue: number;
  totalOrders: number;
  totalProducts: number;
  totalUsers: number;
  recentOrders: Array<{
    id: string;
    orderNumber: string;
    total: number;
    status: string;
    createdAt: string;
    user: { name: string; email: string };
  }>;
}

export interface AdminOrder {
  id: string;
  orderNumber: string;
  total: number;
  status: string;
  createdAt: string;
  user: { name: string; email: string };
  items: Array<{ productName: string; quantity: number; price: number }>;
}

export interface AdminProduct {
  id: string;
  name: string;
  price: number;
  stock: number;
  category: string;
  imageUrl: string;
  isActive: boolean;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

const adminService = {
  getDashboard: async (): Promise<DashboardStats> => {
    const { data } = await api.get('/admin/dashboard');
    return data;
  },

  getOrders: async (): Promise<AdminOrder[]> => {
    const { data } = await api.get('/admin/orders');
    return data;
  },

  updateOrderStatus: async (orderId: string, status: string): Promise<void> => {
    await api.patch(`/admin/orders/${orderId}/status`, { status });
  },

  getProducts: async (): Promise<AdminProduct[]> => {
    const { data } = await api.get('/admin/products');
    return data;
  },

  createProduct: async (product: FormData): Promise<void> => {
    await api.post('/admin/products', product);
  },

  updateProduct: async (id: string, product: Partial<AdminProduct>): Promise<void> => {
    await api.put(`/admin/products/${id}`, product);
  },

  deleteProduct: async (id: string): Promise<void> => {
    await api.delete(`/admin/products/${id}`);
  },

  getUsers: async (): Promise<AdminUser[]> => {
    const { data } = await api.get('/admin/users');
    return data;
  },
};

export default adminService;
