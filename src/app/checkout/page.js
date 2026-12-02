import CheckoutView from "@/components/orders/CheckoutView";

export const metadata = { title: "Checkout — Agrova Farms" };

export default function CheckoutPage() {
  return (
    <main className="mx-auto max-w-xl px-4 pt-28 sm:px-6">
      <CheckoutView />
    </main>
  );
}
