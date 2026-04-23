# E-Commerce Full Stack - Dokumentasi Arsitektur

## 📋 Overview

Aplikasi E-Commerce full-stack dengan fitur lengkap: autentikasi, manajemen produk, keranjang belanja, checkout, pembayaran, dan admin dashboard.

## 🏗️ Arsitektur

```
E-commerce-website/
├── frontend/          → React + TypeScript + Vite
│   ├── src/
│   │   ├── app/
│   │   │   ├── components/    → Komponen UI
│   │   │   ├── context/       → State management (Context API)
│   │   │   ├── pages/         → Halaman aplikasi
│   │   │   ├── services/      → API calls (akan dibuat)
│   │   │   └── data/          → Mock data (akan diganti API)
│   │   └── styles/
│   └── package.json
│
└── backend/           → Node.js + Express + TypeScript
    ├── src/
    │   ├── config/           → Database, Redis, Midtrans
    │   ├── middleware/       → Auth, Role, Rate Limit
    │   ├── modules/
    │   │   ├── auth/         → ✅ DONE
    │   │   ├── products/     → 🔄 Next
    │   │   ├── cart/         → 🔄 Next
    │   │   ├── orders/       → 🔄 Next
    │   │   ├── payments/     → 🔄 Next
    │   │   └── admin/        → 🔄 Next
    │   └── utils/
    ├── prisma/
    │   ├── schema.prisma     → Database schema
    │   └── seed.ts           → Data awal
    └── package.json
```

## 🛠️ Tech Stack

### Frontend
- **Framework**: React 18 + TypeScript
- **Build Tool**: Vite
- **Routing**: React Router v7
- **Styling**: Tailwind CSS
- **UI Components**: Radix UI + shadcn/ui
- **State**: Context API
- **HTTP Client**: Axios (akan ditambahkan)

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Cache**: Redis
- **Auth**: JWT (jsonwebtoken)
- **Validation**: Zod
- **Payment**: Midtrans

## 📊 Database Schema

### Users & Auth
- `users` - Data user (id, name, email, password, role)
- `refresh_tokens` - JWT refresh tokens
- `addresses` - Alamat pengiriman user

### Products
- `categories` - Kategori produk
- `products` - Data produk
- `product_images` - Gambar produk (multiple)
- `product_variants` - Varian (size, color, stock)

### Shopping
- `carts` - Keranjang belanja
- `cart_items` - Item di cart

### Orders
- `orders` - Pesanan
- `order_items` - Item dalam pesanan
- `payments` - Data pembayaran
- `reviews` - Review produk

### Promo
- `vouchers` - Kode voucher diskon

## 🔐 Authentication Flow

```
1. User Register
   → POST /api/auth/register
   → Hash password (bcrypt)
   → Simpan ke database
   → Generate JWT access + refresh token
   → Return tokens + user data

2. User Login
   → POST /api/auth/login
   → Validasi email & password
   → Generate tokens
   → Cache user di Redis (1 jam)
   → Return tokens + user data

3. Access Protected Route
   → Frontend kirim request dengan header:
     Authorization: Bearer {accessToken}
   → Backend verify token
   → Jika valid, lanjut
   → Jika expired, frontend refresh token

4. Refresh Token
   → POST /api/auth/refresh
   → Verify refresh token
   → Generate access token baru
   → Return new access token

5. Logout
   → POST /api/auth/logout
   → Hapus refresh token dari database
   → Hapus cache user dari Redis
```

## 🛒 Shopping Flow

```
1. Browse Products
   → GET /api/products
   → Filter by category, search, sort
   → Pagination

2. View Product Detail
   → GET /api/products/:id
   → Lihat gambar, deskripsi, varian, review

3. Add to Cart
   → POST /api/cart/items
   → Pilih varian (size, color)
   → Set quantity
   → Cek stock availability

4. View Cart
   → GET /api/cart
   → List semua item
   → Calculate subtotal

5. Checkout
   → POST /api/orders
   → Pilih alamat pengiriman
   → Pilih metode pengiriman (JNE/JNT/SiCepat)
   → Calculate ongkir
   → Create order (status: pending)
   → Kurangi stock produk

6. Payment
   → POST /api/payments/create
   → Request ke Midtrans API
   → Get snap_token
   → Frontend buka Midtrans Snap popup
   → User bayar

7. Payment Callback
   → Midtrans kirim webhook
   → POST /api/payments/webhook
   → Verify signature
   → Update payment status
   → Update order status (pending → paid)

8. Order Processing
   → Admin update status (paid → processing → shipped)
   → Input nomor resi
   → User bisa track pesanan

9. Order Complete
   → Status: delivered → completed
   → User bisa review produk
```

## 🚀 Setup & Run

### Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Setup .env
cp .env.example .env
# Edit .env sesuai konfigurasi

# Generate Prisma Client
npm run prisma:generate

# Run migrations
npm run prisma:migrate

# Seed data
npm run prisma:seed

# Run dev server
npm run dev
```

Server running di `http://localhost:5000`

### Frontend Setup

```bash
cd ..  # kembali ke root

# Install dependencies
npm install

# Run dev server
npm run dev
```

App running di `http://localhost:5173`

## 📝 API Endpoints

### ✅ Auth (DONE)
- `POST /api/auth/register` - Register user baru
- `POST /api/auth/login` - Login
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/logout` - Logout
- `GET /api/auth/me` - Get current user

### 🔄 Products (Next)
- `GET /api/products` - List produk
- `GET /api/products/:id` - Detail produk
- `GET /api/categories` - List kategori

### 🔄 Cart (Next)
- `GET /api/cart` - Get cart
- `POST /api/cart/items` - Add item
- `PUT /api/cart/items/:id` - Update qty
- `DELETE /api/cart/items/:id` - Remove item

### 🔄 Orders (Next)
- `POST /api/orders` - Create order
- `GET /api/orders` - List orders
- `GET /api/orders/:id` - Order detail
- `PUT /api/orders/:id/cancel` - Cancel order

### 🔄 Payments (Next)
- `POST /api/payments/create` - Create payment
- `POST /api/payments/webhook` - Midtrans callback
- `GET /api/payments/:orderId` - Check status

### 🔄 Admin (Next)
- `GET /api/admin/dashboard` - Statistik
- `GET /api/admin/products` - Manage products
- `POST /api/admin/products` - Add product
- `PUT /api/admin/products/:id` - Edit product
- `DELETE /api/admin/products/:id` - Delete product
- `GET /api/admin/orders` - Manage orders
- `PUT /api/admin/orders/:id/status` - Update status

## 🔒 Security

✅ Password hashing (bcrypt, 12 rounds)
✅ JWT access token (expire 15 menit)
✅ Refresh token (expire 7 hari)
✅ Rate limiting (5 login/menit, 100 API/15 menit)
✅ Input validation (Zod)
✅ CORS protection
✅ SQL injection prevention (Prisma parameterized queries)
✅ Redis caching untuk performa

## 📈 Development Roadmap

### ✅ Fase 1 - Backend Foundation (DONE)
- [x] Setup Express + TypeScript
- [x] Setup PostgreSQL + Prisma
- [x] Setup Redis
- [x] Auth API (register, login, refresh, logout)
- [x] JWT middleware
- [x] Rate limiting
- [x] Error handling
- [x] Database seed

### ✅ Fase 2 - Products & Cart API (DONE)
- [x] Products CRUD
- [x] Categories API
- [x] Product images
- [x] Product variants
- [x] Search & filter
- [x] Pagination
- [x] Cart API
- [x] Frontend service layer

### ✅ Fase 3 - Orders, Payments & Admin (DONE)
- [x] Addresses API
- [x] Orders API
- [x] Midtrans payment integration
- [x] Payment webhook
- [x] Admin dashboard API
- [x] Order management
- [x] Product management
- [x] User management

### 🔄 Fase 4 - Frontend Integration (Next)
- [ ] Connect AuthContext to API
- [ ] Connect HomePage to Products API
- [ ] Connect CartContext to Cart API
- [ ] Update CheckoutPage with real API
- [ ] Integrate Midtrans Snap
- [ ] Order tracking page
- [ ] Admin dashboard with real data

### 🔄 Fase 5 - Additional Features
- [ ] Reviews & ratings
- [ ] Voucher system
- [ ] Email notifications
- [ ] Shipping integration (RajaOngkir)
- [ ] Image upload (Cloudinary/S3)

## 🧪 Testing

### Test Accounts (After Seed)

```
Admin:
Email: admin@ecommerce.com
Password: admin123

User:
Email: user@example.com
Password: user123
```

### Test API

Gunakan file `backend/api.http` dengan VS Code REST Client extension.

## 📚 Documentation

- [Backend Setup Guide](./backend/SETUP.md)
- [Backend README](./backend/README.md)
- [API Testing](./backend/api.http)
- [Prisma Schema](./backend/prisma/schema.prisma)

## 🤝 Contributing

1. Buat branch baru untuk fitur
2. Commit dengan message yang jelas
3. Test sebelum push
4. Create pull request

## 📄 License

ISC
