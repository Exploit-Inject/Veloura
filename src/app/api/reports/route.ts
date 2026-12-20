import { NextResponse } from "next/server";
import type { Filter } from "mongodb";
import { requireApiPermission } from "@/lib/auth-server";
import { dbCollections } from "@/lib/db/collections";
import { escapeCsvCell } from "@/lib/security/csv";
import type { OrderDocument } from "@/types/database";

export async function GET(request: Request) {
  const { errorResponse } = await requireApiPermission("reports:read");
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(request.url);
  const fromStr = searchParams.get("from");
  const toStr = searchParams.get("to");
  const isCsv = searchParams.get("export") === "csv";

  const filter: Filter<OrderDocument> = {};
  if (fromStr || toStr) {
    const dateRange: Record<string, Date> = {};
    if (fromStr) dateRange.$gte = new Date(fromStr);
    if (toStr) {
      const end = new Date(toStr);
      end.setHours(23, 59, 59, 999);
      dateRange.$lte = end;
    }
    filter.createdAt = dateRange;
  }

  const ordersCol = await dbCollections.orders();
  const orders = await ordersCol.find(filter).sort({ createdAt: -1 }).toArray();

  if (isCsv) {
    const header = "orderNumber,date,customer,orderStatus,paymentStatus,totalAmount,currency\n";
    const rows = orders
      .map((o) =>
        [
          escapeCsvCell(o.orderNumber),
          escapeCsvCell(o.createdAt.toISOString()),
          escapeCsvCell(o.shippingAddress.fullName),
          escapeCsvCell(o.orderStatus),
          escapeCsvCell(o.paymentStatus),
          escapeCsvCell(o.totalAmount),
          escapeCsvCell(o.currency),
        ].join(",")
      )
      .join("\n");
    return new NextResponse(`${header}${rows}\n`, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="veloura-sales-report.csv"',
      },
    });
  }

  let totalOrderValue = 0;
  let collectedRevenue = 0;
  let cancelledCount = 0;
  let deliveredCount = 0;

  for (const o of orders) {
    if (o.orderStatus === "CANCELLED") {
      cancelledCount++;
      continue;
    }
    totalOrderValue += o.totalAmount;
    if (o.paymentStatus === "PAID") {
      collectedRevenue += o.totalAmount;
    }
    if (o.orderStatus === "DELIVERED") {
      deliveredCount++;
    }
  }

  return NextResponse.json({
    totalOrders: orders.length,
    deliveredCount,
    cancelledCount,
    totalOrderValue,
    collectedRevenue,
    pendingCollection: Math.max(0, totalOrderValue - collectedRevenue),
  });
}
