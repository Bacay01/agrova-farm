"use client";

import { Minus, Plus } from "lucide-react";
import { useCart } from "@/components/shop/CartProvider";

// Round "+" on the photo; turns into a − 1 + stepper once added.
export default function QtyButton({ slug, max, className = "" }) {
  const { qtyOf, add, remove } = useCart();
  const qty = qtyOf(slug);
  const atMax = max !== undefined && qty >= max;

  if (qty === 0) {
    return (
      <button
        onClick={() => add(slug)}
        aria-label="Add to cart"
        className={`flex h-8 w-8 items-center justify-center rounded-full bg-white text-forest shadow-md transition hover:bg-forest hover:text-white active:scale-90 ${className}`}
      >
        <Plus size={16} strokeWidth={2.5} />
      </button>
    );
  }

  return (
    <div className={`flex items-center gap-1 rounded-full bg-forest p-1 text-white shadow-md ${className}`}>
      <button onClick={() => remove(slug)} aria-label="Remove one" className="flex h-6 w-6 items-center justify-center rounded-full hover:bg-white/15">
        <Minus size={14} strokeWidth={2.5} />
      </button>
      <span className="min-w-4 text-center text-xs font-bold">{qty}</span>
      <button
        onClick={() => add(slug)}
        disabled={atMax}
        aria-label="Add one"
        className="flex h-6 w-6 items-center justify-center rounded-full hover:bg-white/15 disabled:opacity-30"
      >
        <Plus size={14} strokeWidth={2.5} />
      </button>
    </div>
  );
}
