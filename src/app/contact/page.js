import { ArrowUpRight } from "lucide-react";
import FarmMap from "@/components/contact/FarmMap";
import InquiryForm from "@/components/forms/InquiryForm";
import { siteConfig } from "@/config/site";
import { deliveryConfig } from "@/config/delivery";
import { mapsLink } from "@/lib/geocode";

export const metadata = {
  title: "Contact — Agrova Farms",
  description: "Call, WhatsApp, email or visit Agrova Farms.",
};

// Placeholder opening hours — replace with the farm's real hours
const hours = [
  { days: "Monday – Friday", time: "7:00 AM – 6:00 PM" },
  { days: "Saturday", time: "8:00 AM – 4:00 PM" },
  { days: "Sunday", time: "Closed" },
];

const topics = [
  { value: "order", label: "An order" },
  { value: "bulk", label: "Bulk buying" },
  { value: "visit", label: "Farm visit" },
  { value: "general", label: "Something else" },
];

export default function ContactPage() {
  const farm = deliveryConfig.farm;
  const channels = [
    { label: "Call", value: siteConfig.phone, href: `tel:${siteConfig.phone.replace(/\s/g, "")}` },
    { label: "WhatsApp", value: "Chat with us", href: `https://wa.me/${siteConfig.whatsapp}` },
    { label: "Email", value: siteConfig.email, href: `mailto:${siteConfig.email}` },
    { label: "Directions", value: "Open in Google Maps", href: mapsLink(farm.lat, farm.lng) },
  ];

  return (
    <main className="mx-auto max-w-6xl space-y-12 px-4 pt-28 sm:px-6">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-harvest">Contact</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-5xl">
          We&apos;d love to <span className="text-harvest">hear from you.</span>
        </h1>
        <p className="mt-3 max-w-xl text-sm text-muted sm:text-base">Questions about an order, bulk buying or a visit — reach us any way you like.</p>
      </header>

      <section className="divide-y divide-black/10 border-y border-black/10">
        {channels.map(({ label, value, href }) => (
          <a
            key={label}
            href={href}
            target={href.startsWith("http") ? "_blank" : undefined}
            rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
            className="group flex items-baseline justify-between gap-4 py-5 transition sm:py-6"
          >
            <span className="w-28 shrink-0 text-xs font-bold uppercase tracking-[0.18em] text-muted sm:w-40">{label}</span>
            <span className="min-w-0 flex-1 truncate text-lg font-bold text-ink transition group-hover:text-harvest sm:text-2xl">
              {value}
            </span>
            <ArrowUpRight size={20} className="shrink-0 text-muted transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-harvest" />
          </a>
        ))}
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <FarmMap lat={farm.lat} lng={farm.lng} label={siteConfig.fullName} className="h-80 w-full overflow-hidden rounded-[2rem] lg:h-full" />
        <div className="space-y-4">
          <div className="rounded-card bg-cream p-5">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-muted">Find us</p>
            <p className="mt-2 font-bold">{siteConfig.fullName}</p>
            <p className="text-sm text-muted">{siteConfig.address}</p>
          </div>
          <div className="rounded-card bg-cream p-5">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-muted">Opening hours</p>
            <ul className="mt-3 space-y-2 text-sm">
              {hours.map((h) => (
                <li key={h.days} className="flex justify-between gap-4">
                  <span className="text-muted">{h.days}</span>
                  <span className="font-semibold">{h.time}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="grid gap-8 lg:grid-cols-[1fr_1.4fr]">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            Send us a message<span className="text-harvest">.</span>
          </h2>
          <p className="mt-2 text-sm text-muted">We reply within one working day. For anything urgent about a delivery, please call.</p>
        </div>
        <InquiryForm
          kind="contact"
          types={topics}
          successText="Your message is in. We'll get back to you within one working day."
        />
      </section>
    </main>
  );
}
