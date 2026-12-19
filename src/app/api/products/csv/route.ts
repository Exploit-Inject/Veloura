import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { requireApiPermission } from "@/lib/auth-server";
import { dbCollections } from "@/lib/db/collections";
import { logAuditEvent } from "@/lib/services/audit";
import type { ProductDocument } from "@/types/database";

const CSV_HEADERS = [
  "name",
  "slug",
  "sku",
  "brandSlug",
  "categorySlug",
  "regularPrice",
  "salePrice",
  "stockQuantity",
  "lowStockThreshold",
  "productSize",
  "countryOfOrigin",
  "shortDescription",
  "description",
  "imageUrl",
  "isFeatured",
  "isBestSeller",
  "isPublished",
] as const;

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

function escapeCsvCell(value: string | number | boolean | null | undefined): string {
  const str = value === null || value === undefined ? "" : String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function GET(request: Request) {
  const { errorResponse } = await requireApiPermission("products:read");
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(request.url);
  const isTemplate = searchParams.get("template") === "1";

  if (isTemplate) {
    const sampleRow = [
      "Hydrating Vitamin C Serum",
      "hydrating-vitamin-c-serum",
      "VEL-VITC-001",
      "example-brand-slug",
      "serums",
      "2450",
      "2150",
      "25",
      "5",
      "30ml",
      "USA",
      "Lightweight brightening serum imported from the USA.",
      "Full product description with usage and formulation details.",
      "https://example.com/product.jpg",
      "true",
      "false",
      "false",
    ];
    const csv = `${CSV_HEADERS.join(",")}\n${sampleRow.map(escapeCsvCell).join(",")}\n`;
    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="veloura-products-template.csv"',
      },
    });
  }

  const [productsCol, brandsCol, categoriesCol] = await Promise.all([
    dbCollections.products(),
    dbCollections.brands(),
    dbCollections.categories(),
  ]);

  const [products, brands, categories] = await Promise.all([
    productsCol.find({ isArchived: false }).sort({ createdAt: -1 }).toArray(),
    brandsCol.find({}).toArray(),
    categoriesCol.find({}).toArray(),
  ]);

  const brandSlugMap = new Map(brands.map((b) => [b._id.toString(), b.slug]));
  const catSlugMap = new Map(categories.map((c) => [c._id.toString(), c.slug]));

  const rows = products.map((p) =>
    [
      p.name,
      p.slug,
      p.sku,
      brandSlugMap.get(p.brandId.toString()) ?? "",
      catSlugMap.get(p.categoryId.toString()) ?? "",
      p.regularPrice,
      p.salePrice ?? "",
      p.stockQuantity,
      p.lowStockThreshold,
      p.productSize,
      p.countryOfOrigin,
      p.shortDescription,
      p.description,
      p.images[0]?.url ?? "",
      p.isFeatured,
      p.isBestSeller,
      p.isPublished,
    ]
      .map(escapeCsvCell)
      .join(",")
  );

  const csv = `${CSV_HEADERS.join(",")}\n${rows.join("\n")}\n`;
  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="veloura-products-export.csv"',
    },
  });
}

export async function POST(request: Request) {
  const { session, errorResponse } = await requireApiPermission("products:write");
  if (errorResponse) return errorResponse;

  let csvText = "";
  const contentType = request.headers.get("content-type") ?? "";
  if (contentType.includes("multipart/form-data")) {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "CSV file is required." }, { status: 400 });
    }
    if (!file.name.endsWith(".csv") && file.type !== "text/csv") {
      return NextResponse.json({ error: "File must be a .csv file." }, { status: 400 });
    }
    csvText = await file.text();
  } else {
    try {
      const body = (await request.json()) as { csvText?: string };
      csvText = body.csvText ?? "";
    } catch {
      return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
    }
  }

  const lines = csvText
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (lines.length < 2) {
    return NextResponse.json(
      { error: "CSV must include a header row and at least one product row." },
      { status: 400 }
    );
  }

  const headers = parseCsvLine(lines[0]);
  const requiredCols = [
    "name",
    "slug",
    "sku",
    "brandSlug",
    "categorySlug",
    "regularPrice",
    "stockQuantity",
    "productSize",
    "shortDescription",
    "description",
    "imageUrl",
  ];

  const missingCols = requiredCols.filter((c) => !headers.includes(c));
  if (missingCols.length > 0) {
    return NextResponse.json(
      { error: `Missing required CSV columns: ${missingCols.join(", ")}` },
      { status: 400 }
    );
  }

  const [productsCol, brandsCol, categoriesCol] = await Promise.all([
    dbCollections.products(),
    dbCollections.brands(),
    dbCollections.categories(),
  ]);

  const [existingProducts, brands, categories] = await Promise.all([
    productsCol.find({}, { projection: { slug: 1, sku: 1 } }).toArray(),
    brandsCol.find({}).toArray(),
    categoriesCol.find({}).toArray(),
  ]);

  const existingSlugs = new Set(existingProducts.map((p) => p.slug));
  const existingSkus = new Set(existingProducts.map((p) => p.sku));
  const brandBySlug = new Map(brands.map((b) => [b.slug, b._id]));
  const catBySlug = new Map(categories.map((c) => [c.slug, c._id]));

  const seenSlugs = new Set<string>();
  const seenSkus = new Set<string>();
  const rowErrors: Array<{ row: number; message: string }> = [];
  const validDocs: ProductDocument[] = [];
  const now = new Date();

  for (let i = 1; i < lines.length; i++) {
    const rowNum = i + 1;
    const cells = parseCsvLine(lines[i]);
    const row: Record<string, string> = {};
    headers.forEach((h, idx) => {
      row[h] = cells[idx] ?? "";
    });

    const name = row.name;
    const slug = row.slug;
    const sku = row.sku;
    const brandId = brandBySlug.get(row.brandSlug);
    const categoryId = catBySlug.get(row.categorySlug);
    const regularPrice = Number(row.regularPrice);
    const salePrice = row.salePrice ? Number(row.salePrice) : null;
    const stockQuantity = Number(row.stockQuantity);
    const lowStockThreshold = row.lowStockThreshold
      ? Number(row.lowStockThreshold)
      : 5;

    if (!name || name.length < 2) {
      rowErrors.push({ row: rowNum, message: "Product name is required." });
      continue;
    }
    if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      rowErrors.push({ row: rowNum, message: `Invalid slug '${slug}'.` });
      continue;
    }
    if (existingSlugs.has(slug) || seenSlugs.has(slug)) {
      rowErrors.push({ row: rowNum, message: `Duplicate slug '${slug}'.` });
      continue;
    }
    if (!sku) {
      rowErrors.push({ row: rowNum, message: "SKU is required." });
      continue;
    }
    if (existingSkus.has(sku) || seenSkus.has(sku)) {
      rowErrors.push({ row: rowNum, message: `Duplicate SKU '${sku}'.` });
      continue;
    }
    if (!brandId) {
      rowErrors.push({
        row: rowNum,
        message: `Unknown brandSlug '${row.brandSlug}'.`,
      });
      continue;
    }
    if (!categoryId) {
      rowErrors.push({
        row: rowNum,
        message: `Unknown categorySlug '${row.categorySlug}'.`,
      });
      continue;
    }
    if (!Number.isFinite(regularPrice) || regularPrice <= 0) {
      rowErrors.push({ row: rowNum, message: "regularPrice must be > 0." });
      continue;
    }
    if (
      salePrice !== null &&
      (!Number.isFinite(salePrice) || salePrice <= 0 || salePrice >= regularPrice)
    ) {
      rowErrors.push({
        row: rowNum,
        message: "salePrice must be > 0 and < regularPrice.",
      });
      continue;
    }
    if (!Number.isInteger(stockQuantity) || stockQuantity < 0) {
      rowErrors.push({
        row: rowNum,
        message: "stockQuantity must be a non-negative integer.",
      });
      continue;
    }
    if (!row.imageUrl || !/^https?:\/\//.test(row.imageUrl)) {
      rowErrors.push({ row: rowNum, message: "Valid imageUrl is required." });
      continue;
    }

    seenSlugs.add(slug);
    seenSkus.add(sku);

    validDocs.push({
      _id: new ObjectId(),
      name,
      slug,
      brandId,
      categoryId,
      description: row.description || row.shortDescription,
      shortDescription: row.shortDescription,
      regularPrice,
      salePrice,
      currency: "BDT",
      images: [{ url: row.imageUrl, alt: name, order: 0 }],
      sku,
      stockQuantity,
      lowStockThreshold: Number.isInteger(lowStockThreshold) ? lowStockThreshold : 5,
      ingredients: "",
      benefits: [],
      usageInstructions: "",
      skinTypes: [],
      productSize: row.productSize || "Standard",
      countryOfOrigin: row.countryOfOrigin || "USA",
      batchInformation: null,
      expiryDate: null,
      isFeatured: row.isFeatured === "true",
      isBestSeller: row.isBestSeller === "true",
      isPublished: row.isPublished === "true",
      isArchived: false,
      createdAt: now,
      updatedAt: now,
    });
  }

  if (rowErrors.length > 0) {
    return NextResponse.json(
      {
        error: "CSV validation failed. No products were imported.",
        importedCount: 0,
        totalRows: lines.length - 1,
        errors: rowErrors,
      },
      { status: 400 }
    );
  }

  await productsCol.insertMany(validDocs);
  await logAuditEvent({
    actorId: session.user.id,
    actorRole: session.user.role,
    action: "CSV_IMPORT_PRODUCTS",
    entityType: "product",
    metadata: { importedCount: validDocs.length },
  });

  return NextResponse.json(
    {
      message: `Successfully imported ${validDocs.length} products.`,
      importedCount: validDocs.length,
    },
    { status: 201 }
  );
}
