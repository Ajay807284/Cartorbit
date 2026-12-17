"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { UserDTO } from "@/types";
import { useToast } from "@/components/providers/ToastProvider";

interface AuthContextValue {
  user: UserDTO | null;
  loading: boolean;
  wishlistIds: Set<string>;
  setAuthUser: (user: UserDTO | null) => void;
  refreshAuth: () => Promise<void>;
  toggleWishlist: (productId: string) => Promise<boolean>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  loading: true,
  wishlistIds: new Set(),
  setAuthUser: () => {},
  refreshAuth: async () => {},
  toggleWishlist: async () => false,
  logout: async () => {},
});

export function AuthProvider({
  children,
  initialUser = null,
}: {
  children: React.ReactNode;
  initialUser?: UserDTO | null;
}) {
  const [user, setUser] = useState<UserDTO | null>(initialUser);
  const [loading, setLoading] = useState(!initialUser);
  const [wishlistIds, setWishlistIds] = useState<Set<string>>(new Set());
  const { showToast } = useToast();
  const router = useRouter();

  const loadWishlist = useCallback(async () => {
    try {
      const res = await fetch("/api/wishlist", { cache: "no-store" });
      if (!res.ok) {
        setWishlistIds(new Set());
        return;
      }
      const json = await res.json();
      if (json.success && Array.isArray(json.data?.items)) {
        setWishlistIds(
          new Set(json.data.items.map((item: { product: { id: string } }) => item.product.id))
        );
      }
    } catch {
      setWishlistIds(new Set());
    }
  }, []);

  const setAuthUser = useCallback(
    (nextUser: UserDTO | null) => {
      setUser(nextUser);
      setLoading(false);
      if (nextUser) {
        void loadWishlist();
      } else {
        setWishlistIds(new Set());
      }
    },
    [loadWishlist]
  );

  const refreshAuth = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      const json = await res.json();
      const nextUser: UserDTO | null = json?.data?.user ?? null;
      setUser(nextUser);
      if (nextUser) {
        await loadWishlist();
      } else {
        setWishlistIds(new Set());
      }
    } catch {
      setUser(null);
      setWishlistIds(new Set());
    } finally {
      setLoading(false);
    }
  }, [loadWishlist]);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me", { cache: "no-store" })
      .then((res) => res.json())
      .then((json) => {
        if (!active) return;
        const nextUser: UserDTO | null = json?.data?.user ?? null;
        setUser(nextUser);
        setLoading(false);
        if (nextUser) {
          void loadWishlist();
        } else {
          setWishlistIds(new Set());
        }
      })
      .catch(() => {
        if (!active) return;
        setUser(null);
        setWishlistIds(new Set());
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [loadWishlist]);

  const toggleWishlist = useCallback(
    async (productId: string) => {
      let activeUser = user;
      if (!activeUser && loading) {
        try {
          const meRes = await fetch("/api/auth/me", { cache: "no-store" });
          const meJson = await meRes.json();
          activeUser = meJson?.data?.user ?? null;
          if (activeUser) setUser(activeUser);
        } catch {
          activeUser = null;
        }
      }

      if (!activeUser) {
        showToast("Sign in required", {
          description: "Please sign in to save products to your wishlist.",
          variant: "info",
        });
        router.push("/login");
        return false;
      }
      try {
        const res = await fetch("/api/wishlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId }),
        });
        const json = await res.json();
        if (!res.ok || !json.success) {
          showToast(json?.error?.message ?? "Failed to update wishlist", { variant: "error" });
          return false;
        }
        const added = Boolean(json.data?.wishlisted);
        setWishlistIds((prev) => {
          const next = new Set(prev);
          if (added) next.add(productId);
          else next.delete(productId);
          return next;
        });
        showToast(added ? "Added to wishlist" : "Removed from wishlist", {
          variant: "success",
        });
        return added;
      } catch {
        showToast("Network error updating wishlist", { variant: "error" });
        return false;
      }
    },
    [user, loading, showToast, router]
  );

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setWishlistIds(new Set());
    showToast("Signed out successfully", { variant: "info" });
    router.replace("/");
    router.refresh();
  }, [router, showToast]);

  return (
    <AuthContext.Provider
      value={{ user, loading, wishlistIds, setAuthUser, refreshAuth, toggleWishlist, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
