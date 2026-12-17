import React, { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSessionUser, serializeAuthUser } from "@/lib/auth";
import { getUserRecentlyViewed, getUserWishlist } from "@/services/user.service";
import { UserDashboardClient } from "@/components/dashboard/UserDashboardClient";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login?redirect=/dashboard");
  }

  const [wishlistItems, recentlyViewedItems] = await Promise.all([
    getUserWishlist(user.id),
    getUserRecentlyViewed(user.id),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Suspense fallback={null}>
        <UserDashboardClient
          initialUser={serializeAuthUser(user)}
          wishlistItems={wishlistItems}
          recentlyViewedItems={recentlyViewedItems}
        />
      </Suspense>
    </div>
  );
}
