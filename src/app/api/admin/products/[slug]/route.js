import { revalidateTag } from "next/cache";
import { connectDB } from "@/lib/db";
import Product from "@/models/Product";
import { getAdmin, jsonError } from "@/lib/auth";
import { PRODUCTS_TAG } from "@/lib/products";
import { clip } from "@/lib/validate";

// Edit price, stock, visibility…
export async function PATCH(request, { params }) {
  if (!(await getAdmin())) return jsonError("Admins only", 403);
  const { slug } = await params;
  const b = await request.json().catch(() => ({}));

  await connectDB();
  const p = await Product.findOne({ slug });
  if (!p) return jsonError("Product not found", 404);

  if (b.name !== undefined) {
    if (!clip(b.name, 80)) return jsonError("Name can't be empty");
    p.name = clip(b.name, 80);
  }
  if (b.unit !== undefined) p.unit = clip(b.unit, 40);
  if (b.price !== undefined) {
    const price = Number(b.price);
    if (!(price >= 0)) return jsonError("Enter a valid price");
    p.price = Math.round(price);
  }
  if (b.stock !== undefined) {
    const stock = Math.floor(Number(b.stock));
    if (!(stock >= 0)) return jsonError("Stock can't be negative");
    p.stock = stock;
  }
  for (const key of ["active", "popular", "bulk", "trackStock"]) {
    if (b[key] !== undefined) p[key] = Boolean(b[key]);
  }

  await p.save();
  revalidateTag(PRODUCTS_TAG, { expire: 0 }); // shop shows the change on the next visit
  return Response.json({ product: p.toPublic() });
}
