# ✅ FASE 2 COMPLETE - Products & Cart API

## Yang Sudah Dibuat

### 🔧 Backend API

#### 1. Products Module
```
backend/src/modules/products/
├── products.service.ts    ✅ Business logic
├── products.controller.ts ✅ HTTP handlers
└── products.routes.ts     ✅ Routes
```

**Endpoints:**
- ✅ `GET /api/products` - List produk dengan filter, search, sort, pagination
- ✅ `GET /api/products/:id` - Detail produk by ID
- ✅ `GET /api/products/slug/:slug` - Detail produk by slug
- ✅ `GET /api/products/categories` - List semua kategori
- ✅ `GET /api/products/category/:slug` - Produk per kategori

**Features:**
- ✅ Search by name/description
- ✅ Filter by category, price range
- ✅ Sort by: newest, price (asc/desc), popular, rating
- ✅ Pagination
- ✅ Redis caching (10 menit untuk detail, 1 jam untuk categories)

#### 2. Cart Module
```
backend/src/modules/cart/
├── cart.service.ts    ✅ Business logic
├── cart.controller.ts ✅ HTTP handlers
└── cart.routes.ts     ✅ Routes (protected)
```

**Endpoints:**
- ✅ `GET /api/cart` - Get cart user
- ✅ `POST /api/cart/items` - Add item ke cart
- ✅ `PUT /api/cart/items/:id` - Update quantity
- ✅ `DELETE /api/cart/items/:id` - Remove item
- ✅ `DELETE /api/cart` - Clear cart

**Features:**
- ✅ Auto create cart untuk user baru
- ✅ Stock validation
- ✅ Merge quantity jika item sudah ada
- ✅ Support product variants (size, color)
- ✅ Redis caching (1 jam)
- ✅ Auto calculate subtotal & total

### 🎨 Frontend Services

#### 1. API Layer
```
src/app/services/
├── api.ts              ✅ Axios instance + interceptors
├── authService.ts      ✅ Auth API calls
├── productsService.ts  ✅ Products API calls
└── cartService.ts      ✅ Cart API calls
```

**Features:**
- ✅ Axios instance dengan base URL
- ✅ Auto attach JWT token ke setiap request
- ✅ Auto refresh token jika expired
- ✅ Auto logout jika refresh token expired
- ✅ TypeScript interfaces untuk type safety

#### 2. Environment Config
- ✅ `.env` - Configuration file
- ✅ `.env.example` - Template
- ✅ `VITE_API_URL` - Backend API URL

## API Examples

### Products

**Get All Products:**
```bash
GET http://localhost:5000/api/products
```

**Search & Filter:**
```bash
GET http://localhost:5000/api/products?search=headphone&sortBy=price-asc&page=1&limit=10
```

**Get by Category:**
```bash
GET http://localhost:5000/api/products/category/electronics
```

**Get Categories:**
```bash
GET http://localhost:5000/api/products/categories
```

### Cart (Requires Auth)

**Get Cart:**
```bash
GET http://localhost:5000/api/cart
Authorization: Bearer {token}
```

**Add to Cart:**
```bash
POST http://localhost:5000/api/cart/items
Authorization: Bearer {token}
Content-Type: application/json

{
  "productId": "uuid-here",
  "quantity": 1
}
```

**Update Quantity:**
```bash
PUT http://localhost:5000/api/cart/items/{itemId}
Authorization: Bearer {token}
Content-Type: application/json

{
  "quantity": 2
}
```

## Testing

### 1. Start Backend
```bash
cd backend
npm run dev
```

### 2. Test Products API
```bash
# Get all products
curl http://localhost:5000/api/products

# Get categories
curl http://localhost:5000/api/products/categories

# Search products
curl "http://localhost:5000/api/products?search=headphone"
```

### 3. Test Cart API (Need Login First)
```bash
# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"user123"}'

# Copy accessToken from response

# Get cart
curl http://localhost:5000/api/cart \
  -H "Authorization: Bearer {accessToken}"

# Add to cart (get productId from products list)
curl -X POST http://localhost:5000/api/cart/items \
  -H "Authorization: Bearer {accessToken}" \
  -H "Content-Type: application/json" \
  -d '{"productId":"uuid-here","quantity":1}'
```

## Frontend Integration (Next Step)

Sekarang frontend sudah punya service layer, tinggal connect ke Context:

### Update AuthContext
```typescript
import { authService } from '../services/authService';

// Ganti mock login dengan:
const result = await authService.login({ email, password });
localStorage.setItem('accessToken', result.accessToken);
localStorage.setItem('refreshToken', result.refreshToken);
```

### Update HomePage
```typescript
import { productsService } from '../services/productsService';

// Ganti mockData dengan:
const { products } = await productsService.getProducts({ 
  search, 
  categoryId 
});
```

### Update CartContext
```typescript
import { cartService } from '../services/cartService';

// Ganti localStorage dengan API calls:
await cartService.addToCart({ productId, quantity });
```

## Performance

### Caching Strategy
- ✅ Product detail: 10 menit (Redis)
- ✅ Categories: 1 jam (Redis)
- ✅ Cart: 1 jam (Redis)
- ✅ User data: 1 jam (Redis)

### Database Optimization
- ✅ Indexed columns: email, slug, categoryId
- ✅ Eager loading untuk relations (include)
- ✅ Pagination untuk list endpoints

## Security

- ✅ Cart endpoints protected dengan JWT
- ✅ Stock validation sebelum add to cart
- ✅ User hanya bisa akses cart sendiri
- ✅ Input validation dengan Zod
- ✅ SQL injection prevention (Prisma)

## Next Steps - Fase 3

### Orders API
- [ ] Create order from cart
- [ ] Get user orders
- [ ] Order detail
- [ ] Cancel order
- [ ] Address management

### Payments API (Midtrans)
- [ ] Create payment transaction
- [ ] Payment webhook handler
- [ ] Check payment status
- [ ] Update order status

### Frontend Integration
- [ ] Connect AuthContext to API
- [ ] Connect HomePage to Products API
- [ ] Connect CartContext to Cart API
- [ ] Update ProductDetailPage
- [ ] Update CheckoutPage

## Files Created

### Backend
```
backend/src/modules/
├── products/
│   ├── products.service.ts
│   ├── products.controller.ts
│   └── products.routes.ts
└── cart/
    ├── cart.service.ts
    ├── cart.controller.ts
    └── cart.routes.ts
```

### Frontend
```
src/app/services/
├── api.ts
├── authService.ts
├── productsService.ts
└── cartService.ts

.env
.env.example
```

### Documentation
```
backend/api.http (updated)
```

## Summary

✅ **Fase 1**: Auth API (register, login, logout, refresh)
✅ **Fase 2**: Products API + Cart API + Frontend Services
🔄 **Fase 3**: Orders API + Payments API + Frontend Integration

**Total Endpoints**: 15
- Auth: 5
- Products: 5
- Cart: 5

**Ready to integrate with frontend!** 🚀
