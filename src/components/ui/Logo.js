import Link from "next/link";
import { siteConfig } from "@/config/site";

// Text wordmark for now — swap for the real logo file once the client has one.
export default function Logo({ size = "md", className = "" }) {
  const text = size === "lg" ? "text-4xl sm:text-5xl" : size === "sm" ? "text-lg" : "text-xl";
  return (
    <Link href="/" className={`inline-flex items-baseline font-extrabold tracking-tight text-forest ${text} ${className}`}>
      {siteConfig.name}
      <span className="text-harvest">.</span>
    </Link>
  );
}
