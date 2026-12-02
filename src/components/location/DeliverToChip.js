"use client";

import Link from "next/link";
import { ChevronRight, MapPin } from "lucide-react";
import { useDelivery } from "@/components/location/useDelivery";

// "Deliver to · Bodija, Ibadan ›" — like the top of the inspo home screen
export default function DeliverToChip({ className = "" }) {
  const delivery = useDelivery();
  return (
    <Link
      href="/location"
      className={`flex min-w-0 items-center gap-2 rounded-full bg-cream px-3 py-1.5 text-left transition hover:bg-cream-dark ${className}`}
    >
      <MapPin size={15} className="shrink-0 text-harvest" />
      <span className="min-w-0 leading-tight">
        <span className="block text-[10px] font-semibold uppercase tracking-wider text-muted">Deliver to</span>
        <span className="block max-w-[11rem] truncate text-xs font-bold text-ink">
          {delivery ? delivery.address : "Set your location"}
        </span>
      </span>
      <ChevronRight size={14} className="shrink-0 text-muted" />
    </Link>
  );
}
