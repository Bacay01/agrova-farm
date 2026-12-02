// Tiny localStorage-backed store for the cart, read with useSyncExternalStore.
const STORAGE_KEY = "agrova-cart";
const EMPTY = {};
const listeners = new Set();
let cache = null;

function read() {
  if (cache) return cache;
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    cache = parsed && typeof parsed === "object" ? parsed : EMPTY;
  } catch {
    cache = EMPTY;
  }
  return cache;
}

export const cartStore = {
  subscribe(listener) {
    listeners.add(listener);
    const onStorage = (e) => {
      if (e.key === STORAGE_KEY) {
        cache = null;
        listener();
      }
    };
    window.addEventListener("storage", onStorage); // keeps tabs in sync
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", onStorage);
    };
  },
  getSnapshot: read,
  getServerSnapshot: () => EMPTY,
  update(fn) {
    cache = fn(read());
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cache));
    } catch {}
    listeners.forEach((l) => l());
  },
};
