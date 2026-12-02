import { farmStats } from "@/lib/catalog";
import CountUp from "@/components/ui/CountUp";

export default function StatsStrip() {
  return (
    <section className="rounded-card bg-forest px-5 py-8 text-white sm:px-10">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-harvest">Why Agrova</p>
      <h2 className="mt-2 max-w-lg text-2xl font-extrabold leading-tight sm:text-3xl">
        One farm. Everything fresh. Raised with care from day one.
      </h2>
      <div className="mt-8 grid grid-cols-2 gap-6 sm:grid-cols-4">
        {farmStats.map((s) => (
          <div key={s.label}>
            <p className="text-3xl font-extrabold sm:text-4xl">
              <CountUp value={s.value} />
            </p>
            <p className="mt-1 text-xs text-white/70 sm:text-sm">{s.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
