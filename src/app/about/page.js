import PageHero from "@/components/ui/PageHero";
import Photo from "@/components/ui/Photo";
import Button from "@/components/ui/Button";
import CountUp from "@/components/ui/CountUp";
import { categories, farmStats } from "@/lib/catalog";
import { siteConfig } from "@/config/site";

export const metadata = {
  title: "About — Agrova Farms",
  description: "Our story, how we farm and what we stand for.",
};

// Placeholder story & milestones — replace with the client's real history
const values = [
  { title: "Animals first", text: "Space to move, clean water, good feed and a vet on call. Healthy animals make better food." },
  { title: "Fresh, not frozen", text: "Most orders are harvested, collected or dressed the same day they're delivered." },
  { title: "Clean & safe", text: "Hygienic handling from pen to pack, so what reaches your kitchen is safe to cook." },
  { title: "Straight to you", text: "No long middle-man chain. From our farm to your door, priced fairly." },
];

const howWeFarm = {
  poultry: "Broilers, layers and turkeys raised in airy, well-lit pens with clean bedding and balanced feed.",
  cattle: "Grass-fed cattle with supplementary feed, regular vet checks and plenty of room to graze.",
  goats: "Goats and rams kept in raised sheds that stay dry in the rainy season, grazing daily.",
  fish: "Catfish and tilapia in managed ponds with clean water changes and quality feed.",
  eggs: "Eggs collected every morning, checked by hand and packed into crates the same day.",
  crops: "Seasonal yam, plantain, maize, tomatoes and peppers grown on our own fields.",
  processed: "Dressed chicken, smoked fish, garri and palm oil — prepared on the farm in small batches.",
};

const milestones = [
  { year: "Year 1", text: "Started with a single poultry pen and a few hundred birds." },
  { year: "Year 2", text: "Added fish ponds and our first goats and rams." },
  { year: "Year 3", text: "Opened crop fields and began supplying local restaurants." },
  { year: "Today", text: "A mixed farm delivering fresh produce straight to homes and businesses." },
];

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-6xl space-y-16 px-4 pt-24 sm:px-6">
      <PageHero
        image="/images/pages/about.jpg"
        eyebrow="About us"
        title="One farm. Everything fresh."
        accent="Raised with care."
        subtitle={siteConfig.description}
      />

      {/* Story */}
      <section className="grid items-center gap-8 md:grid-cols-2">
        <Photo src="/images/pages/story.jpg" alt="Life on the farm" sizes="(min-width: 768px) 50vw, 100vw" className="aspect-[4/3] w-full rounded-[2rem]" />
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-harvest">Our story</p>
          <h2 className="mt-2 text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl">
            We started Agrova because good food shouldn&apos;t be hard to find.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
            Too often, the chicken, eggs and fish in the market have passed through many hands before they reach your kitchen. We
            wanted to change that — by raising everything ourselves, the right way, and bringing it straight to your door.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
            Today Agrova is a mixed farm: poultry, cattle, goats, fish, eggs and crops, all in one place, all held to the same
            standard.
          </p>
        </div>
      </section>

      {/* Values */}
      <section>
        <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">What we stand for</h2>
        <div className="mt-6 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
          {values.map(({ title, text }, i) => (
            <div key={title} className="border-t-2 border-forest pt-4">
              <p className="text-sm font-extrabold text-harvest">0{i + 1}</p>
              <h3 className="mt-2 text-lg font-bold">{title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How we farm */}
      <section>
        <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">How we farm</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c) => (
            <div key={c.slug} className="flex gap-4 rounded-card bg-white p-4 ring-1 ring-black/5">
              <Photo src={c.image} alt={c.name} sizes="80px" className="h-20 w-20 shrink-0 rounded-2xl" />
              <div>
                <h3 className="font-bold">{c.name}</h3>
                <p className="mt-1 text-sm text-muted">{howWeFarm[c.slug]}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Stats + timeline */}
      <section className="grid gap-8 rounded-[2rem] bg-forest p-6 text-white sm:p-10 lg:grid-cols-2">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-harvest">Our journey</p>
          <ol className="mt-5 space-y-5">
            {milestones.map((m) => (
              <li key={m.year} className="flex gap-4">
                <span className="w-16 shrink-0 text-sm font-extrabold text-harvest">{m.year}</span>
                <span className="text-sm text-white/80">{m.text}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {farmStats.map((s) => (
            <div key={s.label} className="rounded-2xl bg-white/5 p-5">
              <p className="text-3xl font-extrabold">
                <CountUp value={s.value} />
              </p>
              <p className="mt-1 text-xs text-white/70">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="rounded-[2rem] bg-cream p-8 text-center sm:p-12">
        <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
          Taste the difference<span className="text-harvest">.</span>
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted">Order fresh from the farm today, or come and see it for yourself.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button href="/shop" size="lg">
            Shop fresh produce
          </Button>
          <Button href="/visits" variant="forest" size="lg">
            Book a visit
          </Button>
        </div>
      </section>
    </main>
  );
}
