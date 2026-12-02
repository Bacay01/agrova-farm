import PageHero from "@/components/ui/PageHero";
import Photo from "@/components/ui/Photo";
import Button from "@/components/ui/Button";
import CountUp from "@/components/ui/CountUp";
import InquiryForm from "@/components/forms/InquiryForm";
import { farmStats } from "@/lib/catalog";

export const metadata = {
  title: "Invest & partner — Agrova Farms",
  description: "Supply, distribution, outgrower and investment partnerships with Agrova Farms.",
};

const partnerships = [
  {
    title: "Supply partner",
    text: "Hotels, restaurants, caterers and supermarkets: get steady weekly supply of poultry, eggs, fish and produce at agreed prices.",
  },
  {
    title: "Distribution partner",
    text: "Run Agrova distribution in your city or estate. We supply, you sell and deliver to your customers.",
  },
  {
    title: "Outgrower & landowner",
    text: "Farmers and landowners: raise to our standards with our inputs and training, and we buy back what you produce.",
  },
  {
    title: "Investor",
    text: "Back specific expansion projects — new poultry houses, fish ponds, cold storage — and grow with the farm.",
  },
];

// Placeholder projects — replace with the client's real plans
const projects = [
  { name: "New layer house", detail: "More capacity for egg production", image: "/images/pages/project-poultry.jpg" },
  { name: "Fish pond expansion", detail: "More concrete ponds for catfish and tilapia", image: "/images/pages/project-fish.jpg" },
  { name: "Cold room & processing", detail: "Keep dressed chicken and fish fresh for longer", image: "/images/pages/project-cold.jpg" },
];

const steps = [
  { title: "Send an inquiry", text: "Tell us who you are and what kind of partnership you have in mind." },
  { title: "Intro call", text: "We call you within 3 working days to understand your needs." },
  { title: "Visit the farm", text: "See the operation, the records and the people before deciding anything." },
  { title: "Sign an agreement", text: "Terms are written down clearly, reviewed by both sides, and signed." },
];

const partnerTypes = [
  { value: "supply", label: "Supply" },
  { value: "distribution", label: "Distribution" },
  { value: "outgrower", label: "Outgrower / land" },
  { value: "investment", label: "Investment" },
  { value: "other", label: "Something else" },
];

const budgets = ["Under ₦1 million", "₦1m – ₦5m", "₦5m – ₦20m", "₦20m – ₦50m", "Above ₦50m"];

export default function InvestorsPage() {
  return (
    <main className="mx-auto max-w-6xl space-y-14 px-4 pt-24 sm:px-6">
      <PageHero
        image="/images/pages/invest.jpg"
        eyebrow="Invest & partner"
        title="Grow Nigeria's food supply"
        accent="with us."
        subtitle="We're expanding. Whether you buy, sell, grow or invest, there's a way to partner with Agrova Farms."
      >
        <Button href="#inquire" size="lg">
          Start a conversation
        </Button>
      </PageHero>

      {/* Stats */}
      <section className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {farmStats.map((s) => (
          <div key={s.label} className="rounded-card bg-cream p-5">
            <p className="text-3xl font-extrabold text-forest sm:text-4xl">
              <CountUp value={s.value} />
            </p>
            <p className="mt-1 text-sm text-muted">{s.label}</p>
          </div>
        ))}
      </section>

      {/* Ways to partner */}
      <section>
        <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Ways to partner</h2>
        <div className="mt-6 divide-y divide-black/10 border-y border-black/10">
          {partnerships.map(({ title, text }, i) => (
            <div key={title} className="grid gap-2 py-6 sm:grid-cols-[4rem_14rem_1fr] sm:gap-6">
              <p className="text-sm font-extrabold text-harvest">0{i + 1}</p>
              <h3 className="text-lg font-bold">{title}</h3>
              <p className="text-sm leading-relaxed text-muted sm:text-base">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Projects */}
      <section className="rounded-[2rem] bg-forest p-6 text-white sm:p-10">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-harvest">Where we&apos;re growing</p>
        <h2 className="mt-2 max-w-xl text-2xl font-extrabold leading-tight sm:text-3xl">Expansion projects open to partners</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {projects.map((p) => (
            <div key={p.name} className="overflow-hidden rounded-card bg-white/5">
              <Photo src={p.image} alt={p.name} sizes="(min-width: 768px) 33vw, 100vw" className="aspect-[16/10] w-full !bg-white/10" />
              <div className="p-5">
                <h3 className="font-bold">{p.name}</h3>
                <p className="mt-1 text-sm text-white/70">{p.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Process */}
      <section>
        <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">How it works</h2>
        <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <li key={s.title} className="rounded-card bg-cream p-5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-harvest text-sm font-extrabold text-white">{i + 1}</span>
              <h3 className="mt-4 font-bold">{s.title}</h3>
              <p className="mt-1 text-sm text-muted">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Inquiry */}
      <section id="inquire" className="scroll-mt-24 grid gap-8 lg:grid-cols-[1fr_1.4fr]">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            Let&apos;s talk<span className="text-harvest">.</span>
          </h2>
          <p className="mt-2 text-sm text-muted">Send us a few details and the right person from our team will reach out.</p>
          <p className="mt-6 rounded-2xl bg-cream p-4 text-xs leading-relaxed text-muted">
            Nothing on this page is an offer of shares or a promise of returns. Every partnership and investment is discussed
            individually, and agreed in writing only after due diligence on both sides.
          </p>
        </div>
        <InquiryForm
          kind="partner"
          types={partnerTypes}
          budgets={budgets}
          submitLabel="Send inquiry"
          successText="We've received your inquiry. Someone from our partnerships team will call or email you within 3 working days."
        />
      </section>
    </main>
  );
}
