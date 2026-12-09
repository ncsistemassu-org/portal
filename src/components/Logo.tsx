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
export function Logo({ compact = false, className, to = "/" }: LogoProps) {
  return (
    <Link
      to={to}
      className={cn("group inline-flex items-center rounded-lg focus-visible:outline-none", className)}
      aria-label="NCSISTEMAS — página inicial"
    >
      <span className="logo-live">
        <img
          src={logo}
          alt="NCSISTEMAS"
          className={cn(
            "relative z-10 w-auto object-contain transition-transform duration-500 ease-out group-hover:scale-[1.04]",
            compact ? "h-8" : "h-10",
          )}
        />
      </span>
    </Link>
  );
}
