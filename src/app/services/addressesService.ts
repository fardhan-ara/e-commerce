import api from './api';

export interface Address {
  id: string;
  label?: string;
  recipient: string;
  phone: string;
  street: string;
  district?: string;
  city: string;
  province: string;
  postalCode: string;
  isDefault: boolean;
}

export interface CreateAddressData {
  label?: string;
  recipient: string;
  phone: string;
  street: string;
  district?: string;
  city: string;
  province: string;
  postalCode: string;
  isDefault?: boolean;
}

export const addressesService = {
  async getAddresses(): Promise<Address[]> {
    const response = await api.get('/addresses');
    return response.data.data;
  },

  async getAddressById(id: string): Promise<Address> {
    const response = await api.get(`/addresses/${id}`);
    return response.data.data;
  },

  async createAddress(data: CreateAddressData): Promise<Address> {
    const response = await api.post('/addresses', data);
    return response.data.data;
  },

  async updateAddress(id: string, data: Partial<CreateAddressData>): Promise<Address> {
    const response = await api.put(`/addresses/${id}`, data);
    return response.data.data;
  },

  async deleteAddress(id: string): Promise<void> {
    await api.delete(`/addresses/${id}`);
  },

  async setDefaultAddress(id: string): Promise<Address> {
    const response = await api.put(`/addresses/${id}/default`);
    return response.data.data;
  },
};
