# Veloura Testing Strategy & QA Checklist

## Automated Tests
Run unit & logic tests with:
```bash
npm test
```

`tests/core.test.ts` verifies:
- RBAC permission boundaries (`SUPER_ADMIN`, `ADMIN`, `STAFF`, `CUSTOMER`)
- Order state machine transitions & stock restoration triggers
- Payment provider defaults (`COD`) & payment status transitions
- Shipping zone & free-shipping threshold calculations
- Rate limiter enforcement

## Verification Commands
```bash
npm run lint
npx tsc --noEmit
npm run build
```

## QA Checklist
- [ ] Customer registration, login, logout, and `/account` profile update
- [ ] Unauthenticated redirects (`/account` -> `/login`, `/admin/dashboard` -> `/admin/login`)
- [ ] Admin product creation, editing, publishing, archiving, and CSV import/export
- [ ] Guest cart validation (`/api/cart/validate`) and COD checkout (`/api/checkout`)
- [ ] Order status updates, courier tracking, COD payment collection, and stock restoration on cancel
- [ ] Inventory batch recording, low-stock alerts, and expiry warnings
