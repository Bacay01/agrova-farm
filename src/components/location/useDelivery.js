"use client";

import { useSyncExternalStore } from "react";
import { useAuth } from "@/components/account/AuthProvider";
import { deliveryStore } from "@/components/location/deliveryStore";

// The address the order will go to: signed-in default address, else the guest's saved pick.
export function useDelivery() {
  const { user } = useAuth();
  const guest = useSyncExternalStore(deliveryStore.subscribe, deliveryStore.getSnapshot, deliveryStore.getServerSnapshot);
  const fromUser = user?.addresses?.find((a) => a.isDefault) || user?.addresses?.[0];
  return fromUser || guest || null;
}
