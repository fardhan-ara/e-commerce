import prisma from '../../config/database.js';
import redis from '../../config/redis.js';

export interface AddToCartInput {
  userId: string;
  productId: string;
  variantId?: string;
  quantity: number;
}

export const getCart = async (userId: string) => {
  // Check cache
  const cacheKey = `cart:${userId}`;
  const cached = await redis.get(cacheKey);
  if (cached) {
    return JSON.parse(cached);
  }

  let cart = await prisma.cart.findUnique({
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

  // Create cart if not exists
  if (!cart) {
    cart = await prisma.cart.create({
      data: { userId },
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
  }

  // Format response
  const formatted = {
    id: cart.id,
    items: cart.items.map((item) => ({
      id: item.id,
      quantity: item.quantity,
      product: {
        id: item.product.id,
        name: item.product.name,
        slug: item.product.slug,
        price: Number(item.product.price),
        stock: item.product.stock,
        image: item.product.images[0]?.url || '',
      },
      variant: item.variant
        ? {
            id: item.variant.id,
            size: item.variant.size,
            color: item.variant.color,
            stock: item.variant.stock,
            price: item.variant.price ? Number(item.variant.price) : null,
          }
        : null,
      subtotal: Number(item.product.price) * item.quantity,
    })),
    total: cart.items.reduce(
      (sum, item) => sum + Number(item.product.price) * item.quantity,
      0
    ),
  };

  // Cache for 1 hour
  await redis.setex(cacheKey, 3600, JSON.stringify(formatted));

  return formatted;
};

export const addToCart = async (input: AddToCartInput) => {
  const { userId, productId, variantId, quantity } = input;

  // Validate product exists and has stock
  const product = await prisma.product.findUnique({
    where: { id: productId, isActive: true },
  });

  if (!product) {
    throw new Error('Produk tidak ditemukan');
  }

  if (product.stock < quantity) {
    throw new Error('Stok tidak mencukupi');
  }

  // Get or create cart
  let cart = await prisma.cart.findUnique({
    where: { userId },
  });

  if (!cart) {
    cart = await prisma.cart.create({
      data: { userId },
    });
  }

  // Use atomic upsert to prevent race conditions
  try {
    const cartItem = await prisma.cartItem.upsert({
      where: {
        cartId_productId_variantId: {
          cartId: cart.id,
          productId,
          variantId: variantId || null,
        },
      },
      create: {
        cartId: cart.id,
        productId,
        variantId,
        quantity,
      },
      update: {
        quantity: { increment: quantity },
      },
    });

    // Validate total quantity doesn't exceed stock
    if (cartItem.quantity > product.stock) {
      // Rollback to previous quantity
      await prisma.cartItem.update({
        where: { id: cartItem.id },
        data: { quantity: { decrement: quantity } },
      });
      throw new Error('Stok tidak mencukupi');
    }
  } catch (error: any) {
    // Handle unique constraint violation (should not happen with upsert)
    if (error.code === 'P2002') {
      throw new Error('Gagal menambahkan item ke cart, silakan coba lagi');
    }
    throw error;
  }

  // Clear cache
  await redis.del(`cart:${userId}`);

  return getCart(userId);
};

export const updateCartItem = async (userId: string, itemId: string, quantity: number) => {
  if (quantity <= 0) {
    throw new Error('Quantity harus lebih dari 0');
  }

  const cartItem = await prisma.cartItem.findUnique({
    where: { id: itemId },
    include: {
      cart: true,
      product: true,
    },
  });

  if (!cartItem) {
    throw new Error('Item tidak ditemukan');
  }

  if (cartItem.cart.userId !== userId) {
    throw new Error('Unauthorized');
  }

  if (cartItem.product.stock < quantity) {
    throw new Error('Stok tidak mencukupi');
  }

  await prisma.cartItem.update({
    where: { id: itemId },
    data: { quantity },
  });

  // Clear cache
  await redis.del(`cart:${userId}`);

  return getCart(userId);
};

export const removeCartItem = async (userId: string, itemId: string) => {
  const cartItem = await prisma.cartItem.findUnique({
    where: { id: itemId },
    include: { cart: true },
  });

  if (!cartItem) {
    throw new Error('Item tidak ditemukan');
  }

  if (cartItem.cart.userId !== userId) {
    throw new Error('Unauthorized');
  }

  await prisma.cartItem.delete({
    where: { id: itemId },
  });

  // Clear cache
  await redis.del(`cart:${userId}`);

  return getCart(userId);
};

export const clearCart = async (userId: string) => {
  const cart = await prisma.cart.findUnique({
    where: { userId },
  });

  if (!cart) {
    throw new Error('Cart tidak ditemukan');
  }

  await prisma.cartItem.deleteMany({
    where: { cartId: cart.id },
  });

  // Clear cache
  await redis.del(`cart:${userId}`);

  return { message: 'Cart berhasil dikosongkan' };
};
