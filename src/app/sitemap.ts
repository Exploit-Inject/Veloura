import type { MetadataRoute } from "next";
import { getAllPublishedProductSlugs } from "@/lib/services/storefront";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.BETTER_AUTH_URL ?? "http://localhost:3000";
  const staticRoutes = [
    "",
    "/shop",
    "/about",
    "/contact",
    "/faq",
    "/shipping-policy",
    "/return-policy",
    "/privacy-policy",
    "/terms",
  ].map((path) => ({
    url: `${baseUrl}${path}`,
    lastModified: new Date(),
  }));

  let productRoutes: MetadataRoute.Sitemap = [];
  try {
    const slugs = await getAllPublishedProductSlugs();
    productRoutes = slugs.map((slug) => ({
      url: `${baseUrl}/products/${slug}`,
      lastModified: new Date(),
    }));
  } catch {
    productRoutes = [];
  }

  return [...staticRoutes, ...productRoutes];
}
