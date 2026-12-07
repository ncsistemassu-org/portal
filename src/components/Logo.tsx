import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import logo from "@/assets/logo.png";

interface LogoProps {
  inverted?: boolean;
  compact?: boolean;
  className?: string;
  to?: string;
}

/**
 * NCSISTEMAS brand logo.
 */
export function Logo({ inverted = false, compact = false, className, to = "/" }: LogoProps) {
  return (
    <Link
      to={to}
      className={cn("group inline-flex items-center rounded-lg focus-visible:outline-none", className)}
      aria-label="NCSISTEMAS — página inicial"
    >
      <img
        src={logo}
        alt="NCSISTEMAS"
        className={cn(
          "w-auto object-contain transition-transform duration-300 group-hover:-translate-y-0.5",
          compact ? "h-8" : "h-10",
        )}
      />
    </Link>
  );
}
