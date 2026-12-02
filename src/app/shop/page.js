import CategoryRow from "@/components/shop/CategoryRow";
import CategoryCircles from "@/components/home/CategoryCircles";
import { categories } from "@/lib/catalog";
import { getProducts } from "@/lib/products";

export const metadata = { title: "Shop — Agrova Farms" };

export default async function ShopPage() {
  const products = await getProducts();
  return (
    <main className="mx-auto max-w-6xl space-y-10 px-4 pt-28 sm:px-6">
      <header>
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
          Fresh from the farm. <span className="text-harvest">Order now.</span>
        </h1>
        <p className="mt-2 text-sm text-muted sm:text-base">
          Add what you need, check out, and track your delivery to your door. Pay when it arrives.
        </p>
      </header>
      <CategoryCircles />
      {categories.map((c) => (
        <CategoryRow key={c.slug} category={c} products={products} linkToShop={false} />
      ))}
    </main>
  );
}
