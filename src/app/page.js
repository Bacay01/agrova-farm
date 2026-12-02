import Hero from "@/components/home/Hero";
import Splash from "@/components/home/Splash";
import PromoCarousel from "@/components/home/PromoCarousel";
import CategoryCircles from "@/components/home/CategoryCircles";
import PopularGrid from "@/components/home/PopularGrid";
import StatsStrip from "@/components/home/StatsStrip";
import ActionCards from "@/components/home/ActionCards";
import CategoryRow from "@/components/shop/CategoryRow";
import { categories } from "@/lib/catalog";
import { getProducts } from "@/lib/products";

export default async function Home() {
  const products = await getProducts();
  return (
    <main>
      <Splash />
      <Hero />

      <div className="relative z-10 -mt-6 rounded-t-[2rem] bg-white pt-8">
        <div className="mx-auto max-w-6xl space-y-10 px-4 sm:px-6">
          <PromoCarousel />
          <CategoryCircles />
          <PopularGrid products={products} />
          <StatsStrip />
          {categories.slice(0, 4).map((c) => (
            <CategoryRow key={c.slug} category={c} products={products} />
          ))}
          <ActionCards />
        </div>
      </div>
    </main>
  );
}
