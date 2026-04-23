# DATABASE MIGRATION REQUIRED

## Unique Constraint Added to CartItem

A unique constraint has been added to prevent cart race conditions.

### Schema Change:
```prisma
model CartItem {
  // ... existing fields
  
  @@unique([cartId, productId, variantId])
  @@map("cart_items")
}
```

### Migration Steps:

#### 1. Check for Duplicate Data (IMPORTANT!)
Before running migration, check if there are duplicate cart items:

```sql
SELECT cart_id, product_id, variant_id, COUNT(*) 
FROM cart_items 
GROUP BY cart_id, product_id, variant_id 
HAVING COUNT(*) > 1;
```

#### 2. Clean Duplicates (if any)
If duplicates exist, merge them:

```sql
-- Merge duplicate cart items by summing quantities
WITH duplicates AS (
  SELECT 
    cart_id, 
    product_id, 
    variant_id,
    MIN(id) as keep_id,
    SUM(quantity) as total_quantity
  FROM cart_items
  GROUP BY cart_id, product_id, variant_id
  HAVING COUNT(*) > 1
)
UPDATE cart_items
SET quantity = duplicates.total_quantity
FROM duplicates
WHERE cart_items.id = duplicates.keep_id;

-- Delete duplicate rows (keep only the first one)
DELETE FROM cart_items
WHERE id NOT IN (
  SELECT MIN(id)
  FROM cart_items
  GROUP BY cart_id, product_id, variant_id
);
```

#### 3. Run Prisma Migration
```bash
cd backend
npx prisma db push
```

Or for production with migration history:
```bash
npx prisma migrate dev --name add_cart_item_unique_constraint
```

#### 4. Verify Migration
```sql
-- Check constraint exists
SELECT constraint_name, constraint_type
FROM information_schema.table_constraints
WHERE table_name = 'cart_items' AND constraint_type = 'UNIQUE';
```

### Expected Output:
```
constraint_name                          | constraint_type
-----------------------------------------|----------------
cart_items_cartId_productId_variantId_key | UNIQUE
```

### Rollback (if needed):
```sql
ALTER TABLE cart_items 
DROP CONSTRAINT IF EXISTS cart_items_cartId_productId_variantId_key;
```

---

## Testing After Migration

### Test 1: Add Same Item Twice (Should Increment)
```bash
# Request 1
POST /api/cart
{
  "productId": "xxx",
  "quantity": 2
}

# Request 2 (same product)
POST /api/cart
{
  "productId": "xxx",
  "quantity": 3
}

# Expected: quantity = 5 (not 2 separate items)
```

### Test 2: Concurrent Requests (Race Condition Test)
```bash
# Send 10 concurrent requests
for i in {1..10}; do
  curl -X POST http://localhost:5000/api/cart \
    -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" \
    -d '{"productId":"xxx","quantity":1}' &
done
wait

# Expected: quantity = 10 (not 10 separate items)
```

---

## Production Deployment

### Before Deployment:
1. ✅ Backup database
2. ✅ Run duplicate check query
3. ✅ Clean duplicates if any
4. ✅ Test migration on staging

### During Deployment:
1. Put application in maintenance mode (optional)
2. Run migration: `npx prisma db push`
3. Verify constraint created
4. Deploy new code
5. Test cart functionality

### After Deployment:
1. Monitor error logs for P2002 errors
2. Test add to cart functionality
3. Verify no duplicate cart items created

---

## Troubleshooting

### Error: P2002 (Unique Constraint Violation)
**Cause**: Duplicate data exists before migration
**Solution**: Run duplicate cleanup query above

### Error: Migration Failed
**Cause**: Database connection issue or permission
**Solution**: Check DATABASE_URL and user permissions

### Cart Items Not Incrementing
**Cause**: Unique constraint not applied
**Solution**: Verify constraint exists with verification query

---

## Impact Assessment

### Performance:
- ✅ Minimal impact (unique index is fast)
- ✅ Prevents duplicate data
- ✅ Enables atomic upsert operations

### Data Integrity:
- ✅ Prevents cart corruption
- ✅ Ensures one item per product/variant combination
- ✅ Fixes race condition vulnerability

### User Experience:
- ✅ No visible changes
- ✅ More reliable cart operations
- ✅ Prevents duplicate items in cart

---

**Status**: ⚠️ MIGRATION REQUIRED BEFORE DEPLOYMENT
**Priority**: HIGH
**Estimated Time**: 5-10 minutes
