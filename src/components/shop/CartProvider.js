"use client";

import { createContext, useContext, useMemo, useSyncExternalStore } from "react";
import { cartStore } from "@/components/shop/cartStore";

const CartContext = createContext(null);

export function CartProvider({ products = [], children }) {
  // items: { [slug]: qty } — persisted in localStorage
  const items = useSyncExternalStore(cartStore.subscribe, cartStore.getSnapshot, cartStore.getServerSnapshot);

  const value = useMemo(() => {
    const lines = Object.entries(items)
      .map(([slug, qty]) => {
        const product = products.find((p) => p.slug === slug);
        return product ? { product, qty } : null;
      })
      .filter(Boolean);

    const count = lines.reduce((sum, l) => sum + l.qty, 0);
    const total = lines.reduce((sum, l) => sum + l.qty * l.product.price, 0);

    const bySlug = Object.fromEntries(products.map((p) => [p.slug, p]));
    return {
      lines,
      productOf: (slug) => bySlug[slug],
      count,
      total,
      qtyOf: (slug) => items[slug] || 0,
      add: (slug) => cartStore.update((prev) => ({ ...prev, [slug]: (prev[slug] || 0) + 1 })),
      remove: (slug) =>
        cartStore.update((prev) => {
          const next = { ...prev };
          if ((next[slug] || 0) <= 1) delete next[slug];
          else next[slug] -= 1;
          return next;
        }),
      clear: () => cartStore.update(() => ({})),
    };
  }, [items, products]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
