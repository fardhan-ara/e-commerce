# Setup Fase 3 - Orders, Payments & Admin

## Backend Ready!

Semua API sudah siap digunakan. Tidak perlu setup tambahan.

## Testing API

### 1. Test Addresses API

**Login dulu:**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"user123"}'
```

**Create Address:**
```bash
curl -X POST http://localhost:5000/api/addresses \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "recipient": "John Doe",
    "phone": "081234567890",
    "street": "Jl. Sudirman No. 123",
    "city": "Jakarta",
    "province": "DKI Jakarta",
    "postalCode": "12345",
    "isDefault": true
  }'
```

**Get Addresses:**
```bash
curl http://localhost:5000/api/addresses \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### 2. Test Orders API

**Create Order (setelah ada item di cart):**
```bash
curl -X POST http://localhost:5000/api/orders \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "addressId": "ADDRESS_UUID_HERE",
    "shippingMethod": "JNE REG",
    "shippingCost": 15000,
    "notes": "Kirim sore"
  }'
```

**Get My Orders:**
```bash
curl http://localhost:5000/api/orders \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### 3. Test Payments API

**Create Payment:**
```bash
curl -X POST http://localhost:5000/api/payments/create \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"orderId": "ORDER_UUID_HERE"}'
```

Response akan berisi `snapToken` untuk Midtrans Snap.

### 4. Test Admin API

**Login sebagai Admin:**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@ecommerce.com","password":"admin123"}'
```

**Get Dashboard:**
```bash
curl http://localhost:5000/api/admin/dashboard \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

**Get All Orders:**
```bash
curl http://localhost:5000/api/admin/orders \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

**Update Order Status:**
```bash
curl -X PUT http://localhost:5000/api/admin/orders/ORDER_UUID/status \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "processing",
    "trackingNumber": "JNE123456789"
  }'
```

## Midtrans Setup (Optional - untuk testing payment)

### 1. Register Midtrans
- Daftar di https://midtrans.com
- Pilih Sandbox untuk testing

### 2. Get API Keys
- Login → Settings → Access Keys
- Copy Server Key dan Client Key

### 3. Update .env
```env
MIDTRANS_SERVER_KEY="your-server-key"
MIDTRANS_CLIENT_KEY="your-client-key"
MIDTRANS_IS_PRODUCTION=false
```

### 4. Test Payment
Setelah create payment, buka `redirectUrl` dari response untuk test bayar.

**Sandbox Test Cards:**
- Success: 4811 1111 1111 1114
- Failure: 4911 1111 1111 1113

## Complete Order Flow

```
1. User add to cart
   POST /api/cart/items

2. User create/select address
   POST /api/addresses

3. User create order
   POST /api/orders
   → Cart cleared
   → Stock reduced
   → Order status: pending

4. User create payment
   POST /api/payments/create
   → Get snapToken

5. User bayar di Midtrans
   → Midtrans send webhook
   → Order status: paid

6. Admin process order
   PUT /api/admin/orders/:id/status
   → status: processing

7. Admin ship order
   PUT /api/admin/orders/:id/status
   → status: shipped
   → add trackingNumber

8. Order delivered
   → status: delivered → completed
```

## API Endpoints Summary

**Total: 31 endpoints**

- Auth: 5 endpoints
- Products: 5 endpoints
- Cart: 5 endpoints
- Addresses: 6 endpoints
- Orders: 4 endpoints
- Payments: 3 endpoints
- Admin: 6 endpoints (admin only)

## Testing dengan VS Code REST Client

Buka `backend/api.http` dan test semua endpoint dengan mudah.

## Next Steps

✅ Fase 1: Auth API
✅ Fase 2: Products & Cart API
✅ Fase 3: Orders, Payments & Admin API
🔄 Fase 4: Frontend Integration

**Backend 100% Complete!** 🎉

Mau lanjut integrate frontend sekarang?
