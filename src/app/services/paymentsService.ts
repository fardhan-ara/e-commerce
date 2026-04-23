import api from './api';

export interface CreatePaymentData {
  orderId: string;
}

export interface PaymentResponse {
  orderId: string;
  orderNumber: string;
  snapToken: string;
  redirectUrl?: string;
  amount: number;
}

export interface PaymentStatus {
  orderId: string;
  orderNumber: string;
  transactionStatus: string;
  paymentType?: string;
  grossAmount: string;
  fraudStatus?: string;
  paymentStatus: string;
  orderStatus: string;
}

export const paymentsService = {
  async createPayment(data: CreatePaymentData): Promise<PaymentResponse> {
    const response = await api.post('/payments/create', data);
    return response.data.data;
  },

  async checkPaymentStatus(orderId: string): Promise<PaymentStatus> {
    const response = await api.get(`/payments/status/${orderId}`);
    return response.data.data;
  },
};
