"use client";

import { usePathname } from "next/navigation";

// Full-screen app pages (maps) hide the navbar, tabs and footer
export function isFullscreen(pathname) {
  return pathname === "/location" || /^\/orders\/[^/]+$/.test(pathname || "") || (pathname || "").startsWith("/admin");
}

export default function HideOn({ children }) {
  const pathname = usePathname();
  if (isFullscreen(pathname)) return null;
  return children;
}
