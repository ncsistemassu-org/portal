import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { pillars } from "@/data/content";

const ServicesSection = () => {
  return (
    <section className="section surface-subtle relative overflow-hidden border-y border-border">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="grid-bg absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_70%_70%_at_50%_30%,black,transparent)]" />
        <div className="absolute -top-24 right-0 h-72 w-72 rounded-full bg-brand-500/10 blur-[120px]" />
        <div className="absolute bottom-0 left-1/4 h-56 w-56 rounded-full bg-brand-400/10 blur-[100px]" />
      </div>

      <div className="container-page relative">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <Reveal className="max-w-2xl">
            <span className="eyebrow">
              <span className="eyebrow-dot" />
              Serviços
            </span>
            <h2 className="display-2 mt-5 text-foreground">
              Operação contínua, do código à infraestrutura.
            </h2>
            <p className="lead mt-4">
              Quatro pilares que se completam: construímos o software, operamos a rede, defendemos o perímetro e
              mantemos a infraestrutura a funcionar.
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <Link to="/servicos" className="btn btn-outline btn-md shrink-0">
              Ver os quatro pilares
              <ArrowRight />
            </Link>
          </Reveal>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {pillars.map((pillar, index) => (
            <Reveal key={pillar.id} delay={index * 0.06} y={16} className="h-full">
              <Link
                to={`/servicos#${pillar.id}`}
                className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-background/80 transition-all duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-[0_0_0_1px_rgba(19,129,88,0.12),0_24px_60px_-24px_rgba(19,129,88,0.4)]"
              >
                {/* Illustration panel */}
                <div className="relative flex h-[132px] items-center justify-center overflow-hidden border-b border-border bg-ink">
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(46,230,160,0.16),transparent_65%)]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 opacity-[0.14] [background-image:linear-gradient(to_right,white_1px,transparent_1px),linear-gradient(to_bottom,white_1px,transparent_1px)] [background-size:26px_26px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]"
                  />
                  <span className="relative grid h-14 w-14 place-items-center rounded-2xl border border-white/10 bg-white/[0.04] text-brand-400 ring-1 ring-white/5 transition-transform duration-500 group-hover:scale-[1.06]">
                    <pillar.icon className="h-6 w-6" />
                  </span>
                  <span className="absolute right-3 top-3 font-mono text-[10px] tracking-[0.18em] text-white/30">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="absolute bottom-3 left-3 rounded-full border border-white/10 bg-white/[0.06] px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/60">
                    {pillar.label}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <h3 className="font-display text-[15.5px] font-semibold leading-snug tracking-tight text-foreground">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">{pillar.description}</p>

                  <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-[12.5px] font-semibold text-foreground">
                    <span className="relative">
                      Ver pilar
                      <span className="absolute -bottom-0.5 left-0 h-px w-0 bg-primary transition-all duration-300 group-hover:w-full" />
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-primary transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;
