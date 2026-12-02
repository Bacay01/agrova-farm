"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShoppingBag } from "lucide-react";
import Logo from "@/components/ui/Logo";
import Avatar from "@/components/account/Avatar";
import DeliverToChip from "@/components/location/DeliverToChip";
import { useCart } from "@/components/shop/CartProvider";
import { useAuth } from "@/components/account/AuthProvider";
import { isFullscreen } from "@/components/layout/HideOn";
import { siteConfig } from "@/config/site";

// Floating pill navbar (like the "Chop Chop" badge at the top of the inspo).
export default function Navbar() {
  const pathname = usePathname();
  const { count } = useCart();
  const { user, loading } = useAuth();

  if (isFullscreen(pathname)) return null;

  return (
    <header className="site-chrome fixed inset-x-0 top-0 z-50 px-4 pt-3 sm:px-6">
      <nav className="mx-auto flex max-w-6xl items-center justify-between gap-2 rounded-full bg-white/95 py-2 pl-5 pr-2 shadow-lg ring-1 ring-black/5">
        <Logo />

        <ul className="hidden items-center gap-1 lg:flex">
          {siteConfig.nav.slice(1).map((item) => {
            const active = pathname === item.href;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`rounded-full px-3 py-2 text-sm font-medium transition ${
                    active ? "bg-forest-light text-forest" : "text-ink/70 hover:text-forest"
                  }`}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="flex min-w-0 items-center gap-2">
          <DeliverToChip className="min-w-0" />

          <Link
            href="/cart"
            aria-label="Cart"
            className="relative flex h-10 shrink-0 items-center gap-2 rounded-full bg-forest px-3.5 text-sm font-semibold text-white transition hover:bg-forest-dark"
          >
            <ShoppingBag size={16} />
            {count > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-harvest px-1 text-[11px] font-bold">{count}</span>
            )}
          </Link>

          {!loading &&
            (user ? (
              <Link href="/profile" aria-label="Your profile" className="hidden shrink-0 md:block">
                <Avatar user={user} size={40} />
              </Link>
            ) : (
              <Link
                href="/login"
                className="hidden h-10 shrink-0 items-center rounded-full px-4 text-sm font-semibold text-forest ring-1 ring-forest/20 hover:bg-forest-light md:flex"
              >
                Sign in
              </Link>
            ))}
        </div>
      </nav>
    </header>
  );
}
