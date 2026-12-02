import PageHero from "@/components/ui/PageHero";
import Photo from "@/components/ui/Photo";
import Button from "@/components/ui/Button";
import VisitBookingForm from "@/components/visits/VisitBookingForm";
import { visitConfig } from "@/config/visits";
import { siteConfig } from "@/config/site";

export const metadata = {
  title: "Farm visits — Agrova Farms",
  description: "Book a family day out, a school excursion or a buyer visit to Agrova Farms.",
};

const expect = [
  { title: "Meet the animals", text: "Walk through the poultry pens, goat and ram sheds and cattle paddock with a farm guide." },
  { title: "See the fish ponds", text: "Watch feeding time at the catfish and tilapia ponds and learn how they're raised." },
  { title: "Collect & pick", text: "Collect fresh eggs and pick seasonal produce from the fields." },
  { title: "Shop at the farm gate", text: "Buy anything you saw on the day, fresh — or order it for delivery later." },
];

const tips = [
  "Wear closed shoes and clothes that can get a little dusty.",
  "Bring a hat and water — much of the tour is outdoors.",
  "Arrive 10 minutes early. Tours start on time.",
  "Children must be with an adult at all times.",
];

export default function VisitsPage() {
  return (
    <main className="mx-auto max-w-6xl space-y-14 px-4 pt-24 sm:px-6">
      <PageHero
        image="/images/pages/visit.jpg"
        eyebrow="Farm visits"
        title="Come see where your food"
        accent="is raised."
        subtitle="Families, schools and buyers are welcome. Book a guided visit and spend the morning with us on the farm."
      >
        <Button href="#book" size="lg">
          Book a visit
        </Button>
      </PageHero>

      {/* Tours */}
      <section>
        <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Choose your visit</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {visitConfig.tours.map((t, i) => (
            <div key={t.key} className="overflow-hidden rounded-card bg-cream">
              <Photo src={`/images/pages/tour-${t.key}.jpg`} alt={t.name} sizes="(min-width: 768px) 33vw, 100vw" className="aspect-[16/10] w-full" />
              <div className="p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-harvest">0{i + 1}</p>
                <h3 className="mt-1 text-lg font-bold">{t.name}</h3>
                <p className="mt-1 text-sm text-muted">{t.blurb}</p>
                <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold text-forest">
                  <span className="rounded-full bg-white px-3 py-1">{t.duration}</span>
                  <span className="rounded-full bg-white px-3 py-1">{t.group}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* What to expect */}
      <section className="grid gap-8 rounded-[2rem] bg-forest p-6 text-white sm:p-10 lg:grid-cols-2">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-harvest">What to expect</p>
          <h2 className="mt-2 text-2xl font-extrabold leading-tight sm:text-3xl">A real working farm — not a show.</h2>
          <p className="mt-3 text-sm text-white/70">
            Every visit is led by someone who works on the farm every day. Ask anything: what the animals eat, how we keep them
            healthy, how fresh eggs really are.
          </p>
        </div>
        <ul className="grid gap-4 sm:grid-cols-2">
          {expect.map((e) => (
            <li key={e.title} className="rounded-2xl bg-white/5 p-4">
              <p className="font-bold">{e.title}</p>
              <p className="mt-1 text-sm text-white/70">{e.text}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Booking */}
      <section id="book" className="scroll-mt-24 grid gap-8 lg:grid-cols-[1fr_1.4fr]">
        <div className="space-y-6">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Book your visit<span className="text-harvest">.</span>
            </h2>
            <p className="mt-2 text-sm text-muted">
              Send a request and we&apos;ll call you within a day to confirm your slot and anything you need to know.
            </p>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-muted">Before you come</p>
            <ol className="mt-3 divide-y divide-black/10 border-y border-black/10">
              {tips.map((text, i) => (
                <li key={text} className="flex gap-4 py-3 text-sm">
                  <span className="font-extrabold text-harvest">0{i + 1}</span>
                  <span className="text-muted">{text}</span>
                </li>
              ))}
            </ol>
          </div>
          <div className="text-sm">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-muted">Where</p>
            <p className="mt-2 font-semibold">{siteConfig.fullName}</p>
            <p className="text-muted">{siteConfig.address}</p>
          </div>
        </div>
        <VisitBookingForm />
      </section>
    </main>
  );
}
