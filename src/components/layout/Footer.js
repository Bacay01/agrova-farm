import Link from "next/link";
import Logo from "@/components/ui/Logo";
import { siteConfig } from "@/config/site";

export default function Footer() {
  return (
    <footer className="mt-16 bg-forest-dark pb-28 pt-12 text-white md:pb-12">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 md:grid-cols-3">
        <div>
          <Logo className="!text-white" />
          <p className="mt-3 max-w-xs text-sm text-white/70">{siteConfig.description}</p>
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-harvest">Explore</p>
          <ul className="mt-3 space-y-2 text-sm text-white/80">
            {siteConfig.nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="hover:text-white">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-harvest">Contact</p>
          <ul className="mt-3 space-y-2 text-sm text-white/80">
            <li>{siteConfig.phone}</li>
            <li>{siteConfig.email}</li>
            <li>{siteConfig.address}</li>
          </ul>
        </div>
      </div>
      <p className="mx-auto mt-10 max-w-6xl px-4 text-xs text-white/50 sm:px-6">
        © {siteConfig.fullName}. All rights reserved.
      </p>
    </footer>
  );
}
