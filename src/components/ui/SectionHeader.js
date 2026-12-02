import Link from "next/link";

export default function SectionHeader({ title, subtitle, href, linkLabel = "See all" }) {
  return (
    <div className="flex items-end justify-between gap-4 mb-4">
      <div>
        <h2 className="text-lg sm:text-xl font-bold text-ink">{title}</h2>
        {subtitle && <p className="text-xs sm:text-sm text-muted mt-0.5">{subtitle}</p>}
      </div>
      {href && (
        <Link href={href} className="text-xs sm:text-sm font-semibold text-forest hover:underline shrink-0">
          {linkLabel}
        </Link>
      )}
    </div>
  );
}
