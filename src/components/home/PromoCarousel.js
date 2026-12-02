"use client";

import { useEffect, useRef, useState } from "react";
import Photo from "@/components/ui/Photo";
import Button from "@/components/ui/Button";
import { banners } from "@/lib/catalog";

const tones = {
  cream: "bg-cream text-ink",
  forest: "bg-forest text-white",
  harvest: "bg-harvest-light text-ink",
};

// Auto-sliding promo banners. Swipeable on phones (native scroll-snap).
export default function PromoCarousel() {
  const trackRef = useRef(null);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => {
      const track = trackRef.current;
      if (!track) return;
      const next = (active + 1) % banners.length;
      track.scrollTo({ left: track.children[next].offsetLeft - track.offsetLeft, behavior: "smooth" });
    }, 4500);
    return () => clearInterval(id);
  }, [active, paused]);

  function onScroll() {
    const track = trackRef.current;
    if (!track) return;
    const width = track.children[0]?.offsetWidth || 1;
    setActive(Math.round(track.scrollLeft / (width + 16)));
  }

  return (
    <div onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onTouchStart={() => setPaused(true)}>
      <div
        ref={trackRef}
        onScroll={onScroll}
        className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 sm:-mx-6 sm:px-6"
      >
        {banners.map((b) => (
          <div
            key={b.title}
            className={`relative flex min-h-44 w-[88%] shrink-0 snap-start overflow-hidden rounded-card sm:w-[70%] lg:w-[48%] ${tones[b.tone]}`}
          >
            <div className="relative z-10 flex w-3/5 flex-col justify-between p-5">
              <div>
                <span className="inline-block rounded-full bg-harvest px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                  {b.tag}
                </span>
                <p className="mt-3 text-base font-bold leading-snug sm:text-lg">{b.title}</p>
              </div>
              <Button href={b.href} size="sm" variant={b.tone === "forest" ? "white" : "forest"} className="mt-4 w-fit">
                {b.cta}
              </Button>
            </div>
            <Photo src={b.image} alt={b.title} sizes="(min-width: 1024px) 25vw, 45vw" className="absolute inset-y-0 right-0 w-2/5" />
          </div>
        ))}
      </div>

      <div className="mt-3 flex justify-center gap-1.5">
        {banners.map((b, i) => (
          <span
            key={b.title}
            className={`h-1.5 rounded-full transition-all duration-300 ${i === active ? "w-5 bg-forest" : "w-1.5 bg-forest/20"}`}
          />
        ))}
      </div>
    </div>
  );
}
