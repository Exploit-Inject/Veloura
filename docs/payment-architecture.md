# Veloura Payment Architecture

## Provider Status
| Provider | Status | Notes |
| --- | --- | --- |
| `COD` (Cash on Delivery) | **ACTIVE** | Default and sole active payment method for the initial release. |
| `SSLCOMMERZ` | **NOT_CONFIGURED** | Future Bangladesh gateway integration boundary. |
| `STRIPE` | **NOT_CONFIGURED** | Future international card gateway integration boundary. |

## Abstraction Layer
`src/modules/payments/payment-provider.ts` decouples checkout from specific payment providers and enforces valid payment status transitions (`PENDING`, `PAID`, `FAILED`, `REFUNDED`, `PARTIALLY_REFUNDED`).

## Cash on Delivery (COD) Flow
1. Order is created in `orders` with `paymentMethod: "COD"` and `paymentStatus: "PENDING"`.
2. A corresponding record is created in `payments` with `status: "PENDING"`.
3. Only after authorized delivery collection confirmation (`PATCH /api/orders/[id]/payment`) does `paymentStatus` become `PAID`, recording `collectedBy` and `collectedAt` plus an `audit_logs` entry.
