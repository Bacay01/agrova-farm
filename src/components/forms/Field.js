// Shared form field styles
export const inputCls =
  "w-full rounded-2xl bg-white px-4 py-3.5 text-sm outline-none ring-1 ring-black/10 focus:ring-2 focus:ring-forest";

export default function Field({ label, children, hint }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </label>
  );
}
