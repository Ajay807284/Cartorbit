import React from "react";
import { notFound } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { getProductBySlug } from "@/services/product.service";
import { recordRecentlyViewed } from "@/services/user.service";
import { ProductDetailView } from "@/components/products/ProductDetailView";

export const dynamic = "force-dynamic";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const user = await getSessionUser();
  const product = await getProductBySlug(slug, user?.id);

  if (!product) {
    notFound();
  }

  if (user) {
    await recordRecentlyViewed(user.id, product.id);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <ProductDetailView product={product} />
    </div>
  );
}
