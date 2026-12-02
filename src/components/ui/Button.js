"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "motion/react";

// Every button on the site: when pressed it shrinks into a circle and spins like a loader.
//
//   <Button href="/shop">Shop</Button>                      → morphs, then navigates
//   <Button type="submit" loading={busy}>Save</Button>       → morphs while `busy` is true
//   <Button onClick={async () => {...}}>Do it</Button>       → morphs until the promise settles
//   <Button href="https://wa.me/..." external>Send</Button>  → opens new tab, morphs briefly

const variants = {
  harvest: "bg-harvest hover:bg-harvest-dark text-white",
  forest: "bg-forest hover:bg-forest-dark text-white",
  outline: "bg-white/80 hover:bg-white text-forest ring-1 ring-forest/15",
  white: "bg-white hover:bg-cream text-forest",
};

const spinnerColor = {
  harvest: "border-white/30 border-t-white",
  forest: "border-white/30 border-t-white",
  outline: "border-forest/20 border-t-forest",
  white: "border-forest/20 border-t-forest",
};

const sizes = {
  sm: "h-9 px-4 text-xs",
  md: "h-12 px-6 text-sm",
  lg: "h-14 px-6 text-sm sm:text-base",
};

const NAV_DELAY = 650; // ms of shrink animation before leaving the page

export default function Button({
  href,
  external = false,
  onClick,
  loading: controlled,
  type = "button",
  disabled = false,
  variant = "harvest",
  size = "md",
  className = "",
  children,
  ...props
}) {
  const router = useRouter();
  const pathname = usePathname();
  const ref = useRef(null);
  const timers = useRef([]);
  const [internal, setInternal] = useState(false);
  const [box, setBox] = useState(null); // measured { w, h } at the moment of the press

  const loading = controlled ?? internal;

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  function later(fn, ms) {
    timers.current.push(setTimeout(fn, ms));
  }

  function measure() {
    const r = ref.current?.getBoundingClientRect();
    if (r) setBox({ w: r.width, h: r.height });
  }

  async function handleClick(e) {
    if (loading || disabled) {
      e.preventDefault();
      return;
    }
    measure();

    // External link (e.g. WhatsApp): let the browser open it right away, just play the animation
    if (href && external) {
      setInternal(true);
      later(() => setInternal(false), 1400);
      return;
    }

    // Internal link: shrink, spin, then navigate
    if (href) {
      e.preventDefault();
      setInternal(true);
      router.prefetch(href);
      const [path] = href.split("#");
      const samePage = !path || path === pathname;
      later(() => router.push(href), NAV_DELAY);
      // Same-page anchors (e.g. /shop#eggs on /shop) don't unmount us — reset afterwards
      later(() => setInternal(false), samePage ? NAV_DELAY + 300 : 6000);
      return;
    }

    // Action button
    if (onClick) {
      const result = onClick(e);
      if (result && typeof result.then === "function" && controlled === undefined) {
        setInternal(true);
        try {
          await result;
        } finally {
          setInternal(false);
        }
      }
    }
  }

  const Tag = href ? motion.a : motion.button;
  const linkProps = href
    ? { href, ...(external ? { target: "_blank", rel: "noopener noreferrer" } : {}) }
    : { type, disabled: disabled || loading };

  return (
    // The wrapper keeps the button's original space, so nothing around it jumps while it shrinks
    <span
      className={`inline-flex justify-center ${className}`}
      style={loading && box ? { width: box.w, minWidth: box.w } : undefined}
    >
      <Tag
        ref={ref}
        {...linkProps}
        {...props}
        onClick={handleClick}
        onMouseEnter={href && !external ? () => router.prefetch(href) : undefined}
        aria-busy={loading || undefined}
        aria-disabled={disabled || undefined}
        initial={false}
        animate={{ width: loading && box ? box.h : box ? box.w : "100%" }}
        onAnimationComplete={() => !loading && setBox(null)}
        transition={{ type: "spring", stiffness: 260, damping: 26 }}
        className={`relative inline-flex w-full shrink-0 items-center justify-center overflow-hidden rounded-full font-semibold transition-[background-color,padding,opacity] ${
          sizes[size]
        } ${variants[variant]} ${loading ? "!px-0" : ""} ${disabled ? "pointer-events-none opacity-40" : ""}`}
      >
        <span
          className={`flex items-center gap-2 whitespace-nowrap transition-opacity duration-150 ${
            loading ? "opacity-0" : "opacity-100"
          }`}
        >
          {children}
        </span>
        {loading && (
          <motion.span
            initial={{ opacity: 0, scale: 0.4 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.18, duration: 0.2 }}
            className="absolute inset-0 flex items-center justify-center"
          >
            <span className={`block h-5 w-5 animate-spin rounded-full border-[3px] ${spinnerColor[variant]}`} />
          </motion.span>
        )}
      </Tag>
    </span>
  );
}
