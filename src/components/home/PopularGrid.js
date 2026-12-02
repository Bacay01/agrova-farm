import SectionHeader from "@/components/ui/SectionHeader";
import ProductCard from "@/components/shop/ProductCard";

export default function PopularGrid({ products }) {
  return (
    <section>
      <SectionHeader title="Best sellers" subtitle="What our customers order most" href="/shop" />
      <div className="grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 sm:gap-x-4 lg:grid-cols-4">
        {products.filter((p) => p.popular).slice(0, 8).map((p) => (
          <ProductCard key={p.slug} product={p} size="grid" />
        ))}
      </div>
    </section>
  );
}
