"use client";

import { Minus, Plus, Trash2 } from "lucide-react";
import Photo from "@/components/ui/Photo";
import Button from "@/components/ui/Button";
import { useCart } from "@/components/shop/CartProvider";
import { naira } from "@/lib/format";

export default function CartView() {
  const { lines, total, count, add, remove, clear } = useCart();

  if (!lines.length) {
    return (
      <div className="rounded-card bg-cream p-10 text-center">
        <h1 className="text-2xl font-extrabold">Your cart is empty</h1>
        <p className="mt-2 text-sm text-muted">Browse fresh poultry, livestock, fish, eggs and crops.</p>
        <Button href="/shop" className="mt-6">
          Go to shop
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between">
        <h1 className="text-3xl font-extrabold tracking-tight">Your cart</h1>
        <button onClick={clear} className="text-sm font-semibold text-muted hover:text-harvest">
          Clear all
        </button>
      </div>

      <ul className="divide-y divide-black/5 rounded-card bg-white ring-1 ring-black/5">
        {lines.map(({ product, qty }) => (
          <li key={product.slug} className="flex items-center gap-4 p-4">
            <Photo src={product.image} alt={product.name} sizes="64px" className="h-16 w-16 shrink-0 rounded-2xl" />
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">{product.name}</p>
              <p className="text-xs text-muted">
                {naira(product.price)} {product.unit}
              </p>
              {product.trackStock && qty > product.stock && (
                <p className="text-xs font-semibold text-harvest-dark">
                  {product.stock === 0 ? "Sold out — please remove" : `Only ${product.stock} left`}
                </p>
              )}
            </div>
            <div className="flex items-center gap-2 rounded-full bg-cream p-1">
              <button onClick={() => remove(product.slug)} aria-label="Remove one" className="flex h-7 w-7 items-center justify-center rounded-full bg-white">
                {qty === 1 ? <Trash2 size={14} /> : <Minus size={14} />}
              </button>
              <span className="w-5 text-center text-sm font-bold">{qty}</span>
              <button
                onClick={() => add(product.slug)}
                disabled={product.trackStock && qty >= product.stock}
                aria-label="Add one"
                className="flex h-7 w-7 items-center justify-center rounded-full bg-white disabled:opacity-30"
              >
                <Plus size={14} />
              </button>
            </div>
          </li>
        ))}
      </ul>

      <div className="flex items-center justify-between rounded-card bg-forest-light px-5 py-4">
        <span className="font-semibold text-forest">
          Subtotal · {count} item{count === 1 ? "" : "s"}
        </span>
        <span className="text-xl font-extrabold text-forest">{naira(total)}</span>
      </div>
      <p className="-mt-3 text-xs text-muted">Delivery fee is calculated from your location at checkout.</p>

      <Button href="/checkout" size="lg" className="w-full">
        Proceed to checkout
      </Button>
      <Button href="/shop" variant="outline" className="w-full">
        Continue shopping
      </Button>
    </div>
  );
}
