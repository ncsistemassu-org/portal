import { useEffect, useState, type ReactNode } from "react";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

interface PageHeroImage {
  src: string;
  alt: string;
  caption?: string;
}

interface PageHeroProps {
  eyebrow: string;
  title: ReactNode;
  description: string;
  /** Full-bleed background slides. Multiple images cross-fade automatically. */
  images?: PageHeroImage[];
  image?: PageHeroImage;
  children?: ReactNode;
  className?: string;
}

const SLIDE_INTERVAL = 6000;

/**
 * Shared hero for interior pages.
 *
 * With `images`, the first photo fills the whole hero and the remaining ones
 * cross-fade in on a timer — text stays on a solid dark veil, no gradients.
 * Without images, it keeps the light editorial layout used by legal pages.
 */
export function PageHero({
  eyebrow,
  title,
  description,
  images,
  image,
  children,
  className,
}: PageHeroProps) {
  const slides = images?.length ? images : image ? [image] : [];
  const hasMedia = slides.length > 0;
  const [active, setActive] = useState(0);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (slides.length < 2 || reduce) return;

    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % slides.length);
    }, SLIDE_INTERVAL);

    return () => window.clearInterval(timer);
  }, [slides.length, reduce]);

  return (
    <section
      className={cn(
        "relative overflow-hidden border-b border-border",
        hasMedia
          ? "hero-overlay isolate flex min-h-[560px] items-center bg-ink pb-20 pt-32 md:min-h-[640px] md:pb-24 md:pt-40"
          : "pb-16 pt-32 md:pb-20 md:pt-40",
        className,
      )}
    >
      {hasMedia && (
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-ink">
          {slides.map((slide, index) => (
            <img
              key={slide.src}
              src={slide.src}
              alt=""
              className={cn(
                "absolute inset-0 h-full w-full object-cover transition-[opacity,transform] [transition-duration:1400ms] ease-out motion-reduce:transition-none",
                index === active
                  ? "scale-105 opacity-100 motion-reduce:scale-100"
                  : "scale-100 opacity-0",
              )}
              loading={index === 0 ? "eager" : "lazy"}
              decoding="async"
              draggable={false}
            />
          ))}
          <div className="absolute inset-0 bg-ink/75" />
        </div>
      )}

      <div className="container-page relative z-10">
        <div className="max-w-3xl">
          <span className={cn("eyebrow opacity-0 animate-fade-up", hasMedia && "eyebrow-dark")}>
            <span className="eyebrow-dot" />
            {eyebrow}
          </span>
          <h1
            className={cn(
              "display-1 mt-6 text-foreground opacity-0 animate-fade-up [animation-delay:80ms]",
              hasMedia && "text-white",
            )}
          >
            {title}
          </h1>
          <p
            className={cn(
              "lead mt-6 max-w-2xl opacity-0 animate-fade-up [animation-delay:160ms]",
              hasMedia && "text-white/70",
            )}
          >
            {description}
          </p>
          {children && (
            <div className="mt-8 opacity-0 animate-fade-up [animation-delay:240ms]">{children}</div>
          )}
        </div>

        {hasMedia && (
          <div className="mt-10 flex flex-wrap items-center gap-4 opacity-0 animate-fade-up [animation-delay:320ms]">
            {slides[active]?.caption && (
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-2 backdrop-blur-md">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-400" />
                <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-white/75">
                  {slides[active].caption}
                </span>
              </span>
            )}

            {slides.length > 1 && (
              <div className="flex items-center gap-2" role="group" aria-label="Imagens do cabeçalho">
                {slides.map((slide, index) => (
                  <button
                    key={slide.src}
                    type="button"
                    onClick={() => setActive(index)}
                    aria-label={`Ver imagem ${index + 1}`}
                    aria-current={index === active ? "true" : undefined}
                    className={cn(
                      "h-1.5 rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60",
                      index === active ? "w-8 bg-brand-400" : "w-3 bg-white/30 hover:bg-white/60",
                    )}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
