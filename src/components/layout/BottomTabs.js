"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, Handshake, House, Store, User } from "lucide-react";
import Avatar from "@/components/account/Avatar";
import { useAuth } from "@/components/account/AuthProvider";
import { isFullscreen } from "@/components/layout/HideOn";

const tabs = [
  { label: "Home", href: "/", Icon: House },
  { label: "Shop", href: "/shop", Icon: Store },
  { label: "Visit", href: "/visits", Icon: CalendarDays },
  { label: "Partner", href: "/investors", Icon: Handshake },
  { label: "Profile", href: "/profile", Icon: User },
];

// App-style tab bar on phones only (hidden from md up, where the navbar shows links).
export default function BottomTabs() {
  const pathname = usePathname();
  const { user } = useAuth();
  if (isFullscreen(pathname)) return null;

  return (
    <nav className="site-chrome fixed inset-x-0 bottom-0 z-40 border-t border-black/5 bg-white pb-[env(safe-area-inset-bottom)] md:hidden">
      <ul className="grid grid-cols-5">
        {tabs.map(({ label, href, Icon }) => {
          const active = pathname === href;
          const showAvatar = href === "/profile" && user;
          return (
            <li key={href}>
              <Link href={href} className={`flex flex-col items-center gap-1 py-2.5 text-[10px] font-semibold ${active ? "text-forest" : "text-muted"}`}>
                <span className={`flex h-7 w-12 items-center justify-center rounded-full transition ${active ? "bg-forest-light" : ""}`}>
                  {showAvatar ? <Avatar user={user} size={24} className="!ring-0" /> : <Icon size={18} strokeWidth={active ? 2.5 : 2} />}
                </span>
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
