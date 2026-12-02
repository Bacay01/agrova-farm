import Photo from "@/components/ui/Photo";
import { wallPhotos } from "@/lib/catalog";

// Tilted wall of farm photos drifting forever (like the Chop Chop splash).
// Each column loops by rendering its photos twice and sliding up/down by 50%.
const COLUMNS = [
  { speed: "55s", reverse: false, show: "" },
  { speed: "70s", reverse: true, show: "" },
  { speed: "60s", reverse: false, show: "" },
  { speed: "75s", reverse: true, show: "hidden sm:block" },
  { speed: "58s", reverse: false, show: "hidden md:block" },
  { speed: "68s", reverse: true, show: "hidden xl:block" },
];

function columnPhotos(index) {
  // Rotate the list so neighbouring columns don't show the same photo side by side.
  const offset = (index * 4) % wallPhotos.length;
  const list = [...wallPhotos.slice(offset), ...wallPhotos.slice(0, offset)];
  return list.slice(0, 4);
}

export default function PhotoWall({ className = "" }) {
  return (
    <div className={`absolute inset-0 overflow-hidden bg-cream ${className}`} aria-hidden="true">
      <div className="absolute left-1/2 top-1/2 flex w-[130%] -translate-x-1/2 -translate-y-1/2 -rotate-[10deg] gap-3 sm:gap-4">
        {COLUMNS.map((col, i) => {
          const photos = columnPhotos(i);
          return (
            <div key={i} className={`flex-1 min-w-0 ${col.show}`}>
              <div
                className={`wall-col flex flex-col gap-3 sm:gap-4 ${col.reverse ? "reverse" : ""}`}
                style={{ "--wall-speed": col.speed }}
              >
                {[...photos, ...photos].map((src, j) => (
                  <Photo
                    key={j}
                    src={src}
                    alt=""
                    quality={60}
                    sizes="(min-width: 1024px) 20vw, (min-width: 640px) 30vw, 45vw"
                    className={`w-full rounded-[1.25rem] sm:rounded-card shadow-sm ${
                      (j + i) % 3 === 0 ? "aspect-square" : "aspect-[4/5]"
                    }`}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
