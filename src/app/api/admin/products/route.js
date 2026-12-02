import { revalidateTag } from "next/cache";
import { connectDB } from "@/lib/db";
import Product from "@/models/Product";
import { getAdmin, jsonError } from "@/lib/auth";
import { loadProducts, PRODUCTS_TAG } from "@/lib/products";
import { categories } from "@/lib/catalog";
import { clip } from "@/lib/validate";

export async function GET() {
  if (!(await getAdmin())) return jsonError("Admins only", 403);
  return Response.json({ products: await loadProducts({ includeHidden: true }) });
}

// Add a new product
export async function POST(request) {
  if (!(await getAdmin())) return jsonError("Admins only", 403);
  const b = await request.json().catch(() => ({}));

  const name = clip(b.name, 80);
  const price = Number(b.price);
  if (!name) return jsonError("Name is required");
  if (!categories.some((c) => c.slug === b.category)) return jsonError("Choose a category");
  if (!(price >= 0)) return jsonError("Enter a valid price");

  const slug =
    clip(b.slug, 60).toLowerCase().replace(/[^a-z0-9-]/g, "") ||
    name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

  await connectDB();
  if (await Product.exists({ slug })) return jsonError("A product with this name already exists");
  const last = await Product.findOne().sort({ sortOrder: -1 });

  const product = await Product.create({
    slug,
    name,
    category: b.category,
    price: Math.round(price),
    unit: clip(b.unit, 40),
    image: `/images/products/${slug}.jpg`,
    stock: Math.max(0, Math.floor(Number(b.stock) || 0)),
    trackStock: b.trackStock !== false,
    active: true,
    sortOrder: (last?.sortOrder ?? 0) + 1,
  });
  revalidateTag(PRODUCTS_TAG, { expire: 0 });
  return Response.json({ product: product.toPublic() }, { status: 201 });
}
