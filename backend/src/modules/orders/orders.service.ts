import prisma from '../../config/database.js';
import redis from '../../config/redis.js';
import { randomBytes } from 'crypto';

export interface CreateOrderInput {
  userId: string;
  addressId: string;
  shippingMethod: string;
  shippingCost: number;
  notes?: string;
}

const generateSecureOrderNumber = async (): Promise<string> => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  
  // Use crypto.randomBytes for secure random (8 hex chars = 4 billion possibilities)
  const random = randomBytes(4).toString('hex').toUpperCase();
  
  const orderNumber = `ORD-${year}${month}${day}-${random}`;
  
  // Check for collision (extremely rare)
  const exists = await prisma.order.findUnique({
    where: { orderNumber },
  });
  
  if (exists) {
    return generateSecureOrderNumber();
  }
  
  return orderNumber;
};

export const createOrder = async (input: CreateOrderInput) => {
  const { userId, addressId, shippingMethod, shippingCost, notes } = input;

  // Validate address first (outside transaction)
  const address = await prisma.address.findUnique({
    where: { id: addressId },
  });

  if (!address || address.userId !== userId) {
    throw new Error('Alamat tidak valid');
  }

  // Create order with SERIALIZABLE transaction to prevent race conditions
  const order = await prisma.$transaction(
    async (tx) => {
      // Get cart inside transaction
      const cart = await tx.cart.findUnique({
        where: { userId },
        include: {
          items: {
            include: {
              product: {
                include: {
                  images: {
                    where: { isPrimary: true },
                    take: 1,
                  },
                },
              },
              variant: true,
            },
          },
        },
      });

      if (!cart || cart.items.length === 0) {
        throw new Error('Cart kosong');
      }

      // Validate stock INSIDE transaction with atomic check
      for (const item of cart.items) {
        const product = await tx.product.findUnique({
          where: { id: item.productId },
        });

        if (!product || product.stock < item.quantity) {
          throw new Error(`Stok ${item.product.name} tidak mencukupi`);
        }

        if (!product.isActive) {
          throw new Error(`Produk ${item.product.name} tidak tersedia`);
        }
      }

      // Calculate totals
      const subtotal = cart.items.reduce(
        (sum, item) => sum + Number(item.product.price) * item.quantity,
        0
      );

      const totalAmount = subtotal + shippingCost;

      // Generate secure order number
      const orderNumber = await generateSecureOrderNumber();

      // Create order
      const newOrder = await tx.order.create({
        data: {
          orderNumber,
          userId,
          addressId,
          status: 'PENDING',
          subtotal: BigInt(subtotal),
          shippingCost: BigInt(shippingCost),
          totalAmount: BigInt(totalAmount),
          shippingMethod,
          notes,
        },
      });

      // Create order items and reduce stock atomically
      for (const item of cart.items) {
        await tx.orderItem.create({
          data: {
            orderId: newOrder.id,
            productId: item.productId,
            variantId: item.variantId,
            productName: item.product.name,
            productImage: item.product.images[0]?.url,
            size: item.variant?.size,
            color: item.variant?.color,
            quantity: item.quantity,
            priceAtPurchase: item.product.price,
          },
        });

        // Atomic stock update with check
        const updated = await tx.product.updateMany({
          where: {
            id: item.productId,
            stock: { gte: item.quantity },
          },
          data: {
            stock: { decrement: item.quantity },
            sold: { increment: item.quantity },
          },
        });

        if (updated.count === 0) {
          throw new Error(`Stok ${item.product.name} tidak mencukupi`);
        }
      }

      // Clear cart
      await tx.cartItem.deleteMany({
        where: { cartId: cart.id },
      });

      return newOrder;
    },
    {
      isolationLevel: 'Serializable',
      timeout: 10000,
    }
  );

  // Clear cache
  await redis.del(`cart:${userId}`);

  return getOrderById(userId, order.id);
};

export const getOrders = async (userId: string, page = 1, limit = 10) => {
  const skip = (page - 1) * limit;

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
      include: {
        items: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                slug: true,
              },
            },
          },
        },
        address: true,
        payment: {
          select: {
            status: true,
            paymentType: true,
            paidAt: true,
          },
        },
      },
    }),
    prisma.order.count({ where: { userId } }),
  ]);

  const formatted = orders.map((order) => ({
    id: order.id,
    orderNumber: order.orderNumber,
    status: order.status,
    subtotal: Number(order.subtotal),
    shippingCost: Number(order.shippingCost),
    totalAmount: Number(order.totalAmount),
    shippingMethod: order.shippingMethod,
    trackingNumber: order.trackingNumber,
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
    itemCount: order.items.length,
    items: order.items.map((item) => ({
      id: item.id,
      productName: item.productName,
      productImage: item.productImage,
      size: item.size,
      color: item.color,
      quantity: item.quantity,
      price: Number(item.priceAtPurchase),
      subtotal: Number(item.priceAtPurchase) * item.quantity,
    })),
    address: {
      recipient: order.address.recipient,
      phone: order.address.phone,
      street: order.address.street,
      city: order.address.city,
      province: order.address.province,
      postalCode: order.address.postalCode,
    },
    payment: order.payment
      ? {
          status: order.payment.status,
          paymentType: order.payment.paymentType,
          paidAt: order.payment.paidAt,
        }
      : null,
  }));

  return {
    orders: formatted,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const getOrderById = async (userId: string, orderId: string) => {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      items: {
        include: {
          product: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
        },
      },
      address: true,
      payment: true,
    },
  });

  if (!order) {
    throw new Error('Order tidak ditemukan');
  }

  if (order.userId !== userId) {
    throw new Error('Unauthorized');
  }

  return {
    id: order.id,
    orderNumber: order.orderNumber,
    status: order.status,
    subtotal: Number(order.subtotal),
    shippingCost: Number(order.shippingCost),
    discountAmount: Number(order.discountAmount),
    totalAmount: Number(order.totalAmount),
    shippingMethod: order.shippingMethod,
    trackingNumber: order.trackingNumber,
    notes: order.notes,
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
    items: order.items.map((item) => ({
      id: item.id,
      productId: item.productId,
      productName: item.productName,
      productImage: item.productImage,
      size: item.size,
      color: item.color,
      quantity: item.quantity,
      price: Number(item.priceAtPurchase),
      subtotal: Number(item.priceAtPurchase) * item.quantity,
      product: item.product,
    })),
    address: {
      recipient: order.address.recipient,
      phone: order.address.phone,
      street: order.address.street,
      district: order.address.district,
      city: order.address.city,
      province: order.address.province,
      postalCode: order.address.postalCode,
    },
    payment: order.payment
      ? {
          id: order.payment.id,
          provider: order.payment.provider,
          transactionId: order.payment.transactionId,
          paymentType: order.payment.paymentType,
          amount: Number(order.payment.amount),
          status: order.payment.status,
          snapToken: order.payment.snapToken,
          paidAt: order.payment.paidAt,
          expiredAt: order.payment.expiredAt,
        }
      : null,
  };
};

export const cancelOrder = async (userId: string, orderId: string) => {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      items: true,
      payment: true,
    },
  });

  if (!order) {
    throw new Error('Order tidak ditemukan');
  }

  if (order.userId !== userId) {
    throw new Error('Unauthorized');
  }

  if (order.status !== 'PENDING') {
    throw new Error('Order tidak dapat dibatalkan');
  }

  // Cancel order with transaction
  await prisma.$transaction(
    async (tx) => {
      // Update order status
      await tx.order.update({
        where: { id: orderId },
        data: { status: 'CANCELLED' },
      });

      // Restore stock atomically
      for (const item of order.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: { increment: item.quantity },
            sold: { decrement: item.quantity },
          },
        });
      }

      // Update payment status if exists
      if (order.payment) {
        await tx.payment.update({
          where: { id: order.payment.id },
          data: { status: 'CANCELLED' },
        });
      }
    },
    {
      isolationLevel: 'Serializable',
      timeout: 10000,
    }
  );

  return { message: 'Order berhasil dibatalkan' };
};
