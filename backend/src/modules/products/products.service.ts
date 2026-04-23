import prisma from '../../config/database.js';
import redis from '../../config/redis.js';

export interface ProductFilter {
  search?: string;
  categoryId?: string;
  minPrice?: number;
  maxPrice?: number;
  sortBy?: 'newest' | 'price-asc' | 'price-desc' | 'popular' | 'rating';
  page?: number;
  limit?: number;
}

export const getProducts = async (filter: ProductFilter) => {
  const {
    search,
    categoryId,
    minPrice,
    maxPrice,
    sortBy = 'newest',
    page = 1,
    limit = 12,
  } = filter;

  const skip = (page - 1) * limit;

  // Build where clause
  const where: any = {
    isActive: true,
  };

  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { description: { contains: search, mode: 'insensitive' } },
    ];
  }

  if (categoryId) {
    where.categoryId = categoryId;
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    where.price = {};
    if (minPrice !== undefined) where.price.gte = BigInt(minPrice);
    if (maxPrice !== undefined) where.price.lte = BigInt(maxPrice);
  }

  // Build orderBy
  let orderBy: any = {};
  switch (sortBy) {
    case 'price-asc':
      orderBy = { price: 'asc' };
      break;
    case 'price-desc':
      orderBy = { price: 'desc' };
      break;
    case 'popular':
      orderBy = { sold: 'desc' };
      break;
    case 'rating':
      orderBy = { rating: 'desc' };
      break;
    default:
      orderBy = { createdAt: 'desc' };
  }

  // Get total count
  const total = await prisma.product.count({ where });

  // Get products
  const products = await prisma.product.findMany({
    where,
    orderBy,
    skip,
    take: limit,
    include: {
      category: {
        select: {
          id: true,
          name: true,
          slug: true,
        },
      },
      images: {
        where: { isPrimary: true },
        take: 1,
      },
    },
  });

  // Convert BigInt to number for JSON
  const productsFormatted = products.map((p) => ({
    ...p,
    price: Number(p.price),
    originalPrice: p.originalPrice ? Number(p.originalPrice) : null,
    images: p.images.map((img) => img.url),
  }));

  return {
    products: productsFormatted,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const getProductById = async (id: string) => {
  // Check cache first
  const cacheKey = `product:${id}`;
  const cached = await redis.get(cacheKey);
  if (cached) {
    return JSON.parse(cached);
  }

  const product = await prisma.product.findUnique({
    where: { id, isActive: true },
    include: {
      category: {
        select: {
          id: true,
          name: true,
          slug: true,
        },
      },
      images: {
        orderBy: { sortOrder: 'asc' },
      },
      variants: true,
      reviews: {
        where: { isVisible: true },
        orderBy: { createdAt: 'desc' },
        take: 10,
        include: {
          user: {
            select: {
              id: true,
              name: true,
              avatarUrl: true,
            },
          },
        },
      },
    },
  });

  if (!product) {
    throw new Error('Produk tidak ditemukan');
  }

  // Format response
  const formatted = {
    ...product,
    price: Number(product.price),
    originalPrice: product.originalPrice ? Number(product.originalPrice) : null,
    images: product.images.map((img) => img.url),
    variants: product.variants.map((v) => ({
      ...v,
      price: v.price ? Number(v.price) : null,
    })),
    reviews: product.reviews.map((r) => ({
      id: r.id,
      rating: r.rating,
      comment: r.comment,
      images: r.images,
      createdAt: r.createdAt,
      user: r.user,
    })),
  };

  // Cache for 10 minutes
  await redis.setex(cacheKey, 600, JSON.stringify(formatted));

  return formatted;
};

export const getProductBySlug = async (slug: string) => {
  const product = await prisma.product.findUnique({
    where: { slug, isActive: true },
    include: {
      category: {
        select: {
          id: true,
          name: true,
          slug: true,
        },
      },
      images: {
        orderBy: { sortOrder: 'asc' },
      },
      variants: true,
    },
  });

  if (!product) {
    throw new Error('Produk tidak ditemukan');
  }

  return {
    ...product,
    price: Number(product.price),
    originalPrice: product.originalPrice ? Number(product.originalPrice) : null,
    images: product.images.map((img) => img.url),
    variants: product.variants.map((v) => ({
      ...v,
      price: v.price ? Number(v.price) : null,
    })),
  };
};

export const getCategories = async () => {
  const cacheKey = 'categories:all';
  const cached = await redis.get(cacheKey);
  if (cached) {
    return JSON.parse(cached);
  }

  const categories = await prisma.category.findMany({
    include: {
      _count: {
        select: { products: true },
      },
    },
  });

  const formatted = categories.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    productCount: c._count.products,
  }));

  // Cache for 1 hour
  await redis.setex(cacheKey, 3600, JSON.stringify(formatted));

  return formatted;
};

export const getProductsByCategory = async (categorySlug: string, page = 1, limit = 12) => {
  const category = await prisma.category.findUnique({
    where: { slug: categorySlug },
  });

  if (!category) {
    throw new Error('Kategori tidak ditemukan');
  }

  return getProducts({
    categoryId: category.id,
    page,
    limit,
  });
};
