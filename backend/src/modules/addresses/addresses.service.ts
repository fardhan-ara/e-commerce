import prisma from '../../config/database.js';

export interface CreateAddressInput {
  userId: string;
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

export const getAddresses = async (userId: string) => {
  const addresses = await prisma.address.findMany({
    where: { userId },
    orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
  });

  return addresses;
};

export const getAddressById = async (userId: string, addressId: string) => {
  const address = await prisma.address.findUnique({
    where: { id: addressId },
  });

  if (!address) {
    throw new Error('Alamat tidak ditemukan');
  }

  if (address.userId !== userId) {
    throw new Error('Unauthorized');
  }

  return address;
};

export const createAddress = async (input: CreateAddressInput) => {
  const { userId, isDefault, ...data } = input;

  // If this is default, unset other defaults
  if (isDefault) {
    await prisma.address.updateMany({
      where: { userId, isDefault: true },
      data: { isDefault: false },
    });
  }

  const address = await prisma.address.create({
    data: {
      userId,
      ...data,
      isDefault: isDefault || false,
    },
  });

  return address;
};

export const updateAddress = async (
  userId: string,
  addressId: string,
  data: Partial<CreateAddressInput>
) => {
  const address = await prisma.address.findUnique({
    where: { id: addressId },
  });

  if (!address) {
    throw new Error('Alamat tidak ditemukan');
  }

  if (address.userId !== userId) {
    throw new Error('Unauthorized');
  }

  // If setting as default, unset other defaults
  if (data.isDefault) {
    await prisma.address.updateMany({
      where: { userId, isDefault: true, id: { not: addressId } },
      data: { isDefault: false },
    });
  }

  const updated = await prisma.address.update({
    where: { id: addressId },
    data,
  });

  return updated;
};

export const deleteAddress = async (userId: string, addressId: string) => {
  const address = await prisma.address.findUnique({
    where: { id: addressId },
  });

  if (!address) {
    throw new Error('Alamat tidak ditemukan');
  }

  if (address.userId !== userId) {
    throw new Error('Unauthorized');
  }

  await prisma.address.delete({
    where: { id: addressId },
  });

  return { message: 'Alamat berhasil dihapus' };
};

export const setDefaultAddress = async (userId: string, addressId: string) => {
  const address = await prisma.address.findUnique({
    where: { id: addressId },
  });

  if (!address) {
    throw new Error('Alamat tidak ditemukan');
  }

  if (address.userId !== userId) {
    throw new Error('Unauthorized');
  }

  // Unset other defaults
  await prisma.address.updateMany({
    where: { userId, isDefault: true },
    data: { isDefault: false },
  });

  // Set this as default
  const updated = await prisma.address.update({
    where: { id: addressId },
    data: { isDefault: true },
  });

  return updated;
};
