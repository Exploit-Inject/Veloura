# Veloura Inventory & Import Management

## Design Goals
Veloura imports cosmetics from the United States and manages batch numbers, purchase costs, suppliers, and expiry dates manually via the Admin Dashboard.

## Core Collections
- `inventory`: Batch-level stock entries (`batchNumber`, `supplierId`, `quantityOnHand`, `purchaseCost`, `purchaseDate`, `expiryDate`, `importReference`).
- `inventory_movements`: Immutable audit trail recording every stock change (`PURCHASE`, `SALE`, `RETURN`, `ADJUSTMENT`, `DAMAGE`, `EXPIRED`), previous/new stock, reason, actor, and timestamp.
- `suppliers`: USA supplier directory.

## Safety & Business Rules
1. Resulting product `stockQuantity` can never drop below `0`.
2. Checkout reserves stock atomically via `findOneAndUpdate({ stockQuantity: { $gte: qty } })`.
3. Order cancellations and completed returns restore product stock and append a `RETURN` movement record.
4. Expiry alerts support configurable lookahead windows (`?expiryDays=90`) rather than assuming identical shelf life for all cosmetics.
