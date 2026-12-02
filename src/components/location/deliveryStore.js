// Delivery address for guests (not signed in), kept in localStorage.
// Signed-in users use their default saved address instead.
const KEY = "agrova-delivery";
const listeners = new Set();
let cache;

function read() {
  if (cache !== undefined) return cache;
  try {
    cache = JSON.parse(localStorage.getItem(KEY) || "null");
  } catch {
    cache = null;
  }
  return cache;
}

export const deliveryStore = {
  subscribe(l) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
  getSnapshot: read,
  getServerSnapshot: () => null,
  set(value) {
    cache = value;
    try {
      if (value) localStorage.setItem(KEY, JSON.stringify(value));
      else localStorage.removeItem(KEY);
    } catch {}
    listeners.forEach((l) => l());
  },
};
