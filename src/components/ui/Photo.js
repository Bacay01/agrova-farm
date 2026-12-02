"use client";

import Image from "next/image";
import { useState } from "react";

// Shows the real photo when it exists in /public.
// The file path label sits underneath, so if the photo is missing you see
// which file goes there. (The DOM never changes shape, which keeps hydration clean.)
export default function Photo({ src, alt, sizes = "50vw", className = "", priority = false, quality }) {
  const [missing, setMissing] = useState(false);

  return (
    <div className={`relative overflow-hidden bg-cream-dark ${className}`}>
      <div className="absolute inset-0 flex items-center justify-center p-2 text-center" aria-hidden="true">
        <span className="text-[10px] leading-tight font-medium text-forest/50 break-all">{src.replace("/images/", "")}</span>
      </div>
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        quality={quality}
        className={`object-cover ${missing ? "invisible" : ""}`}
        onError={() => setMissing(true)}
      />
    </div>
  );
}
