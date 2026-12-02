"use client";

import { useEffect, useRef, useState } from "react";

// Animated number: counts up from 0 when it scrolls into view.
// Takes the same text you'd write normally, e.g. "5,000+", "120+", "40", "₦2.5m".
function parse(value) {
  const match = String(value).match(/^(\D*)([\d,]+(?:\.\d+)?)(.*)$/);
  if (!match) return null;
  const [, prefix, num, suffix] = match;
  const decimals = num.includes(".") ? num.split(".")[1].length : 0;
  return { prefix, target: Number(num.replace(/,/g, "")), suffix, decimals, commas: num.includes(",") };
}

function format(n, { prefix, suffix, decimals, commas }) {
  const text = commas
    ? n.toLocaleString("en-NG", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
    : n.toFixed(decimals);
  return `${prefix}${text}${suffix}`;
}

export default function CountUp({ value, duration = 1800, className = "" }) {
  const ref = useRef(null);
  const parsed = parse(value);
  const [shown, setShown] = useState(String(value)); // real number for no-JS / search engines

  useEffect(() => {
    const el = ref.current;
    if (!el || !parsed) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame;
    let started = false;
    const run = () => {
      started = true;
      const start = performance.now();
      const tick = (now) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3); // fast start, gentle finish
        const n = parsed.decimals ? parsed.target * eased : Math.round(parsed.target * eased);
        setShown(format(n, parsed));
        if (t < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };

    // Reset to zero, then count once at least half of it is on screen
    frame = requestAnimationFrame(() => !started && setShown(format(0, parsed)));
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started) {
          cancelAnimationFrame(frame);
          run();
          io.disconnect();
        }
      },
      { threshold: 0.5 }
    );
    io.observe(el);

    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
    };
    // value is static per stat
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, duration]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {shown}
    </span>
  );
}
