import { Response } from 'express';
import { z } from 'zod';
import { AuthRequest } from '../../middleware/auth.js';
import * as addressesService from './addresses.service.js';

const createAddressSchema = z.object({
  label: z.string().max(50, 'Label maksimal 50 karakter').optional(),
  recipient: z.string().min(1, 'Nama penerima wajib diisi').max(100, 'Nama penerima maksimal 100 karakter'),
  phone: z.string().min(10, 'Nomor telepon minimal 10 digit').max(15, 'Nomor telepon maksimal 15 digit').regex(/^[0-9+\-\s()]+$/, 'Format nomor telepon tidak valid'),
  street: z.string().min(5, 'Alamat minimal 5 karakter').max(200, 'Alamat maksimal 200 karakter'),
  district: z.string().max(100, 'Kecamatan maksimal 100 karakter').optional(),
  city: z.string().min(1, 'Kota wajib diisi').max(100, 'Kota maksimal 100 karakter'),
  province: z.string().min(1, 'Provinsi wajib diisi').max(100, 'Provinsi maksimal 100 karakter'),
  postalCode: z.string().min(5, 'Kode pos minimal 5 digit').max(10, 'Kode pos maksimal 10 digit').regex(/^[0-9]+$/, 'Kode pos harus berupa angka'),
  isDefault: z.boolean().optional(),
});

export const getAddresses = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const addresses = await addressesService.getAddresses(req.user.userId);

    res.json({
      message: 'Alamat berhasil diambil',
      data: addresses,
    });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

export const getAddressById = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { id } = req.params;
    const address = await addressesService.getAddressById(req.user.userId, id);

    res.json({
      message: 'Alamat berhasil diambil',
      data: address,
    });
  } catch (error: any) {
    res.status(404).json({ error: error.message });
  }
};

export const createAddress = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const validated = createAddressSchema.parse(req.body);
    const address = await addressesService.createAddress({
      userId: req.user.userId,
      ...validated,
    });

    res.status(201).json({
      message: 'Alamat berhasil ditambahkan',
      data: address,
    });
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return res.status(400).json({ error: error.errors[0].message });
    }
    res.status(400).json({ error: error.message });
  }
};

export const updateAddress = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { id } = req.params;
    const validated = createAddressSchema.partial().parse(req.body);
    const address = await addressesService.updateAddress(req.user.userId, id, validated);

    res.json({
      message: 'Alamat berhasil diupdate',
      data: address,
    });
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return res.status(400).json({ error: error.errors[0].message });
    }
    res.status(400).json({ error: error.message });
  }
};

export const deleteAddress = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { id } = req.params;
    const result = await addressesService.deleteAddress(req.user.userId, id);

    res.json(result);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

export const setDefaultAddress = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { id } = req.params;
    const address = await addressesService.setDefaultAddress(req.user.userId, id);

    res.json({
      message: 'Alamat default berhasil diset',
      data: address,
    });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};
