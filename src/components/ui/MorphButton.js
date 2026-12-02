"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";

// Button that shrinks into a circle and spins like a loader, then navigates.
// It keeps spinning until the next page has loaded.
export default function MorphButton({ href, children, className = "" }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  function go() {
    if (loading) return;
    setLoading(true);
    router.prefetch(href);
    // let the shrink animation play before leaving the page
    setTimeout(() => router.push(href), 650);
  }

  return (
    <div className="flex w-full justify-center">
      <motion.button
        type="button"
        onClick={go}
        onMouseEnter={() => router.prefetch(href)}
        aria-busy={loading}
        initial={false}
        animate={{ width: loading ? 56 : "100%" }}
        transition={{ type: "spring", stiffness: 260, damping: 26 }}
        className={`relative flex h-14 items-center justify-center overflow-hidden rounded-full bg-harvest font-semibold text-white transition-colors hover:bg-harvest-dark ${className}`}
      >
        <AnimatePresence mode="wait" initial={false}>
          {loading ? (
            <motion.span
              key="spinner"
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2, duration: 0.2 }}
              className="block h-6 w-6 animate-spin rounded-full border-[3px] border-white/30 border-t-white"
            />
          ) : (
            <motion.span
              key="label"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.1 } }}
              className="flex items-center gap-2 whitespace-nowrap text-sm"
            >
              {children}
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>
    </div>
  );
}
