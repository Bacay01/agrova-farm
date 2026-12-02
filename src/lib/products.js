import { cacheLife, cacheTag } from "next/cache";
import { connectDB } from "@/lib/db";
import Product from "@/models/Product";
import { seedProducts } from "@/lib/catalog";

export const PRODUCTS_TAG = "products";

// Copies the starting catalogue into MongoDB the first time (empty collection only).
export async function ensureSeeded() {
  await connectDB();
  if ((await Product.estimatedDocumentCount()) > 0) return;
  await Product.insertMany(seedProducts, { ordered: false }).catch(() => {});
}

// Fresh read straight from the database (checkout, admin).
export async function loadProducts({ includeHidden = false } = {}) {
  await ensureSeeded();
  const docs = await Product.find(includeHidden ? {} : { active: true }).sort({ sortOrder: 1, name: 1 });
  return docs.map((d) => d.toPublic());
}

// Cached read for the shop pages. The admin dashboard clears this cache
// whenever a price, stock level or product changes.
export async function getProducts() {
  "use cache";
  cacheTag(PRODUCTS_TAG);
  try {
    const list = await loadProducts();
    cacheLife("hours");
    return list;
  } catch (err) {
    // No database during a build or a connection blip: show the starting catalogue,
    // and retry the database within a minute.
    cacheLife("minutes");
    console.warn("[products] using seed catalogue:", err.message);
    return seedProducts.filter((p) => p.active).map((p) => ({ ...p, id: p.slug }));
  }
}

export function inStock(p, qty = 1) {
  return !p.trackStock || p.stock >= qty;
}
