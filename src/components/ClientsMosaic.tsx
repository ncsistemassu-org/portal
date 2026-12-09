import { cn } from "@/lib/utils";

export interface ClientLogo {
  name: string;
  logo: string;
}

interface ClientsMosaicProps {
  items: ClientLogo[];
  variant?: "home" | "page";
  className?: string;
}

/**
 * Client logo wall: a clean hairline grid of logo tiles.
 */
export function ClientsMosaic({ items, variant = "home", className }: ClientsMosaicProps) {
  const cellSpacing =
    variant === "home"
      ? "min-h-[140px] px-5 py-6 sm:min-h-[160px]"
      : "min-h-[160px] px-6 py-7 sm:min-h-[180px]";

  const logoSizing =
    variant === "home" ? "h-11 max-w-[136px] sm:h-12" : "h-12 max-w-[156px] sm:h-14";

  return (
    <div
      className={cn(
        "grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border md:grid-cols-3",
        className,
      )}
    >
      {items.map((client) => (
        <div
          key={client.name}
          className={cn(
            "client-cell group relative flex items-center justify-center overflow-hidden",
            cellSpacing,
          )}
        >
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
