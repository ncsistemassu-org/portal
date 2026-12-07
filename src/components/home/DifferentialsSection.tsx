import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { differentials } from "@/data/content";

const DifferentialsSection = () => {
  return (
    <section className="surface-ink relative overflow-hidden section">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="grid-bg-dark absolute inset-0 opacity-[0.4] [mask-image:radial-gradient(ellipse_70%_70%_at_50%_0%,black,transparent)]" />
        <div className="absolute -top-24 right-0 h-80 w-80 rounded-full bg-brand-500/20 blur-[110px]" />
      </div>

      <div className="container-page relative">
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.4fr] lg:gap-16">
          <Reveal className="max-w-md lg:sticky lg:top-28 lg:self-start">
            <span className="eyebrow eyebrow-dark">
              <span className="eyebrow-dot bg-brand-400" />
              Diferenciais
            </span>
            <h2 className="display-2 mt-5 text-white">Porquê a NCSISTEMAS?</h2>
            <p className="mt-4 text-base leading-relaxed text-white/60">
              Compromisso com a inovação, excelência e o desenvolvimento tecnológico de Angola — com a proximidade de
              quem conhece o contexto local.
            </p>
            <Link to="/contacto" className="btn btn-dark btn-md mt-8">
              Falar com a equipa
              <ArrowRight />
            </Link>
          </Reveal>

          <div className="grid gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 sm:grid-cols-2">
            {differentials.map((item, index) => (
              <Reveal key={item.title} delay={index * 0.05} y={14}>
                <div className="group h-full bg-ink p-6 transition-colors duration-300 hover:bg-white/[0.03]">
                  <div className="flex items-start justify-between">
                    <span className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/5 text-brand-400">
                      <item.icon className="h-5 w-5" />
                    </span>
                    <span className="font-display text-[11px] font-medium tracking-[0.14em] text-white/25">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-base font-semibold tracking-tight text-white">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/55">{item.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default DifferentialsSection;
