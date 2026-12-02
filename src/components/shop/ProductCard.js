import Photo from "@/components/ui/Photo";
import QtyButton from "@/components/shop/QtyButton";
import { naira } from "@/lib/format";

export default function ProductCard({ product, size = "row" }) {
  const width = size === "row" ? "w-36 sm:w-44 shrink-0" : "w-full";
  const soldOut = product.trackStock && product.stock <= 0;
  const low = product.trackStock && product.stock > 0 && product.stock <= 5;

  return (
    <div className={`${width} group`}>
      <div className="relative">
        <Photo
          src={product.image}
          alt={product.name}
          sizes="(min-width: 640px) 200px, 160px"
          className={`w-full rounded-[1.25rem] ${size === "row" ? "aspect-square" : "aspect-[4/5] sm:aspect-square"} transition duration-300 group-hover:shadow-lg ${
            soldOut ? "opacity-50 grayscale" : ""
          }`}
        />
        {soldOut ? (
          <span className="absolute bottom-2 right-2 rounded-full bg-ink/80 px-2.5 py-1 text-[10px] font-bold uppercase text-white">Sold out</span>
        ) : (
          <QtyButton slug={product.slug} max={product.trackStock ? product.stock : undefined} className="absolute bottom-2 right-2" />
        )}
        {product.bulk && !soldOut && (
          <span className="absolute left-2 top-2 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-bold text-forest">Bulk / pre-order</span>
        )}
        {low && (
          <span className="absolute left-2 top-2 rounded-full bg-harvest px-2 py-0.5 text-[10px] font-bold text-white">Only {product.stock} left</span>
        )}
      </div>
      <p className="mt-2 text-sm font-semibold leading-snug text-ink">{product.name}</p>
      <p className="text-sm font-bold text-forest">
        {naira(product.price)} <span className="text-xs font-medium text-muted">{product.unit}</span>
      </p>
    </div>
  );
}
