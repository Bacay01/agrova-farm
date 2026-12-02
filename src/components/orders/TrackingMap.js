"use client";

import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";

// Farm → customer map with a dashed route and the rider moving along it.
// (Straight line for now — the rider's real GPS can replace `progress` later.)
export default function TrackingMap({ farm, dest, progress = 0, className = "" }) {
  const boxRef = useRef(null);
  const state = useRef({});

  useEffect(() => {
    let cancelled = false;
    import("leaflet").then((mod) => {
      const L = mod.default || mod;
      if (cancelled || !boxRef.current) return;

      const map = L.map(boxRef.current, { zoomControl: false, attributionControl: true });
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(map);

      const pin = (html, size) => L.divIcon({ html, className: "", iconSize: [size, size], iconAnchor: [size / 2, size / 2] });

      L.polyline(
        [
          [farm.lat, farm.lng],
          [dest.lat, dest.lng],
        ],
        { color: "#0f4d3a", weight: 4, opacity: 0.7, dashArray: "2 10", lineCap: "round" }
      ).addTo(map);

      L.marker([farm.lat, farm.lng], {
        icon: pin('<div class="track-pin track-farm">A</div>', 34),
        interactive: false,
      }).addTo(map);
      L.marker([dest.lat, dest.lng], {
        icon: pin('<div class="track-pin track-home"></div>', 30),
        interactive: false,
      }).addTo(map);

      const rider = L.marker([farm.lat, farm.lng], {
        icon: pin('<div class="track-rider"><span></span></div>', 44),
        interactive: false,
        zIndexOffset: 1000,
      }).addTo(map);

      map.fitBounds(
        [
          [farm.lat, farm.lng],
          [dest.lat, dest.lng],
        ],
        { padding: [60, 60], maxZoom: 15 }
      );

      state.current = { map, rider };
      moveRider(state.current.progress ?? 0);
    });

    return () => {
      cancelled = true;
      state.current.map?.remove();
      state.current = {};
    };
    // farm/dest are fixed for an order
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function moveRider(p) {
    const { rider } = state.current;
    if (!rider) return;
    rider.setLatLng([farm.lat + (dest.lat - farm.lat) * p, farm.lng + (dest.lng - farm.lng) * p]);
    rider.setOpacity(p > 0 ? 1 : 0);
  }

  useEffect(() => {
    state.current.progress = progress;
    moveRider(progress);
  });

  return <div ref={boxRef} className={`bg-cream-dark ${className}`} />;
}
