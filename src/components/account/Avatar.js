/* eslint-disable @next/next/no-img-element */
// Round avatar: the user's photo, or their initials on green.
export default function Avatar({ user, size = 40, className = "" }) {
  const initials = (user?.name || "?")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");

  const style = { width: size, height: size, fontSize: Math.round(size * 0.38) };

  if (user?.avatarUrl) {
    return (
      <img
        src={user.avatarUrl}
        alt={user.name}
        width={size}
        height={size}
        style={style}
        className={`shrink-0 rounded-full object-cover ring-2 ring-white ${className}`}
      />
    );
  }
  return (
    <span
      style={style}
      className={`flex shrink-0 items-center justify-center rounded-full bg-forest font-bold text-white ring-2 ring-white ${className}`}
    >
      {initials}
    </span>
  );
}
