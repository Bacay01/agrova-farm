"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import PhotoWall from "@/components/home/PhotoWall";
import Button from "@/components/ui/Button";
import { siteConfig } from "@/config/site";
import { ArrowRight } from "lucide-react";

export default function Hero() {
  // Wait for the splash to finish so the card slides up as the splash fades away.
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const onDone = () => setReady(true);
    // Splash already played this session → animate in right away.
    const t = document.documentElement.dataset.splash === "seen" ? setTimeout(onDone, 50) : null;
    window.addEventListener("agrova:splash-done", onDone);
    return () => {
      clearTimeout(t);
      window.removeEventListener("agrova:splash-done", onDone);
    };
  }, []);

  return (
    <section className="relative min-h-[100svh] overflow-hidden">
      {/* The drifting wall — the splash card sits on top of this same wall */}
      <PhotoWall />
      {/* Cream veil fades in when the splash leaves — softens the wall behind the card */}
      <motion.div
        className="absolute inset-0 bg-gradient-to-b from-cream/45 via-cream/35 to-cream/85"
        initial={{ opacity: 0 }}
        animate={{ opacity: ready ? 1 : 0 }}
        transition={{ duration: 0.8 }}
      />

      <div className="relative mx-auto flex min-h-[100svh] max-w-6xl items-end px-4 pb-24 pt-28 sm:items-center sm:pb-16 sm:px-6">
        <motion.div
          className="w-full rounded-[2rem] bg-white p-6 shadow-2xl sm:max-w-md sm:p-8"
          initial={{ opacity: 0, y: 60 }}
          animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 60 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
        >
          <span className="inline-block rounded-full bg-harvest-light px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-harvest-dark">
            Mixed farm · Nigeria
          </span>
          <h1 className="mt-4 text-3xl font-extrabold leading-[1.1] tracking-tight text-ink sm:text-4xl">
            Raised right.
            <br />
            <span className="text-harvest">Delivered fresh.</span>
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">{siteConfig.description}</p>

          <div className="mt-6 flex flex-col gap-3">
            <Button href="/shop" size="lg" className="w-full">
              Order fresh produce <ArrowRight size={16} />
            </Button>
            <div className="grid grid-cols-2 gap-3">
              <Button href="/visits" variant="forest" className="w-full">
                Book a visit
              </Button>
              <Button href="/investors" variant="outline" className="w-full">
                Partner
              </Button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
