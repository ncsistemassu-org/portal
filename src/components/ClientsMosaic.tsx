import type { CSSProperties, PointerEvent } from "react";
import { cn } from "@/lib/utils";

export interface ClientLogo {
  name: string;
  logo: string;
}

/** Per-tile colour washes — analogous hues keep the wall cohesive. */
const TINTS = [
  "radial-gradient(125% 130% at 12% 0%, hsl(var(--brand-500) / 0.3), transparent 58%)",
  "radial-gradient(125% 130% at 88% 6%, hsl(190 72% 45% / 0.26), transparent 60%)",
  "radial-gradient(130% 120% at 50% 112%, hsl(160 64% 38% / 0.28), transparent 62%)",
  "radial-gradient(120% 130% at 0% 100%, hsl(142 60% 42% / 0.24), transparent 60%)",
  "radial-gradient(120% 130% at 100% 92%, hsl(205 70% 46% / 0.23), transparent 62%)",
  "radial-gradient(120% 120% at 50% 0%, hsl(168 62% 44% / 0.26), transparent 58%)",
];

interface ClientsMosaicProps {
  items: ClientLogo[];
  variant?: "home" | "page";
  className?: string;
}

/**
 * Client logo wall.
 *
 * Each tile gets its own colour wash and dot texture against the hairline grid,
 * and a highlight that follows the pointer — the tile under the cursor lights up
 * while the logo plate lifts slightly.
 */
export function ClientsMosaic({ items, variant = "home", className }: ClientsMosaicProps) {
  const cellSpacing =
    variant === "home"
      ? "min-h-[140px] px-5 py-6 sm:min-h-[160px]"
      : "min-h-[160px] px-6 py-7 sm:min-h-[180px]";

  const logoSizing =
    variant === "home" ? "h-11 max-w-[136px] sm:h-12" : "h-12 max-w-[156px] sm:h-14";

  const trackPointer = (event: PointerEvent<HTMLDivElement>) => {
    const cell = event.currentTarget;
    const rect = cell.getBoundingClientRect();
    cell.style.setProperty("--mx", `${Math.round(event.clientX - rect.left)}px`);
    cell.style.setProperty("--my", `${Math.round(event.clientY - rect.top)}px`);
  };

  return (
    <div
      className={cn(
        "grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border md:grid-cols-3",
        className,
      )}
    >
      {items.map((client, index) => (
        <div
          key={client.name}
          onPointerMove={trackPointer}
          style={{ "--cell-tint": TINTS[index % TINTS.length] } as CSSProperties}
          className={cn(
            "client-cell group relative flex items-center justify-center overflow-hidden",
            cellSpacing,
          )}
        >
          <span aria-hidden="true" className="client-cell__pattern" />
          <span aria-hidden="true" className="client-cell__spot" />

          <span className="relative z-10 flex items-center justify-center rounded-xl bg-white px-4 py-3 shadow-[0_18px_40px_-26px_rgba(0,0,0,0.85)] ring-1 ring-black/5 transition-all duration-500 ease-out group-hover:-translate-y-1 group-hover:shadow-[0_26px_52px_-26px_rgba(0,0,0,0.95)]">
            <img
              src={client.logo}
              alt={`Logótipo ${client.name}`}
              loading="lazy"
              className={cn("w-auto object-contain", logoSizing)}
            />
          </span>
        </div>
      ))}
    </div>
  );
}
