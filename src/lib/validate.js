export const isEmail = (v) => /^\S+@\S+\.\S+$/.test(String(v || ""));
export const isPhone = (v) => /^[+\d][\d\s-]{6,18}$/.test(String(v || "").trim());
export const clip = (v, n) => String(v || "").trim().slice(0, n);

// Today's date at the farm (Nigeria, UTC+1) as YYYY-MM-DD
export function lagosDate(offsetDays = 0) {
  const d = new Date(Date.now() + 60 * 60 * 1000 + offsetDays * 86400000);
  return d.toISOString().slice(0, 10);
}
