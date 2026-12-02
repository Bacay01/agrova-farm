import Link from "next/link";
import Photo from "@/components/ui/Photo";
import SectionHeader from "@/components/ui/SectionHeader";
import { categories } from "@/lib/catalog";

export default function CategoryCircles() {
  return (
    <section>
      <SectionHeader title="What are you looking for?" href="/shop" />
      <div className="no-scrollbar -mx-4 flex gap-4 overflow-x-auto px-4 sm:-mx-6 sm:px-6 lg:justify-between">
        {categories.map((c) => (
          <Link key={c.slug} href={`/shop#${c.slug}`} className="group flex w-16 shrink-0 flex-col items-center sm:w-20">
            <Photo
              src={c.image}
              alt={c.name}
              sizes="80px"
              className="aspect-square w-full rounded-full ring-2 ring-transparent transition group-hover:ring-harvest"
            />
            <span className="mt-2 text-center text-[11px] font-semibold leading-tight text-ink sm:text-xs">{c.name}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
