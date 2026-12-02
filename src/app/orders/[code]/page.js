import { Suspense } from "react";
import OrderTracking from "@/components/orders/OrderTracking";

export const metadata = { title: "Track your delivery — Agrova Farms" };

export default function OrderPage() {
  return (
    <Suspense fallback={<div className="min-h-[100svh] bg-cream" />}>
      <OrderTracking />
    </Suspense>
  );
}
