# Setup Backend - Panduan Lengkap

## Prerequisites

Pastikan sudah terinstall:
- Node.js v18+ (https://nodejs.org)
- PostgreSQL v14+ (https://www.postgresql.org/download/)
- Redis (https://redis.io/download)

## Step-by-Step Setup

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Setup PostgreSQL Database

**Windows:**
1. Download PostgreSQL dari https://www.postgresql.org/download/windows/
2. Install dengan default settings
3. Buka pgAdmin atau psql
4. Buat database baru:

```sql
CREATE DATABASE ecommerce_db;
```

**Linux/Mac:**
```bash
# Install PostgreSQL
sudo apt install postgresql postgresql-contrib  # Ubuntu
brew install postgresql                         # macOS

# Start service
sudo service postgresql start  # Ubuntu
brew services start postgresql # macOS

# Buat database
sudo -u postgres psql
CREATE DATABASE ecommerce_db;
\q
```

### 3. Setup Redis

**Windows:**
1. Download dari https://github.com/microsoftarchive/redis/releases
2. Extract dan jalankan `redis-server.exe`

**Linux:**
```bash
sudo apt install redis-server
sudo service redis-server start
```

**macOS:**
```bash
brew install redis
brew services start redis
```

**Cek Redis running:**
```bash
redis-cli ping
# Response: PONG
```

### 4. Configure Environment Variables

Copy `.env.example` ke `.env`:
```bash
cp .env.example .env
```

Edit `.env` sesuai konfigurasi Anda:
```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/ecommerce_db?schema=public"
REDIS_HOST="localhost"
REDIS_PORT=6379
JWT_SECRET="ganti-dengan-random-string-panjang"
JWT_REFRESH_SECRET="ganti-dengan-random-string-lain"
PORT=5000
FRONTEND_URL="http://localhost:5173"
```

**Generate JWT Secret:**
```bash
# Di terminal
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### 5. Setup Database Schema

```bash
# Generate Prisma Client
npm run prisma:generate

# Run migrations (buat tabel)
npm run prisma:migrate

# Seed data awal (optional)
npm run prisma:seed
```

### 6. Run Development Server

```bash
npm run dev
```

Server akan running di `http://localhost:5000`

### 7. Test API

**Health Check:**
```bash
curl http://localhost:5000/health
```

**Register User:**
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "password123"
  }'
```

**Login:**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

## Prisma Studio (Database GUI)

Buka Prisma Studio untuk melihat data di database:
```bash
npm run prisma:studio
```

Akan terbuka di `http://localhost:5555`

## Troubleshooting

### Error: Cannot connect to database

**Cek PostgreSQL running:**
```bash
# Windows
# Buka Services → cari PostgreSQL → pastikan Running

# Linux
sudo service postgresql status

# macOS
brew services list
```

**Cek connection string di .env:**
```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE"
```

### Error: Redis connection failed

**Cek Redis running:**
```bash
redis-cli ping
# Harus return: PONG
```

**Windows:** Pastikan `redis-server.exe` running

### Error: Port 5000 already in use

**Cari process yang pakai port:**
```bash
# Windows
netstat -ano | findstr :5000

# Linux/Mac
lsof -i :5000
```

**Kill process atau ganti PORT di .env**

### Error: Prisma Client not generated

```bash
npm run prisma:generate
```

### Reset Database (HATI-HATI: Hapus semua data)

```bash
# Drop dan recreate database
npx prisma migrate reset

# Seed ulang
npm run prisma:seed
```

## Development Tools

**VS Code Extensions (Recommended):**
- Prisma (prisma.prisma)
- ESLint
- Prettier
- REST Client (untuk test API)

## Next Steps

Setelah backend running:
1. Test semua endpoint auth
2. Lanjut ke Fase 2: Products API
3. Integrasikan dengan frontend

## Akun Test (Setelah Seed)

```
Admin:
Email: admin@ecommerce.com
Password: admin123

User:
Email: user@example.com
Password: user123
```
