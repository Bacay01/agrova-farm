"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Briefcase, ChevronLeft, House, LoaderCircle, LocateFixed, MapPin, Search, X } from "lucide-react";
import DeliveryMap from "@/components/location/DeliveryMap";
import { useDelivery } from "@/components/location/useDelivery";
import { deliveryStore } from "@/components/location/deliveryStore";
import { api, useAuth } from "@/components/account/AuthProvider";
import { cities, reverseGeocode, searchPlaces } from "@/lib/geocode";
import Button from "@/components/ui/Button";

const LABELS = [
  { value: "Home", Icon: House },
  { value: "Work", Icon: Briefcase },
  { value: "Other", Icon: MapPin },
];

export default function LocationPicker() {
  const router = useRouter();
  const { user, setUser } = useAuth();
  const current = useDelivery();
  const mapRef = useRef(null);

  // Where the map opens: the current delivery address, else Ibadan
  const initial = {
    lat: current?.lat ?? cities[0].lat,
    lng: current?.lng ?? cities[0].lng,
    zoom: current ? 16 : 13,
  };
  // If the saved address arrives after the map opened (account still loading), move there once
  const touched = useRef(false);
  const flownTo = useRef(null);
  useEffect(() => {
    const key = current && `${current.lat},${current.lng}`;
    if (!current || touched.current || flownTo.current === key) return;
    flownTo.current = key;
    mapRef.current?.flyTo(current.lat, current.lng, 16);
  }, [current]);

  const [point, setPoint] = useState(null); // { lat, lng }
  const [address, setAddress] = useState("");
  const [looking, setLooking] = useState(false);
  const [label, setLabel] = useState("Home");
  const [landmark, setLandmark] = useState("");
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [locating, setLocating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const reverseAbort = useRef(null);
  const skipReverse = useRef(false);

  // --- Map moved: look up the street under the pin ---
  function onMoveEnd(lat, lng) {
    setPoint({ lat, lng });
    if (skipReverse.current) {
      skipReverse.current = false;
      setLooking(false);
      return;
    }
    reverseAbort.current?.abort();
    const ctrl = new AbortController();
    reverseAbort.current = ctrl;
    setLooking(true);
    reverseGeocode(lat, lng, ctrl.signal)
      .then((text) => setAddress(text || "Pinned location"))
      .catch((e) => e.name !== "AbortError" && setAddress("Pinned location"))
      .finally(() => !ctrl.signal.aborted && setLooking(false));
  }

  // --- Search box (debounced) ---
  useEffect(() => {
    const q = query.trim();
    if (q.length < 3) return;
    const ctrl = new AbortController();
    const t = setTimeout(() => {
      setSearching(true);
      searchPlaces(q, ctrl.signal)
        .then(setResults)
        .catch(() => {})
        .finally(() => !ctrl.signal.aborted && setSearching(false));
    }, 500);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [query]);

  function pickResult(r) {
    touched.current = true;
    skipReverse.current = true; // we already have a good name for this place
    setAddress(r.title);
    setResults([]);
    setQuery("");
    mapRef.current?.flyTo(r.lat, r.lng, 17);
  }

  // --- GPS ---
  function useMyLocation() {
    setError("");
    touched.current = true;
    if (!navigator.geolocation) return setError("Your browser can't share location. Search for your street instead.");
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        mapRef.current?.flyTo(pos.coords.latitude, pos.coords.longitude, 17);
      },
      (err) => {
        setLocating(false);
        setError(
          err.code === 1
            ? "Location is blocked. Allow location for this site in your browser settings, or search for your street."
            : "We couldn't get your location. Search for your street instead."
        );
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 }
    );
  }

  // --- Save ---
  function goBack() {
    const ret = new URLSearchParams(window.location.search).get("return");
    router.push(ret?.startsWith("/") ? ret : "/shop");
  }

  async function confirm() {
    if (!point || !address) return;
    setSaving(true);
    setError("");
    const value = { label, address, landmark, lat: point.lat, lng: point.lng };
    try {
      if (user) {
        const data = await api("/api/profile/addresses", { method: "POST", body: value });
        setUser(data.user);
      } else {
        deliveryStore.set(value);
      }
      goBack();
    } catch (e) {
      setError(e.message);
      setSaving(false);
    }
  }

  async function chooseSaved(a) {
    if (user && !a.isDefault) {
      const data = await api("/api/profile/addresses", { method: "PATCH", body: { id: a.id } }).catch(() => null);
      if (data) setUser(data.user);
    }
    goBack();
  }

  const showResults = query.trim().length >= 3 && results.length > 0;

  return (
    <main className="flex min-h-[100svh] flex-col bg-white md:flex-row">
      {/* Map */}
      <div className="relative h-[44svh] shrink-0 md:sticky md:top-0 md:h-[100svh] md:flex-1">
        <DeliveryMap
          ref={mapRef}
          initial={initial}
          onMoveStart={() => {
            touched.current = true;
            setLooking(true);
          }}
          onMoveEnd={onMoveEnd}
          className="h-full w-full"
        />
        <button
          onClick={goBack}
          aria-label="Go back"
          className="absolute left-4 top-4 z-[600] flex h-11 w-11 items-center justify-center rounded-full bg-white shadow-lg"
        >
          <ChevronLeft size={20} />
        </button>
        <button
          onClick={useMyLocation}
          aria-label="Use my current location"
          className="absolute right-4 top-4 z-[600] flex h-11 w-11 items-center justify-center rounded-full bg-white text-forest shadow-lg"
        >
          {locating ? <LoaderCircle size={20} className="animate-spin" /> : <LocateFixed size={20} />}
        </button>
      </div>

      {/* Bottom sheet */}
      <section className="relative z-10 -mt-6 flex-1 rounded-t-[2rem] bg-white px-5 pb-32 pt-3 shadow-[0_-10px_30px_rgba(0,0,0,0.08)] md:mt-0 md:max-w-md md:overflow-y-auto md:rounded-none md:pt-24 md:shadow-none">
        <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-black/10 md:hidden" />
        <h1 className="text-2xl font-extrabold tracking-tight">Where should we deliver?</h1>
        <p className="mt-1 text-sm text-muted">Move the map to put the pin on your gate, or search your street.</p>

        {/* Search */}
        <div className="relative mt-4">
          <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search for your street or estate"
            className="w-full rounded-2xl bg-cream py-3.5 pl-11 pr-10 text-sm outline-none focus:ring-2 focus:ring-forest"
          />
          {query && (
            <button onClick={() => setQuery("")} aria-label="Clear search" className="absolute right-3 top-1/2 -translate-y-1/2 text-muted">
              {searching ? <LoaderCircle size={16} className="animate-spin" /> : <X size={16} />}
            </button>
          )}
          {showResults && (
            <ul className="absolute inset-x-0 top-full z-20 mt-2 overflow-hidden rounded-2xl bg-white shadow-xl ring-1 ring-black/5">
              {results.map((r) => (
                <li key={r.id}>
                  <button onClick={() => pickResult(r)} className="flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-cream">
                    <MapPin size={16} className="mt-0.5 shrink-0 text-harvest" />
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold">{r.title}</span>
                      <span className="block truncate text-xs text-muted">{r.subtitle}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <button onClick={useMyLocation} className="mt-3 flex w-full items-center gap-3 rounded-2xl px-1 py-2 text-sm font-semibold text-forest">
          {locating ? <LoaderCircle size={17} className="animate-spin" /> : <LocateFixed size={17} />}
          Use my current location
        </button>

        {/* Pinned address */}
        <div className="mt-3 rounded-card bg-cream p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Delivering to</p>
          <p className="mt-1 min-h-6 font-semibold leading-snug">
            {looking ? <span className="text-muted">Finding address…</span> : address || "Move the map to set your pin"}
          </p>

          <input
            value={landmark}
            onChange={(e) => setLandmark(e.target.value)}
            placeholder="House no., landmark (e.g. blue gate opposite church)"
            className="mt-3 w-full rounded-2xl bg-white px-4 py-3 text-sm outline-none ring-1 ring-black/5 focus:ring-2 focus:ring-forest"
          />

          <div className="mt-3 flex gap-2">
            {LABELS.map(({ value, Icon }) => (
              <button
                key={value}
                onClick={() => setLabel(value)}
                className={`flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition ${
                  label === value ? "bg-forest text-white" : "bg-white text-ink ring-1 ring-black/10"
                }`}
              >
                <Icon size={14} /> {value}
              </button>
            ))}
          </div>
        </div>

        {error && <p className="mt-3 text-sm text-harvest-dark">{error}</p>}

        <Button
          onClick={confirm}
          loading={saving}
          disabled={!point || !address || looking}
          size="lg"
          className="mt-4 w-full"
        >
          Deliver here
        </Button>
        {!user && (
          <p className="mt-2 text-center text-xs text-muted">
            <Link href="/login?next=/location" className="font-semibold text-forest">
              Sign in
            </Link>{" "}
            to save addresses to your profile.
          </p>
        )}

        {/* Saved places */}
        {user?.addresses?.length > 0 && (
          <div className="mt-8">
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Saved places</p>
            <ul className="mt-2 divide-y divide-black/5">
              {user.addresses.map((a) => (
                <li key={a.id}>
                  <button onClick={() => chooseSaved(a)} className="flex w-full items-center gap-3 py-3 text-left">
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold">
                        {a.label} {a.isDefault && <span className="ml-1 text-[10px] font-bold text-harvest">• CURRENT</span>}
                      </span>
                      <span className="block truncate text-xs text-muted">{a.address}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* City chips */}
        <div className="mt-6">
          <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Jump to a city</p>
          <div className="no-scrollbar mt-2 flex gap-2 overflow-x-auto pb-1">
            {cities.map((c) => (
              <button
                key={c.name}
                onClick={() => {
                  touched.current = true;
                  mapRef.current?.flyTo(c.lat, c.lng, 13);
                }}
                className="shrink-0 rounded-full bg-forest-light px-4 py-2 text-xs font-semibold text-forest hover:bg-forest hover:text-white"
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
