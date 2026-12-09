import { useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, MessageCircle } from "lucide-react";
import { useInView } from "framer-motion";
import { AmbientVideo } from "@/components/AmbientVideo";
import { Reveal } from "@/components/Reveal";
import { site } from "@/data/content";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import ctaVideo from "@/assets/hero-video.mp4";
import ctaPoster from "@/assets/hero-bg.webp";

const CTASection = () => {
  const surfaceRef = useRef<HTMLDivElement>(null);
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  // Only warm the video up when the block is about to be seen.
  const isNearView = useInView(surfaceRef, { once: true, margin: "300px 0px" });

  return (
    <section className="pb-20 md:pb-28">
      <div className="container-page">
        <Reveal className="mt-8 md:mt-12">
          <div
            ref={surfaceRef}
            className="surface-ink relative overflow-hidden rounded-[28px] px-6 py-16 md:px-12 md:py-20"
          >
            <div aria-hidden="true" className="pointer-events-none absolute inset-0">
              <AmbientVideo src={ctaVideo} poster={ctaPoster} active={isDesktop && isNearView} />
              <div className="absolute inset-0 bg-slate-950/70" />
              <div className="grid-bg-dark absolute inset-0 opacity-30 [mask-image:radial-gradient(ellipse_60%_80%_at_50%_50%,black,transparent)]" />
              <div className="absolute -top-24 left-1/2 h-64 w-[32rem] -translate-x-1/2 rounded-full bg-brand-500/20 blur-[110px]" />
              <div className="absolute -bottom-32 right-0 h-64 w-64 rounded-full bg-brand-400/10 blur-[90px]" />
            </div>

            <div className="relative mx-auto max-w-2xl text-center">
              <span className="eyebrow eyebrow-dark">
                <span className="eyebrow-dot bg-brand-400" />
                Próximo passo
              </span>
              <h2 className="display-2 mt-5 text-white">
                Vamos construir o próximo capítulo digital da sua empresa.
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-white/60">
                Conte-nos o seu desafio. A nossa equipa ajuda a definir o caminho, o investimento e os próximos passos
                — sem compromisso.
              </p>

              <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Link to="/contacto" className="btn btn-dark btn-lg">
                  Pedir orçamento
                  <ArrowRight />
                </Link>
                <a
                  href={site.whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline-dark btn-lg"
                >
                  <MessageCircle />
                  Falar no WhatsApp
                </a>
              </div>

              <p className="mt-7 text-[13px] text-white/55">
                Ou escreva para{" "}
                <a href={`mailto:${site.email}`} className="text-white/70 underline-offset-4 transition-colors hover:text-white hover:underline">
                  {site.email}
                </a>
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};

export default CTASection;
