"use client";

import { useEffect, useImperativeHandle, useRef } from "react";
import "leaflet/dist/leaflet.css";

// Map with a fixed pin in the middle: the person drags the MAP under the pin,
// like Uber/Chowdeck/the inspo. When it stops moving we report the centre point.
export default function DeliveryMap({ ref, initial, onMoveStart, onMoveEnd, className = "" }) {
  const boxRef = useRef(null);
  const mapRef = useRef(null);
  const cb = useRef({ onMoveStart, onMoveEnd, initial });

  useEffect(() => {
    cb.current = { onMoveStart, onMoveEnd, initial };
  });

  useImperativeHandle(ref, () => ({
    flyTo(lat, lng, zoom = 16) {
      mapRef.current?.flyTo([lat, lng], zoom, { duration: 1 });
    },
  }));

  useEffect(() => {
    let map;
    let cancelled = false;

    // Leaflet touches `window`, so load it only in the browser
    import("leaflet").then((mod) => {
      const L = mod.default || mod;
      if (cancelled || !boxRef.current) return;

      const start = cb.current.initial; // latest value, read after Leaflet has loaded
      map = L.map(boxRef.current, {
        center: [start.lat, start.lng],
        zoom: start.zoom || 15,
        zoomControl: false,
        attributionControl: true,
      });
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(map);
      L.control.zoom({ position: "bottomright" }).addTo(map);

      map.on("movestart", () => cb.current.onMoveStart?.());
      map.on("moveend", () => {
        const c = map.getCenter();
        cb.current.onMoveEnd?.(Number(c.lat.toFixed(6)), Number(c.lng.toFixed(6)));
      });

      mapRef.current = map;
      const c = map.getCenter();
      cb.current.onMoveEnd?.(c.lat, c.lng);
    });

    return () => {
      cancelled = true;
      map?.remove();
      mapRef.current = null;
    };
  }, []);

  return (
    <div className={`relative ${className}`}>
      <div ref={boxRef} className="absolute inset-0 z-0 bg-cream-dark" />

      {/* Fixed centre pin (pure CSS) */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 z-[500] -translate-x-1/2 -translate-y-full">
        <div className="flex flex-col items-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-full rounded-br-none bg-harvest shadow-lg [transform:rotate(45deg)]">
            <div className="h-3.5 w-3.5 rounded-full bg-white" />
          </div>
          <div className="mt-1 h-1.5 w-4 rounded-full bg-black/25 blur-[1px]" />
        </div>
      </div>
    </div>
  );
}
