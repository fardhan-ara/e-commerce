# Setup Fase 2 - Products & Cart API

## Backend Setup (Sudah Jalan)

Backend sudah include Products & Cart API. Tidak perlu setup tambahan.

## Frontend Setup

### 1. Install Axios

```bash
# Di root folder (bukan di backend)
npm install axios
```

### 2. Environment Variable

File `.env` sudah dibuat dengan content:
```env
VITE_API_URL=http://localhost:5000/api
```

### 3. Test Backend API

Pastikan backend running:
```bash
cd backend
npm run dev
```

Test products endpoint:
```bash
curl http://localhost:5000/api/products
```

Harusnya return list produk dari database.

### 4. Test Cart API

Login dulu untuk dapat token:
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"user123"}'
```

Copy `accessToken` dari response, lalu test cart:
```bash
curl http://localhost:5000/api/cart \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN_HERE"
```

## Frontend Integration (Optional - Fase 3)

Service layer sudah siap di `src/app/services/`. Untuk menggunakannya:

### Example: Get Products
```typescript
import { productsService } from './services/productsService';

// Di HomePage atau component lain
const { products, pagination } = await productsService.getProducts({
  search: 'headphone',
  sortBy: 'price-asc',
  page: 1,
  limit: 12
});
```

### Example: Add to Cart
```typescript
import { cartService } from './services/cartService';

// Setelah user login
const cart = await cartService.addToCart({
  productId: 'uuid-here',
  quantity: 1
});
```

### Example: Login
```typescript
import { authService } from './services/authService';

const result = await authService.login({
  email: 'user@example.com',
  password: 'user123'
});

// Simpan tokens
localStorage.setItem('accessToken', result.accessToken);
localStorage.setItem('refreshToken', result.refreshToken);
```

## API Endpoints Available

### Products (Public)
- `GET /api/products` - List produk
- `GET /api/products/:id` - Detail produk
- `GET /api/products/categories` - List kategori
- `GET /api/products/category/:slug` - Produk per kategori

### Cart (Protected - Need Login)
- `GET /api/cart` - Get cart
- `POST /api/cart/items` - Add to cart
- `PUT /api/cart/items/:id` - Update quantity
- `DELETE /api/cart/items/:id` - Remove item
- `DELETE /api/cart` - Clear cart

### Auth
- `POST /api/auth/register` - Register
- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout
- `POST /api/auth/refresh` - Refresh token
- `GET /api/auth/me` - Get current user

## Testing dengan VS Code REST Client

Buka file `backend/api.http` dan test semua endpoint dengan mudah.

## Troubleshooting

### CORS Error
Pastikan backend `.env` punya:
```env
FRONTEND_URL="http://localhost:5173"
```

### 401 Unauthorized
Token expired atau tidak valid. Login ulang untuk dapat token baru.

### Cannot connect to backend
Pastikan backend running di `http://localhost:5000`

## Next Steps

✅ Fase 1: Auth API
✅ Fase 2: Products & Cart API
🔄 Fase 3: Orders & Payments API + Frontend Integration

Mau lanjut ke Fase 3 atau mau integrate frontend dulu?
