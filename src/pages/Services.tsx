import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Layout from "@/components/Layout";
import { PageMeta } from "@/components/PageMeta";
import { PageHero } from "@/components/PageHero";
import { Reveal } from "@/components/Reveal";
import CTASection from "@/components/home/CTASection";
import { pillars } from "@/data/content";
import servicesTeam from "@/assets/services-team.jpg";
import differentialsDev from "@/assets/differentials-dev.jpg";
import heroBg from "@/assets/hero-bg.webp";

const Services = () => {
  return (
    <Layout>
      <PageMeta
        title="Serviços"
        description="Quatro pilares: desenvolvimento de software, NOC (operações de rede), SOC (operações de segurança) e infraestrutura de TI — do código à operação."
      />

      <PageHero
        eyebrow="Serviços"
        title={
          <>
            Quatro pilares, do código à <span className="text-gradient">operação.</span>
          </>
        }
        description="Software, NOC, SOC e infraestrutura. Cada pilar cobre uma parte do ciclo de vida da sua tecnologia — e os quatro funcionam como um só."
        images={[
          {
            src: servicesTeam,
            alt: "Equipa da NCSISTEMAS a trabalhar em soluções tecnológicas",
            caption: "Do código à operação",
          },
          {
            src: differentialsDev,
            alt: "Engenheiro a trabalhar em código",
            caption: "Engenharia no terreno",
          },
          {
            src: heroBg,
            alt: "Infraestrutura tecnológica da NCSISTEMAS",
            caption: "Infraestrutura crítica",
          },
        ]}
      >
        <nav aria-label="Pilares de serviço" className="flex flex-wrap gap-2">
          {pillars.map((pillar) => (
            <a
              key={pillar.id}
              href={`#${pillar.id}`}
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[12px] font-medium text-white/75 backdrop-blur transition-colors hover:border-white/30 hover:bg-white/15 hover:text-white sm:px-3.5 sm:text-[12.5px]"
            >
              <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/50 sm:text-[10px]">
                {pillar.label}
              </span>
              {pillar.title}
            </a>
          ))}
        </nav>
      </PageHero>

      <section className="section">
        <div className="container-page">
          <div className="divide-y divide-border border-t border-border">
            {pillars.map((pillar, index) => (
              <div key={pillar.id} id={pillar.id} className="scroll-mt-28 py-12 md:py-16">
                <Reveal>
                  <div className="grid gap-8 lg:grid-cols-[0.85fr_1.5fr] lg:gap-14">
                    <div className="lg:sticky lg:top-28 lg:self-start">
                      <div className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                        <span>Pilar {String(index + 1).padStart(2, "0")}</span>
                        <span className="font-mono text-[10px] tracking-[0.18em] text-brand-600 dark:text-brand-400">
                          {pillar.label}
                        </span>
                        <span className="h-px w-8 bg-border" />
                      </div>
                      <div className="mt-5 flex items-start gap-3.5">
                        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-border bg-background text-primary">
                          <pillar.icon className="h-5 w-5" />
                        </span>
                        <h2 className="display-3 pt-1">{pillar.title}</h2>
                      </div>
                      <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
                        {pillar.description}
                      </p>
                      <p className="mt-2 max-w-sm text-[13px] leading-relaxed text-muted-foreground/80">
                        {pillar.summary}
                      </p>
                      <Link to="/contacto" className="btn btn-ghost btn-sm mt-4 -ml-2.5">
                        Falar sobre este pilar
                        <ArrowRight />
                      </Link>
                    </div>

                    <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
                      {pillar.items.map((item) => (
                        <div key={item.title} className="flex gap-3">
                          <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-muted text-foreground/70">
                            <item.icon className="h-4 w-4" />
                          </span>
                          <div>
                            <h3 className="text-sm font-semibold text-foreground">{item.title}</h3>
                            <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">{item.desc}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </Reveal>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CTASection />
    </Layout>
  );
};

export default Services;
