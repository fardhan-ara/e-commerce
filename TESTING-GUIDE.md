# SECURITY TESTING GUIDE

## Automated Testing Scripts

Kami telah membuat 3 versi testing script untuk cross-platform compatibility:

### 1. Bash Script (Linux/Mac/Git Bash)
```bash
chmod +x test-security-fixes.sh
./test-security-fixes.sh
```

### 2. Windows Batch Script
```cmd
test-security-fixes.bat
```

### 3. Node.js Script (Cross-platform)
```bash
node test-security-fixes.js
```

---

## Prerequisites

### 1. Backend Server Running
```bash
cd backend
npm run dev
```

### 2. Database Migrated
```bash
cd backend
npx prisma db push
```

### 3. curl Installed
- Linux/Mac: Pre-installed
- Windows: Download from https://curl.se/windows/

---

## Automated Tests Coverage

### ✅ Test 1: Strong Password Validation (5 tests)
- 1.1: Reject password < 8 characters
- 1.2: Reject password without uppercase
- 1.3: Reject password without lowercase
- 1.4: Reject password without number
- 1.5: Accept strong password (Password123)

### ✅ Test 2: Refresh Token Validation (3 tests)
- 2.1: Reject empty refresh token
- 2.2: Reject oversized token (DoS prevention)
- 2.3: Accept valid refresh token

### ✅ Test 3: Max Length Validation (3 tests)
- 3.1: Reject name > 100 characters
- 3.2: Reject email > 100 characters
- 3.3: Reject address > 200 characters

### ✅ Test 4: Security Headers (1 test)
- 4.1: Verify Helmet security headers present

### ✅ Test 5: Request ID Tracking (1 test)
- 5.1: Verify X-Request-Id header present

### ✅ Test 6: Error Handling (1 test)
- 6.1: Verify no internal details leaked in errors

### ✅ Test 7: Pagination Limits (1 test)
- 7.1: Verify pagination capped at 100 items

**Total Automated Tests**: 15

---

## Manual Testing Required

### Test 8: Cart Race Condition

**Purpose**: Verify atomic upsert prevents duplicate cart items

**Steps**:
1. Login as user
2. Get product ID
3. Clear cart
4. Run concurrent requests:
   ```bash
   # Linux/Mac
   for i in {1..10}; do
     curl -X POST http://localhost:5000/api/cart \
       -H "Authorization: Bearer YOUR_TOKEN" \
       -H "Content-Type: application/json" \
       -d '{"productId":"PRODUCT_ID","quantity":1}' &
   done
   wait
   ```
   
   ```cmd
   REM Windows (PowerShell)
   1..10 | ForEach-Object {
     Start-Job -ScriptBlock {
       Invoke-RestMethod -Uri "http://localhost:5000/api/cart" `
         -Method POST `
         -Headers @{"Authorization"="Bearer YOUR_TOKEN"} `
         -Body '{"productId":"PRODUCT_ID","quantity":1}' `
         -ContentType "application/json"
     }
   }
   Get-Job | Wait-Job
   ```

5. Check cart:
   ```bash
   curl http://localhost:5000/api/cart \
     -H "Authorization: Bearer YOUR_TOKEN"
   ```

**Expected Result**:
- ✅ Cart has 1 item with quantity=10
- ❌ NOT 10 separate items

**If Failed**: Race condition still exists, check unique constraint

---

### Test 9: Order Race Condition

**Purpose**: Verify SERIALIZABLE transaction prevents overselling

**Setup**:
1. Create product with stock=1
2. Add to cart for 2 different users
3. Create orders concurrently

**Steps**:
```bash
# Terminal 1 (User 1)
curl -X POST http://localhost:5000/api/orders \
  -H "Authorization: Bearer USER1_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"addressId":"ADDRESS_ID","shippingMethod":"JNE","shippingCost":10000}' &

# Terminal 2 (User 2) - Run immediately
curl -X POST http://localhost:5000/api/orders \
  -H "Authorization: Bearer USER2_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"addressId":"ADDRESS_ID","shippingMethod":"JNE","shippingCost":10000}' &

wait
```

**Expected Result**:
- ✅ 1 order succeeds
- ✅ 1 order fails with "Stok tidak mencukupi"
- ✅ Product stock = 0 (NOT -1)

**Verify in Database**:
```sql
SELECT stock FROM products WHERE id = 'PRODUCT_ID';
-- Should be 0, not -1
```

**If Failed**: Race condition exists, check transaction isolation

---

### Test 10: Webhook Replay Protection

**Purpose**: Verify idempotency prevents duplicate payment processing

**Setup**:
1. Create order
2. Get valid Midtrans webhook payload
3. Send webhook twice

**Steps**:
```bash
# First webhook
curl -X POST http://localhost:5000/api/payments/webhook \
  -H "Content-Type: application/json" \
  -d '{
    "order_id": "ORD-20240115-ABC123",
    "status_code": "200",
    "gross_amount": "100000",
    "signature_key": "VALID_SIGNATURE",
    "transaction_status": "settlement",
    "transaction_time": "2024-01-15 10:00:00"
  }'

# Second webhook (same data)
curl -X POST http://localhost:5000/api/payments/webhook \
  -H "Content-Type: application/json" \
  -d '{
    "order_id": "ORD-20240115-ABC123",
    "status_code": "200",
    "gross_amount": "100000",
    "signature_key": "VALID_SIGNATURE",
    "transaction_status": "settlement",
    "transaction_time": "2024-01-15 10:00:00"
  }'
```

**Expected Result**:
- ✅ First: "Webhook processed successfully"
- ✅ Second: "Already processed"
- ✅ Order status updated only once

**Verify in Redis**:
```bash
redis-cli
> GET webhook:ORD-20240115-ABC123:200
# Should return "processed"
```

**If Failed**: Idempotency not working, check Redis

---

### Test 11: Database Unique Constraints

**Purpose**: Verify unique constraint on cart_items

**Steps**:
```sql
-- Check constraint exists
SELECT constraint_name, constraint_type
FROM information_schema.table_constraints
WHERE table_name = 'cart_items' AND constraint_type = 'UNIQUE';
```

**Expected Result**:
```
constraint_name                          | constraint_type
-----------------------------------------|----------------
cart_items_cartId_productId_variantId_key | UNIQUE
```

**If Failed**: Run migration
```bash
cd backend
npx prisma db push
```

---

### Test 12: Redis Security

**Purpose**: Verify Redis password configured

**Steps**:
```bash
# Check .env file
cat backend/.env | grep REDIS_PASSWORD

# Try connecting without password (should fail in production)
redis-cli -h localhost -p 6379
# Should require AUTH if password is set
```

**Expected Result**:
- ✅ REDIS_PASSWORD exists in .env
- ✅ Redis requires authentication

**If Failed**: Add REDIS_PASSWORD to .env

---

### Test 13: Production Error Messages

**Purpose**: Verify no internal details leaked in production

**Setup**:
```bash
# Set production mode
export NODE_ENV=production  # Linux/Mac
set NODE_ENV=production     # Windows
```

**Steps**:
```bash
# Trigger database error
curl -X POST http://localhost:5000/api/orders \
  -H "Authorization: Bearer INVALID_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"addressId":"invalid","shippingMethod":"JNE","shippingCost":10000}'
```

**Expected Result**:
- ✅ Generic error: "An error occurred"
- ❌ NOT: "Invalid `prisma.order.create()` invocation..."
- ❌ NOT: Stack traces
- ❌ NOT: File paths

**If Failed**: Check errorHandler.ts

---

## Load Testing (Optional)

### Test 14: Concurrent Users

**Purpose**: Verify application handles high load

**Tool**: Apache Bench (ab) or Artillery

**Steps**:
```bash
# Install Apache Bench
# Linux: sudo apt-get install apache2-utils
# Mac: brew install ab
# Windows: Download from Apache website

# Test 100 concurrent requests
ab -n 1000 -c 100 http://localhost:5000/api/products

# Test with authentication
ab -n 1000 -c 100 -H "Authorization: Bearer TOKEN" http://localhost:5000/api/cart
```

**Expected Result**:
- ✅ No errors
- ✅ Response time < 500ms (p95)
- ✅ No memory leaks
- ✅ No database deadlocks

---

## Performance Testing

### Test 15: Transaction Performance

**Purpose**: Measure impact of SERIALIZABLE isolation

**Steps**:
```bash
# Measure order creation time
time curl -X POST http://localhost:5000/api/orders \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"addressId":"ID","shippingMethod":"JNE","shippingCost":10000}'
```

**Expected Result**:
- ✅ Response time < 1 second
- ✅ Acceptable for production

**Benchmark**:
- Without SERIALIZABLE: ~50-100ms
- With SERIALIZABLE: ~100-200ms
- Overhead: ~50-100ms (acceptable for data integrity)

---

## Security Penetration Testing

### Test 16: SQL Injection Attempts

**Steps**:
```bash
# Try SQL injection in search
curl "http://localhost:5000/api/products?search='; DROP TABLE products; --"

# Try in login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"' OR '1'='1"}'
```

**Expected Result**:
- ✅ No SQL injection (Prisma protects)
- ✅ Invalid input rejected

---

### Test 17: XSS Attempts

**Steps**:
```bash
# Try XSS in name
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"<script>alert(1)</script>","email":"test@example.com","password":"Password123"}'
```

**Expected Result**:
- ✅ Script tags stored as plain text
- ✅ React auto-escapes on render
- ✅ No XSS execution

---

### Test 18: CSRF Attempts

**Note**: CSRF protection not implemented (stateless JWT)

**Mitigation**:
- SameSite cookies (if using cookies)
- CORS properly configured
- Token in Authorization header (not cookie)

---

## Test Results Template

```
========================================
SECURITY TEST RESULTS
========================================
Date: [DATE]
Tester: [NAME]
Environment: [DEV/STAGING/PROD]

Automated Tests:
- Password Validation: [PASS/FAIL]
- Token Validation: [PASS/FAIL]
- Max Length: [PASS/FAIL]
- Security Headers: [PASS/FAIL]
- Request ID: [PASS/FAIL]
- Error Handling: [PASS/FAIL]
- Pagination: [PASS/FAIL]

Manual Tests:
- Cart Race Condition: [PASS/FAIL]
- Order Race Condition: [PASS/FAIL]
- Webhook Replay: [PASS/FAIL]
- Unique Constraints: [PASS/FAIL]
- Redis Security: [PASS/FAIL]
- Production Errors: [PASS/FAIL]

Load Tests:
- Concurrent Users: [PASS/FAIL]
- Transaction Performance: [PASS/FAIL]

Security Tests:
- SQL Injection: [PASS/FAIL]
- XSS: [PASS/FAIL]
- CSRF: [N/A]

Overall Status: [PASS/FAIL]
Production Ready: [YES/NO]

Notes:
[Any issues or observations]
```

---

## Troubleshooting

### Issue: Tests Fail to Connect
**Solution**: 
- Check backend is running: `curl http://localhost:5000/health`
- Check port: Default is 5000, adjust if different

### Issue: Authentication Tests Fail
**Solution**:
- Clear database: `npx prisma db push --force-reset`
- Re-run seed: `npx prisma db seed`

### Issue: Cart Tests Show Duplicates
**Solution**:
- Check unique constraint: See Test 11
- Run migration: `npx prisma db push`

### Issue: Order Tests Allow Negative Stock
**Solution**:
- Check transaction isolation in code
- Verify SERIALIZABLE is set
- Check updateMany with where condition

---

## Continuous Testing

### Pre-Deployment Checklist:
- [ ] Run automated tests
- [ ] Run manual race condition tests
- [ ] Check database constraints
- [ ] Verify Redis security
- [ ] Test production error messages
- [ ] Run load tests
- [ ] Review security logs

### Post-Deployment Monitoring:
- [ ] Monitor error rates
- [ ] Check for P2002 errors (unique constraint violations)
- [ ] Monitor response times
- [ ] Check Redis hit rates
- [ ] Review security logs for suspicious activity

---

## Success Criteria

**Application is PRODUCTION READY if**:
- ✅ All automated tests pass (15/15)
- ✅ All manual tests pass (13/13)
- ✅ No race conditions detected
- ✅ No security vulnerabilities found
- ✅ Performance acceptable (< 1s response time)
- ✅ Error messages secure (no leaks)

**Total Tests**: 28
**Required Pass Rate**: 100%

---

**Happy Testing! 🧪**
