import Photo from "@/components/ui/Photo";

// Big rounded photo header used on the inner pages
export default function PageHero({ image, eyebrow, title, accent, subtitle, children }) {
  return (
    <section className="relative overflow-hidden rounded-[2rem] bg-forest text-white">
      <Photo src={image} alt="" sizes="(min-width: 1152px) 1152px, 100vw" priority className="absolute inset-0 !bg-forest" />
      <div className="absolute inset-0 bg-gradient-to-t from-forest-dark via-forest-dark/70 to-forest-dark/20" />
      <div className="relative flex min-h-[22rem] flex-col justify-end p-6 sm:min-h-[26rem] sm:p-10">
        {eyebrow && <p className="text-xs font-bold uppercase tracking-[0.18em] text-harvest">{eyebrow}</p>}
        <h1 className="mt-2 max-w-2xl text-3xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl">
          {title} {accent && <span className="text-harvest">{accent}</span>}
        </h1>
        {subtitle && <p className="mt-3 max-w-xl text-sm text-white/80 sm:text-base">{subtitle}</p>}
        {children && <div className="mt-6 flex flex-wrap gap-3">{children}</div>}
      </div>
    </section>
  );
}
