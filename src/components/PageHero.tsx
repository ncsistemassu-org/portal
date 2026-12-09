import { useEffect, useRef, useState, type ReactNode } from "react";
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
  image?: PageHeroImage;
  children?: ReactNode;
  className?: string;
}

/**
 * Shared hero for interior pages — keeps the light, airy editorial rhythm
 * consistent across Serviços, Sobre, Clientes, Blog and Contacto.
 * Pass `image` for a clean two-column hero with a framed visual.
 */
export function PageHero({ eyebrow, title, description, image, children, className }: PageHeroProps) {
  const imageRef = useRef<HTMLImageElement>(null);
  const [imageLoaded, setImageLoaded] = useState(false);

  // A cached image can finish before React attaches `onLoad`; check on mount.
  useEffect(() => {
    if (imageRef.current?.complete) setImageLoaded(true);
  }, [image?.src]);

  return (
    <section className={cn("relative overflow-hidden border-b border-border pb-16 pt-32 md:pb-20 md:pt-40", className)}>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 grid-bg opacity-60 [mask-image:radial-gradient(ellipse_75%_70%_at_50%_0%,black,transparent)]" />
        <div className="absolute -right-24 -top-28 h-80 w-80 rounded-full bg-brand-500/10 blur-[110px]" />
      </div>

      <div className="container-page relative">
        <div className={cn(image && "grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16")}>
          <div className={cn(image ? "max-w-2xl" : "max-w-3xl")}>
            <span className="eyebrow opacity-0 animate-fade-up">
              <span className="eyebrow-dot" />
              {eyebrow}
            </span>
            <h1 className="display-1 mt-6 text-foreground opacity-0 animate-fade-up [animation-delay:80ms]">{title}</h1>
            <p className="lead mt-6 max-w-2xl opacity-0 animate-fade-up [animation-delay:160ms]">{description}</p>
            {children && (
              <div className="mt-8 opacity-0 animate-fade-up [animation-delay:240ms]">{children}</div>
            )}
          </div>

          {image && (
            <div className="relative mt-2 opacity-0 animate-fade-up [animation-delay:220ms] lg:mt-0">
              <div
                aria-hidden="true"
                className="absolute -inset-6 -z-10 rounded-[38px] bg-gradient-to-tr from-brand-500/20 via-brand-300/10 to-transparent blur-2xl"
              />
              <div
                aria-hidden="true"
                className="absolute -bottom-4 -right-4 hidden h-full w-full rounded-[30px] border border-brand-500/25 sm:block"
              />

              <figure className="group relative rounded-[28px] bg-gradient-to-br from-white/80 via-border/60 to-brand-500/45 p-px shadow-lift dark:from-white/10 dark:to-brand-500/50">
                <div className="relative overflow-hidden rounded-[27px] bg-muted">
                  {/* Placeholder: keeps the frame from reading as "empty" while the
                      photo decodes on a slow connection. */}
                  <div
                    aria-hidden="true"
                    className={cn(
                      "pointer-events-none absolute inset-0 z-10 bg-gradient-to-br from-muted via-muted/80 to-brand-500/20 transition-opacity duration-700",
                      imageLoaded ? "opacity-0" : "animate-pulse opacity-100"
                    )}
                  />

                  <img
                    ref={imageRef}
                    src={image.src}
                    alt={image.alt}
                    className={cn(
                      "h-[300px] w-full object-cover transition-[transform,opacity] [transition-duration:1200ms] [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.045] sm:h-[360px] lg:h-[420px]",
                      imageLoaded ? "opacity-100" : "opacity-0"
                    )}
                    loading="eager"
                    decoding="async"
                    draggable={false}
                    onLoad={() => setImageLoaded(true)}
                    onError={() => setImageLoaded(true)}
                  />

                  {/* Colour wash + legibility gradient */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-br from-brand-500/10 via-transparent to-transparent"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-ink/60 via-ink/5 to-transparent"
                  />

                  {/* Hover sheen */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/15 to-transparent transition-transform [transition-duration:1100ms] ease-out group-hover:translate-x-full"
                  />

                  {/* Inner hairline ring */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-[27px] ring-1 ring-inset ring-white/15"
                  />

                  {image.caption && (
                    <figcaption className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-ink/55 px-3.5 py-2 backdrop-blur-md">
                      <span className="h-1.5 w-1.5 rounded-full bg-brand-400" />
                      <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-white/75">
                        {image.caption}
                      </span>
                    </figcaption>
                  )}
                </div>
              </figure>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
