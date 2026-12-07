import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { servicesSummary } from "@/data/content";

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
            <h2 className="display-2 mt-5 text-foreground">Soluções completas, do diagnóstico à operação.</h2>
            <p className="lead mt-4">
              Combinamos profundidade técnica e visão de negócio para entregar tecnologia que funciona — e continua a
              funcionar.
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <Link to="/servicos" className="btn btn-outline btn-md shrink-0">
              Ver todos os serviços
              <ArrowRight />
            </Link>
          </Reveal>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {servicesSummary.map((service, index) => (
            <Reveal key={service.title} delay={index * 0.06} y={16} className="h-full">
              <Link
                to={`/servicos#servico-${index + 1}`}
                className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-background/80 p-6 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-[0_0_0_1px_rgba(19,129,88,0.12),0_20px_50px_-20px_rgba(19,129,88,0.35)]"
              >
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand-400/0 to-transparent transition-all duration-500 group-hover:via-brand-400/80"
                />
                <div
                  aria-hidden="true"
                  className="absolute -right-10 -top-10 h-28 w-28 rounded-full bg-brand-500/0 blur-2xl transition-colors duration-500 group-hover:bg-brand-500/10"
                />

                <div className="flex items-start justify-between gap-4">
                  <span className="relative grid h-11 w-11 place-items-center rounded-xl border border-border bg-background text-primary transition-all duration-300 group-hover:border-brand-200 group-hover:bg-brand-50 group-hover:shadow-[0_0_20px_rgba(19,129,88,0.15)]">
                    <service.icon className="h-5 w-5" />
                  </span>
                  <span className="font-mono text-[11px] tracking-[0.2em] text-muted-foreground/60">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>

                <h3 className="mt-5 font-display text-lg font-semibold tracking-tight text-foreground">
                  {service.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{service.desc}</p>

                <span className="mt-auto inline-flex items-center gap-1.5 pt-6 text-[13px] font-semibold text-foreground">
                  <span className="relative">
                    Ver detalhes
                    <span className="absolute -bottom-0.5 left-0 h-px w-0 bg-primary transition-all duration-300 group-hover:w-full" />
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-primary transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;
