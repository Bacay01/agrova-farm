"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { siteConfig } from "@/config/site";

const STORAGE_KEY = "agrova-splash-seen";
const MESSAGES = ["Gathering fresh produce", "Feeding the animals", "Almost there"];
const DURATION = 2800; // ms the splash stays up

// Only the logo card. It sits on top of the Hero's drifting wall,
// so there is ONE wall on the page (much lighter than two).
export default function Splash() {
  const [visible, setVisible] = useState(true);
  const [step, setStep] = useState(0);

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem(STORAGE_KEY) === "1";
    } catch {}
    // Already played this session: the inline script in layout.js has hidden it with CSS.
    if (seen) return;

    const root = document.documentElement;
    root.dataset.splash = "playing";
    document.body.style.overflow = "hidden";

    const tick = setInterval(() => setStep((s) => Math.min(s + 1, MESSAGES.length - 1)), DURATION / MESSAGES.length);
    const done = setTimeout(() => {
      setVisible(false);
      root.dataset.splash = "seen";
      document.body.style.overflow = "";
      window.dispatchEvent(new Event("agrova:splash-done"));
      try {
        sessionStorage.setItem(STORAGE_KEY, "1");
      } catch {}
    }, DURATION);

    return () => {
      clearInterval(tick);
      clearTimeout(done);
      document.body.style.overflow = "";
    };
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <div id="splash" className="pointer-events-none fixed inset-0 z-[100] flex items-center justify-center p-6">
          <motion.div
            className="w-full max-w-[17rem] rounded-[2rem] bg-white px-8 py-9 text-center shadow-2xl"
            initial={{ opacity: 0, y: 24, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.85, y: -40, transition: { duration: 0.5 } }}
            transition={{ delay: 0.25, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className="text-4xl font-extrabold tracking-tight text-forest">
              {siteConfig.name}
              <span className="text-harvest">.</span>
            </p>

            <div className="mx-auto mt-5 h-1 w-24 overflow-hidden rounded-full bg-forest-light">
              <motion.div
                className="h-full rounded-full bg-harvest"
                initial={{ width: "0%" }}
                animate={{ width: "100%" }}
                transition={{ duration: DURATION / 1000 - 0.3, ease: "easeInOut" }}
              />
            </div>

            <AnimatePresence mode="wait">
              <motion.p
                key={step}
                className="mt-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.25 }}
              >
                {MESSAGES[step]}
              </motion.p>
            </AnimatePresence>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
