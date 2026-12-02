import OrdersList from "@/components/orders/OrdersList";

export const metadata = { title: "Your orders — Agrova Farms" };

export default function OrdersPage() {
  return (
    <main className="mx-auto max-w-xl px-4 pt-28 sm:px-6">
      <OrdersList />
    </main>
  );
}
