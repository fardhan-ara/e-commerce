# E-Commerce Backend API

Backend API untuk aplikasi E-Commerce menggunakan Node.js, Express, TypeScript, Prisma, dan PostgreSQL.

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Cache**: Redis
- **Auth**: JWT (jsonwebtoken)
- **Payment**: Midtrans
- **Validation**: Zod

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Setup Environment Variables

Copy `.env.example` ke `.env` dan sesuaikan:

```bash
cp .env.example .env
```

Edit `.env`:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/ecommerce_db"
REDIS_HOST="localhost"
REDIS_PORT=6379
JWT_SECRET="your-secret-key"
JWT_REFRESH_SECRET="your-refresh-secret"
PORT=5000
FRONTEND_URL="http://localhost:5173"
```

### 3. Setup Database

Pastikan PostgreSQL sudah running, lalu:

```bash
# Generate Prisma Client
npm run prisma:generate

# Run migration
npm run prisma:migrate

# (Optional) Open Prisma Studio
npm run prisma:studio
```

### 4. Setup Redis

Pastikan Redis sudah running di localhost:6379

**Windows**: Download dari https://github.com/microsoftarchive/redis/releases
**Linux/Mac**: 
```bash
sudo apt install redis-server  # Ubuntu
brew install redis             # macOS
```

### 5. Run Development Server

```bash
npm run dev
```

Server akan berjalan di `http://localhost:5000`

## API Endpoints

### Authentication

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/register` | Register user baru | ❌ |
| POST | `/api/auth/login` | Login user | ❌ |
| POST | `/api/auth/refresh` | Refresh access token | ❌ |
| POST | `/api/auth/logout` | Logout user | ✅ |
| GET | `/api/auth/me` | Get user profile | ✅ |

### Register Request

```json
POST /api/auth/register
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "phone": "081234567890"
}
```

### Login Request

```json
POST /api/auth/login
{
  "email": "john@example.com",
  "password": "password123"
}
```

### Response Format

**Success:**
```json
{
  "message": "Login berhasil",
  "data": {
    "user": {
      "id": "uuid",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "user"
    },
    "accessToken": "eyJhbGc...",
    "refreshToken": "eyJhbGc..."
  }
}
```

**Error:**
```json
{
  "error": "Email atau password salah"
}
```

## Database Schema

Lihat `prisma/schema.prisma` untuk detail lengkap.

**Main Tables:**
- `users` - Data user
- `products` - Data produk
- `categories` - Kategori produk
- `carts` - Keranjang belanja
- `orders` - Pesanan
- `payments` - Pembayaran
- `reviews` - Review produk

## Security Features

✅ Password hashing dengan bcrypt (12 rounds)
✅ JWT access token (expire 15 menit)
✅ Refresh token (expire 7 hari)
✅ Rate limiting (5 login attempts per menit)
✅ Input validation dengan Zod
✅ CORS protection
✅ Redis caching untuk performa

## Development

```bash
# Run dev server dengan hot reload
npm run dev

# Build untuk production
npm run build

# Run production
npm start

# Generate Prisma Client
npm run prisma:generate

# Create migration
npm run prisma:migrate

# Open Prisma Studio
npm run prisma:studio
```

## Next Steps

- [ ] Implementasi Products API
- [ ] Implementasi Cart API
- [ ] Implementasi Orders API
- [ ] Implementasi Payments API (Midtrans)
- [ ] Implementasi Admin API
- [ ] Implementasi Reviews API
- [ ] Upload gambar produk (AWS S3 / Cloudinary)
- [ ] Email notification
- [ ] Shipping integration (RajaOngkir)

## Troubleshooting

**Error: Cannot connect to database**
- Pastikan PostgreSQL running
- Cek DATABASE_URL di .env

**Error: Redis connection failed**
- Pastikan Redis running
- Cek REDIS_HOST dan REDIS_PORT di .env

**Error: Port already in use**
- Ubah PORT di .env atau kill process yang menggunakan port tersebut
