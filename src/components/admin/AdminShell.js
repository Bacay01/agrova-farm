"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, ExternalLink, LayoutDashboard, Mail, Package, Receipt } from "lucide-react";
import { useAuth } from "@/components/account/AuthProvider";
import Avatar from "@/components/account/Avatar";
import Button from "@/components/ui/Button";

const NAV = [
  { href: "/admin", label: "Overview", Icon: LayoutDashboard },
  { href: "/admin/orders", label: "Orders", Icon: Receipt },
  { href: "/admin/products", label: "Products", Icon: Package },
  { href: "/admin/visits", label: "Visits", Icon: CalendarDays },
  { href: "/admin/messages", label: "Messages", Icon: Mail },
];

export default function AdminShell({ children }) {
  const pathname = usePathname();
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-[100svh] items-center justify-center">
        <span className="h-10 w-10 animate-spin rounded-full border-4 border-forest/20 border-t-forest" />
      </div>
    );
  }

  if (!user || !user.isAdmin) {
    return (
      <div className="flex min-h-[100svh] items-center justify-center bg-cream p-4">
        <div className="max-w-sm rounded-[2rem] bg-white p-8 text-center shadow-xl">
          <h1 className="text-2xl font-extrabold">Farm admin</h1>
          <p className="mt-2 text-sm text-muted">
            {user ? "Your account doesn't have admin access." : "Sign in with an admin account to continue."}
          </p>
          <div className="mt-6 flex justify-center gap-3">
            {!user && <Button href="/login?next=/admin">Sign in</Button>}
            <Button href="/" variant="outline">
              Back to site
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[100svh] bg-[#f7f5f0] md:flex">
      {/* Sidebar (desktop) / top bar (mobile) */}
      <aside className="sticky top-0 z-30 bg-forest-dark text-white md:h-[100svh] md:w-60 md:shrink-0">
        <div className="flex items-center justify-between px-5 py-4 md:block md:py-6">
          <Link href="/admin" className="text-xl font-extrabold">
            Agrova<span className="text-harvest">.</span> <span className="text-sm font-semibold text-white/60">Admin</span>
          </Link>
          <Link href="/profile" className="md:hidden">
            <Avatar user={user} size={34} className="!ring-0" />
          </Link>
        </div>
        <nav className="no-scrollbar flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:px-3">
          {NAV.map(({ href, label, Icon }) => {
            const active = href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={`flex shrink-0 items-center gap-3 rounded-full px-4 py-2.5 text-sm font-semibold transition md:rounded-2xl ${
                  active ? "bg-white text-forest" : "text-white/75 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon size={17} /> {label}
              </Link>
            );
          })}
        </nav>
        <div className="hidden px-6 md:absolute md:bottom-6 md:block">
          <Link href="/" className="flex items-center gap-2 text-sm text-white/60 hover:text-white">
            <ExternalLink size={14} /> View site
          </Link>
          <div className="mt-4 flex items-center gap-3">
            <Avatar user={user} size={34} className="!ring-0" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{user.name}</p>
              <p className="truncate text-xs text-white/50">{user.email}</p>
            </div>
          </div>
        </div>
      </aside>
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-8 sm:py-8">{children}</main>
    </div>
  );
}
