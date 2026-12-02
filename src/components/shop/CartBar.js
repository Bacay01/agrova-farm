"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ShoppingBag } from "lucide-react";
import { useCart } from "@/components/shop/CartProvider";
import { naira } from "@/lib/format";

// Sticky green "View cart" bar — appears once something is in the cart.
export default function CartBar() {
  const { count, total } = useCart();
  const pathname = usePathname();
  const isHome = pathname === "/";
  // On the home page, wait until the hero is scrolled past so the bar doesn't cover its buttons
  const [pastHero, setPastHero] = useState(false);
  useEffect(() => {
    if (!isHome) return;
    const onScroll = () => setPastHero(window.scrollY > window.innerHeight * 0.6);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [isHome]);
  const show = count > 0 && !["/cart", "/checkout"].includes(pathname) && (!isHome || pastHero);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed inset-x-0 bottom-20 z-40 px-4 md:bottom-6"
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
        >
          <Link
            href="/cart"
            className="mx-auto flex max-w-md items-center justify-between rounded-full bg-forest py-2 pl-2 pr-5 text-white shadow-2xl transition hover:bg-forest-dark"
          >
            <span className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-harvest text-sm font-bold">{count}</span>
              <span className="flex items-center gap-2 text-sm font-semibold">
                <ShoppingBag size={16} /> View cart
              </span>
            </span>
            <span className="text-sm font-bold">{naira(total)}</span>
          </Link>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
