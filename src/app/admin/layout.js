import { Suspense } from "react";
import AdminShell from "@/components/admin/AdminShell";

export const metadata = { title: "Admin — Agrova Farms", robots: { index: false } };

export default function AdminLayout({ children }) {
  return (
    <Suspense fallback={null}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}
