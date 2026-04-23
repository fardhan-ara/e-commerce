import prisma from '../../config/database.js';

export const getDashboardStats = async () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [
    totalRevenue,
    totalOrders,
    totalProducts,
    totalUsers,
    todayOrders,
    todayRevenue,
    pendingOrders,
    lowStockProducts,
  ] = await Promise.all([
    // Total revenue (paid orders)
    prisma.order.aggregate({
      where: { status: { in: ['PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'COMPLETED'] } },
      _sum: { totalAmount: true },
    }),
    // Total orders
    prisma.order.count(),
    // Total products
    prisma.product.count({ where: { isActive: true } }),
    // Total users
    prisma.user.count({ where: { role: 'USER' } }),
    // Today orders
    prisma.order.count({
      where: { createdAt: { gte: today } },
    }),
    // Today revenue
    prisma.order.aggregate({
      where: {
        createdAt: { gte: today },
        status: { in: ['PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'COMPLETED'] },
      },
      _sum: { totalAmount: true },
    }),
    // Pending orders (need processing)
    prisma.order.count({
      where: { status: 'PAID' },
    }),
    // Low stock products (< 10)
    prisma.product.count({
      where: { stock: { lt: 10 }, isActive: true },
    }),
  ]);

  // Top selling products
  const topProducts = await prisma.product.findMany({
    where: { isActive: true },
    orderBy: { sold: 'desc' },
    take: 5,
    include: {
      category: {
        select: { name: true },
      },
      images: {
        where: { isPrimary: true },
        take: 1,
      },
    },
  });

  // Recent orders
  const recentOrders = await prisma.order.findMany({
    orderBy: { createdAt: 'desc' },
    take: 10,
    include: {
      user: {
        select: { name: true, email: true },
      },
    },
  });

  return {
    stats: {
      totalRevenue: Number(totalRevenue._sum.totalAmount || 0),
      totalOrders,
      totalProducts,
      totalUsers,
      todayOrders,
      todayRevenue: Number(todayRevenue._sum.totalAmount || 0),
      pendingOrders,
      lowStockProducts,
    },
    topProducts: topProducts.map((p) => ({
      id: p.id,
      name: p.name,
      sold: p.sold,
      stock: p.stock,
      price: Number(p.price),
      category: p.category?.name,
      image: p.images[0]?.url,
    })),
    recentOrders: recentOrders.map((o) => ({
      id: o.id,
      orderNumber: o.orderNumber,
      status: o.status,
      totalAmount: Number(o.totalAmount),
      customerName: o.user.name,
      customerEmail: o.user.email,
      createdAt: o.createdAt,
    })),
  };
};

export const getAllOrders = async (status?: string, page = 1, limit = 20) => {
  const skip = (page - 1) * limit;

  const where: any = {};
  if (status) {
    where.status = status;
  }

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
        items: {
          select: { id: true, productName: true, quantity: true },
        },
        payment: {
          select: { status: true, paymentType: true },
        },
      },
    }),
    prisma.order.count({ where }),
  ]);

  return {
    orders: orders.map((o) => ({
      id: o.id,
      orderNumber: o.orderNumber,
      status: o.status,
      totalAmount: Number(o.totalAmount),
      shippingMethod: o.shippingMethod,
      trackingNumber: o.trackingNumber,
      createdAt: o.createdAt,
      customer: {
        id: o.user.id,
        name: o.user.name,
        email: o.user.email,
      },
      itemCount: o.items.length,
      payment: o.payment,
    })),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const updateOrderStatus = async (
  orderId: string,
  status: string,
  trackingNumber?: string
) => {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
  });

  if (!order) {
    throw new Error('Order tidak ditemukan');
  }

  const validStatuses = [
    'PENDING',
    'PAID',
    'PROCESSING',
    'SHIPPED',
    'DELIVERED',
    'COMPLETED',
    'CANCELLED',
  ];

  if (!validStatuses.includes(status)) {
    throw new Error('Status tidak valid');
  }

  const updated = await prisma.order.update({
    where: { id: orderId },
    data: {
      status,
      trackingNumber: trackingNumber || order.trackingNumber,
    },
  });

  return {
    id: updated.id,
    orderNumber: updated.orderNumber,
    status: updated.status,
    trackingNumber: updated.trackingNumber,
  };
};

export const getAllProducts = async (page = 1, limit = 20) => {
  const skip = (page - 1) * limit;

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
      include: {
        category: {
          select: { name: true },
        },
        images: {
          where: { isPrimary: true },
          take: 1,
        },
      },
    }),
    prisma.product.count(),
  ]);

  return {
    products: products.map((p) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      price: Number(p.price),
      stock: p.stock,
      sold: p.sold,
      rating: p.rating,
      category: p.category?.name,
      image: p.images[0]?.url,
      isActive: p.isActive,
      createdAt: p.createdAt,
    })),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const deleteProduct = async (productId: string) => {
  const product = await prisma.product.findUnique({
    where: { id: productId },
  });

  if (!product) {
    throw new Error('Produk tidak ditemukan');
  }

  // Soft delete
  await prisma.product.update({
    where: { id: productId },
    data: { isActive: false },
  });

  return { message: 'Produk berhasil dihapus' };
};

export const getAllUsers = async (page = 1, limit = 20) => {
  const skip = (page - 1) * limit;

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where: { role: 'USER' },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        isActive: true,
        createdAt: true,
        _count: {
          select: { orders: true },
        },
      },
    }),
    prisma.user.count({ where: { role: 'USER' } }),
  ]);

  return {
    users: users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      phone: u.phone,
      isActive: u.isActive,
      orderCount: u._count.orders,
      createdAt: u.createdAt,
    })),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};
