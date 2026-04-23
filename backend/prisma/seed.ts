import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@ecommerce.com' },
    update: {},
    create: {
      name: 'Admin',
      email: 'admin@ecommerce.com',
      password: adminPassword,
      role: 'admin',
      phone: '081234567890',
    },
  });

  // Create test user
  const userPassword = await bcrypt.hash('user123', 12);
  const user = await prisma.user.upsert({
    where: { email: 'user@example.com' },
    update: {},
    create: {
      name: 'Test User',
      email: 'user@example.com',
      password: userPassword,
      phone: '081234567891',
    },
  });

  // Create cart for users
  await prisma.cart.upsert({
    where: { userId: admin.id },
    update: {},
    create: { userId: admin.id },
  });

  await prisma.cart.upsert({
    where: { userId: user.id },
    update: {},
    create: { userId: user.id },
  });

  // Create categories
  const electronics = await prisma.category.upsert({
    where: { slug: 'electronics' },
    update: {},
    create: {
      name: 'Electronics',
      slug: 'electronics',
    },
  });

  const fashion = await prisma.category.upsert({
    where: { slug: 'fashion' },
    update: {},
    create: {
      name: 'Fashion',
      slug: 'fashion',
    },
  });

  const furniture = await prisma.category.upsert({
    where: { slug: 'furniture' },
    update: {},
    create: {
      name: 'Furniture',
      slug: 'furniture',
    },
  });

  const home = await prisma.category.upsert({
    where: { slug: 'home' },
    update: {},
    create: {
      name: 'Home',
      slug: 'home',
    },
  });

  // Create products
  const products = [
    {
      name: 'Premium Wireless Headphones',
      slug: 'premium-wireless-headphones',
      description: 'Experience crystal-clear sound with active noise cancellation. Premium comfort for all-day wear.',
      price: BigInt(299000),
      originalPrice: BigInt(499000),
      discount: 40,
      stock: 156,
      sold: 5678,
      rating: 4.8,
      reviewCount: 1234,
      categoryId: electronics.id,
      images: [
        { url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80', isPrimary: true, sortOrder: 0 },
        { url: 'https://images.unsplash.com/photo-1484704849700-f032a568e944?w=800&q=80', isPrimary: false, sortOrder: 1 },
      ],
      variants: [
        { color: 'Black', stock: 50 },
        { color: 'White', stock: 56 },
        { color: 'Silver', stock: 50 },
      ],
    },
    {
      name: 'Minimalist Leather Backpack',
      slug: 'minimalist-leather-backpack',
      description: 'Handcrafted genuine leather backpack with modern design. Perfect for work and travel.',
      price: BigInt(450000),
      stock: 89,
      sold: 3421,
      rating: 4.9,
      reviewCount: 892,
      categoryId: fashion.id,
      images: [
        { url: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80', isPrimary: true, sortOrder: 0 },
      ],
      variants: [
        { color: 'Brown', stock: 30 },
        { color: 'Black', stock: 30 },
        { color: 'Tan', stock: 29 },
      ],
    },
    {
      name: 'Smart Fitness Watch',
      slug: 'smart-fitness-watch',
      description: 'Track your fitness goals with advanced health monitoring and GPS.',
      price: BigInt(1299000),
      originalPrice: BigInt(1799000),
      discount: 28,
      stock: 234,
      sold: 8934,
      rating: 4.7,
      reviewCount: 2156,
      categoryId: electronics.id,
      images: [
        { url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80', isPrimary: true, sortOrder: 0 },
      ],
      variants: [
        { color: 'Black', stock: 80 },
        { color: 'Rose Gold', stock: 77 },
        { color: 'Silver', stock: 77 },
      ],
    },
    {
      name: 'Modern Office Chair',
      slug: 'modern-office-chair',
      description: 'Ergonomic design with lumbar support for maximum comfort during long work hours.',
      price: BigInt(1899000),
      stock: 45,
      sold: 2341,
      rating: 4.6,
      reviewCount: 567,
      categoryId: furniture.id,
      images: [
        { url: 'https://images.unsplash.com/photo-1580480055273-228ff5388ef8?w=800&q=80', isPrimary: true, sortOrder: 0 },
      ],
      variants: [
        { color: 'Black', stock: 25 },
        { color: 'Gray', stock: 20 },
      ],
    },
    {
      name: 'Ceramic Coffee Mug Set',
      slug: 'ceramic-coffee-mug-set',
      description: 'Set of 4 handmade ceramic mugs with modern minimalist design.',
      price: BigInt(149000),
      stock: 389,
      sold: 12456,
      rating: 4.9,
      reviewCount: 1876,
      categoryId: home.id,
      images: [
        { url: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=800&q=80', isPrimary: true, sortOrder: 0 },
      ],
      variants: [
        { color: 'White', stock: 130 },
        { color: 'Black', stock: 130 },
        { color: 'Beige', stock: 129 },
      ],
    },
  ];

  for (const productData of products) {
    const { images, variants, ...productInfo } = productData;

    const product = await prisma.product.upsert({
      where: { slug: productInfo.slug },
      update: {},
      create: productInfo,
    });

    // Create images
    for (const image of images) {
      await prisma.productImage.upsert({
        where: { id: `${product.id}-${image.sortOrder}` },
        update: {},
        create: {
          id: `${product.id}-${image.sortOrder}`,
          productId: product.id,
          ...image,
        },
      });
    }

    // Create variants
    for (const variant of variants) {
      await prisma.productVariant.create({
        data: {
          productId: product.id,
          ...variant,
        },
      });
    }
  }

  console.log('✅ Seeding completed!');
  console.log('\n📝 Test Accounts:');
  console.log('Admin: admin@ecommerce.com / admin123');
  console.log('User: user@example.com / user123');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
