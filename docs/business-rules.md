# Veloura Business Rules

1. **Currency:** All product prices, discounts, shipping charges, and order totals are in **BDT (Bangladeshi Taka)**.
2. **Initial Payment Method:** Only **Cash on Delivery (COD)** is active in the initial release.
3. **Revenue Accounting:** `collectedRevenue` counts only non-cancelled orders with `paymentStatus === "PAID"`. Pending COD orders are tracked separately as `pendingCollection`.
4. **Stock Integrity:** Checkout atomically decrements `stockQuantity` only when `stockQuantity >= requestedQuantity`. Cancellations and completed returns automatically restore stock and log a `RETURN` movement.
5. **Product Authenticity & Claims:** Only client-entered descriptions, ingredients, benefits, and origin details are displayed; no fabricated claims or certifications are permitted.
6. **Review Moderation:** Customer reviews start as `PENDING` and only appear publicly once `APPROVED`. `isVerifiedPurchase` is set only when the customer has a `DELIVERED` order containing that product.
