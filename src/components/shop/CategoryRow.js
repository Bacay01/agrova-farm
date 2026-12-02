import SectionHeader from "@/components/ui/SectionHeader";
import ProductCard from "@/components/shop/ProductCard";

export default function CategoryRow({ category, products, linkToShop = true }) {
  const items = products.filter((p) => p.category === category.slug);
  if (!items.length) return null;
  return (
    <section id={category.slug} className="scroll-mt-24">
      <SectionHeader
        title={category.name}
        subtitle={category.blurb}
        href={linkToShop ? `/shop#${category.slug}` : undefined}
      />
      <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:gap-4 sm:px-6">
        {items.map((p) => (
          <ProductCard key={p.slug} product={p} />
        ))}
      </div>
    </section>
  );
}
