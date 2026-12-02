import Photo from "@/components/ui/Photo";
import Button from "@/components/ui/Button";

const cards = [
  {
    title: "Visit the farm",
    text: "See where your food comes from. Tours for families, schools and bulk buyers.",
    cta: "Book a visit",
    href: "/visits",
    image: "/images/pages/visit.jpg",
    variant: "forest",
  },
  {
    title: "Invest & partner",
    text: "Supply, distribution and investment opportunities as we grow.",
    cta: "Partner with us",
    href: "/investors",
    image: "/images/pages/invest.jpg",
    variant: "harvest",
  },
];

export default function ActionCards() {
  return (
    <section className="grid gap-4 md:grid-cols-2">
      {cards.map((c) => (
        <div key={c.title} className="overflow-hidden rounded-card bg-cream">
          <Photo src={c.image} alt={c.title} sizes="(min-width: 768px) 50vw, 100vw" className="aspect-[16/9] w-full" />
          <div className="p-5 sm:p-6">
            <h3 className="text-xl font-bold text-ink">{c.title}</h3>
            <p className="mt-1.5 text-sm text-muted">{c.text}</p>
            <Button href={c.href} variant={c.variant} className="mt-4">
              {c.cta}
            </Button>
          </div>
        </div>
      ))}
    </section>
  );
}
