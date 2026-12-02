import CartView from "@/components/shop/CartView";

export const metadata = { title: "Your cart — Agrova Farms" };

export default function CartPage() {
  return (
    <main className="mx-auto max-w-2xl px-4 pt-28 sm:px-6">
      <CartView />
    </main>
  );
}
