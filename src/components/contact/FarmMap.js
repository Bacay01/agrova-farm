"use client";

import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";

// Small map with the farm pin, for the Contact page
export default function FarmMap({ lat, lng, label, className = "" }) {
  const boxRef = useRef(null);

  useEffect(() => {
    let map;
    let cancelled = false;
    import("leaflet").then((mod) => {
      const L = mod.default || mod;
      if (cancelled || !boxRef.current) return;
      map = L.map(boxRef.current, { center: [lat, lng], zoom: 14, scrollWheelZoom: false });
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(map);
      L.marker([lat, lng], {
        icon: L.divIcon({ html: '<div class="track-pin track-farm">A</div>', className: "", iconSize: [40, 40], iconAnchor: [20, 20] }),
        title: label,
      }).addTo(map);
    });
    return () => {
      cancelled = true;
      map?.remove();
    };
  }, [lat, lng, label]);

  return <div ref={boxRef} className={`relative isolate z-0 bg-cream-dark ${className}`} />;
}
