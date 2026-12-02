// Small building blocks for admin pages
export function AdminHeader({ title, subtitle, children }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}

export function Tabs({ value, onChange, options }) {
  return (
    <div className="no-scrollbar flex gap-1 overflow-x-auto rounded-full bg-white p-1 ring-1 ring-black/5">
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${
            value === o.value ? "bg-forest text-white" : "text-muted hover:text-ink"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

const tones = {
  green: "bg-forest-light text-forest",
  orange: "bg-harvest-light text-harvest-dark",
  grey: "bg-black/5 text-muted",
  dark: "bg-forest text-white",
};

export function Badge({ tone = "grey", children }) {
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${tones[tone]}`}>{children}</span>;
}

export function Card({ className = "", children }) {
  return <div className={`rounded-card bg-white p-5 ring-1 ring-black/5 ${className}`}>{children}</div>;
}

export function Empty({ children }) {
  return <div className="rounded-card bg-white p-10 text-center text-sm text-muted ring-1 ring-black/5">{children}</div>;
}

export function Loading() {
  return <div className="h-48 animate-pulse rounded-card bg-white" />;
}
