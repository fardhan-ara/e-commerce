# 🚀 Quick Start Guide

## Prerequisites

Install terlebih dahulu:
- ✅ Node.js v18+ → https://nodejs.org
- ✅ PostgreSQL v14+ → https://www.postgresql.org/download
- ✅ Redis → https://redis.io/download

## Setup Backend (5 menit)

```bash
# 1. Masuk ke folder backend
cd backend

# 2. Install dependencies
npm install

# 3. Copy environment file
cp .env.example .env

# 4. Edit .env - sesuaikan DATABASE_URL dengan PostgreSQL Anda
# DATABASE_URL="postgresql://postgres:password@localhost:5432/ecommerce_db"

# 5. Buat database di PostgreSQL
# Buka pgAdmin atau psql, lalu:
# CREATE DATABASE ecommerce_db;

# 6. Generate Prisma Client & Run Migrations
npm run prisma:generate
npm run prisma:migrate

# 7. Seed data awal (optional)
npm run prisma:seed

# 8. Start server
npm run dev
```

✅ Backend running di `http://localhost:5000`

## Setup Frontend (2 menit)

```bash
# 1. Kembali ke root folder
cd ..

# 2. Install dependencies (jika belum)
npm install

# 3. Start dev server
npm run dev
```

✅ Frontend running di `http://localhost:5173`

## Test API

### 1. Health Check
```bash
curl http://localhost:5000/health
```

### 2. Register User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "password123"
  }'
```

### 3. Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

## Test Accounts (Setelah Seed)

```
Admin:
📧 admin@ecommerce.com
🔑 admin123

User:
📧 user@example.com
🔑 user123
```

## Prisma Studio (Database GUI)

```bash
cd backend
npm run prisma:studio
```

Buka `http://localhost:5555` untuk melihat data di database.

## Troubleshooting

### ❌ Cannot connect to database
- Pastikan PostgreSQL running
- Cek DATABASE_URL di `.env`
- Pastikan database `ecommerce_db` sudah dibuat

### ❌ Redis connection failed
- Pastikan Redis running
- Windows: jalankan `redis-server.exe`
- Linux/Mac: `sudo service redis-server start`

### ❌ Port already in use
- Ganti PORT di `.env` (default: 5000)
- Atau kill process yang pakai port tersebut

## Next Steps

✅ **Fase 1 DONE**: Backend foundation + Auth API

🔄 **Fase 2 Next**: Products API
- Buat products endpoints
- Sambungkan frontend ke backend
- Ganti mockData dengan real API

## Dokumentasi Lengkap

📖 [ARCHITECTURE.md](./ARCHITECTURE.md) - Arsitektur lengkap
📖 [backend/SETUP.md](./backend/SETUP.md) - Setup detail backend
📖 [backend/README.md](./backend/README.md) - Backend documentation
📖 [backend/api.http](./backend/api.http) - API testing

## Struktur Project

```
E-commerce-website/
├── frontend/              → React app (sudah ada)
├── backend/              → Express API (baru dibuat)
│   ├── src/
│   │   ├── config/       → Database, Redis, Midtrans
│   │   ├── middleware/   → Auth, Role, Rate Limit
│   │   ├── modules/
│   │   │   └── auth/     → ✅ Register, Login, Logout
│   │   └── utils/        → JWT, Hash
│   ├── prisma/
│   │   ├── schema.prisma → Database schema
│   │   └── seed.ts       → Data awal
│   └── .env              → Configuration
└── ARCHITECTURE.md       → Dokumentasi lengkap
```

## Commands Cheat Sheet

### Backend
```bash
npm run dev              # Run dev server
npm run build            # Build untuk production
npm run prisma:generate  # Generate Prisma Client
npm run prisma:migrate   # Run migrations
npm run prisma:studio    # Open database GUI
npm run prisma:seed      # Seed data
```

### Frontend
```bash
npm run dev              # Run dev server
npm run build            # Build untuk production
```

## Support

Jika ada masalah, cek:
1. [ARCHITECTURE.md](./ARCHITECTURE.md) untuk overview
2. [backend/SETUP.md](./backend/SETUP.md) untuk troubleshooting
3. Pastikan semua prerequisites terinstall
4. Pastikan PostgreSQL dan Redis running

---

**Status**: ✅ Fase 1 Complete - Auth API Ready!
**Next**: 🔄 Fase 2 - Products API
