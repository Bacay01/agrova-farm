// Free address lookup with OpenStreetMap's Nominatim (no API key).
// Keep requests light: we debounce search and only reverse-geocode when the map stops moving.
const BASE = "https://nominatim.openstreetmap.org";

function shorten(item) {
  const a = item.address || {};
  const street = [a.house_number, a.road].filter(Boolean).join(" ");
  const area = a.suburb || a.neighbourhood || a.quarter || a.village || a.town;
  const city = a.city || a.town || a.county || a.state_district;
  const parts = [street, area, city, a.state].filter(Boolean);
  // Remove duplicates like "Ibadan, Ibadan"
  return [...new Set(parts)].join(", ") || item.display_name;
}

export async function reverseGeocode(lat, lng, signal) {
  const url = `${BASE}/reverse?format=jsonv2&addressdetails=1&zoom=18&accept-language=en&lat=${lat}&lon=${lng}`;
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error("Lookup failed");
  const data = await res.json();
  return data?.error ? "" : shorten(data);
}

export async function searchPlaces(query, signal) {
  const url = `${BASE}/search?format=jsonv2&addressdetails=1&limit=6&countrycodes=ng&accept-language=en&q=${encodeURIComponent(query)}`;
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error("Search failed");
  const data = await res.json();
  return data.map((item) => ({
    id: item.place_id,
    title: shorten(item),
    subtitle: item.display_name,
    lat: Number(item.lat),
    lng: Number(item.lon),
  }));
}

export const cities = [
  { name: "Ibadan", lat: 7.3775, lng: 3.947 },
  { name: "Lagos", lat: 6.5244, lng: 3.3792 },
  { name: "Abuja", lat: 9.0765, lng: 7.3986 },
  { name: "Abeokuta", lat: 7.1475, lng: 3.3619 },
  { name: "Ogbomoso", lat: 8.1335, lng: 4.2401 },
  { name: "Port Harcourt", lat: 4.8156, lng: 7.0498 },
];

export function mapsLink(lat, lng) {
  return `https://maps.google.com/?q=${lat},${lng}`;
}
