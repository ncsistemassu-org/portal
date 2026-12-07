import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Layout from "@/components/Layout";
import { PageMeta } from "@/components/PageMeta";
import { PageHero } from "@/components/PageHero";
import { Reveal } from "@/components/Reveal";
import CTASection from "@/components/home/CTASection";
import { serviceCategories } from "@/data/content";
import servicesTeam from "@/assets/services-team.jpg";

const Services = () => {
  return (
    <Layout>
      <PageMeta
        title="Serviços"
        description="Segurança da informação, transformação digital, infraestrutura e cloud, desenvolvimento de software, UX/UI e monitorização ITIL — soluções completas para o seu negócio."
      />

      <PageHero
        eyebrow="Serviços"
        title={
          <>
            Soluções completas, do diagnóstico à <span className="text-gradient">operação.</span>
          </>
        }
        description="Seis áreas de especialidade que se combinam para cobrir todo o ciclo de vida da sua infraestrutura e dos seus produtos digitais."
        image={{
          src: servicesTeam,
          alt: "Equipa da NCSISTEMAS a trabalhar em soluções tecnológicas",
          caption: "Do diagnóstico à operação",
        }}
      >
        <nav aria-label="Áreas de serviço" className="flex flex-wrap gap-2">
          {serviceCategories.map((category, index) => (
            <a
              key={category.title}
              href={`#servico-${index + 1}`}
              className="inline-flex items-center rounded-full border border-border bg-background/80 px-3.5 py-1.5 text-[12.5px] font-medium text-muted-foreground transition-colors hover:border-foreground/20 hover:text-foreground"
            >
              {category.title}
            </a>
          ))}
        </nav>
      </PageHero>

      <section className="section">
        <div className="container-page">
          <div className="divide-y divide-border border-t border-border">
            {serviceCategories.map((category, index) => (
              <div
                key={category.title}
                id={`servico-${index + 1}`}
                className="scroll-mt-28 py-12 md:py-16"
              >
                <Reveal>
                  <div className="grid gap-8 lg:grid-cols-[0.85fr_1.5fr] lg:gap-14">
                    <div className="lg:sticky lg:top-28 lg:self-start">
                      <div className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                        <span>Área {String(index + 1).padStart(2, "0")}</span>
                        <span className="h-px w-8 bg-border" />
                      </div>
                      <div className="mt-5 flex items-start gap-3.5">
                        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-border bg-background text-primary">
                          <category.icon className="h-5 w-5" />
                        </span>
                        <h2 className="display-3 pt-1">{category.title}</h2>
                      </div>
                      <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
                        {category.description}
                      </p>
                      <Link to="/contacto" className="btn btn-ghost btn-sm mt-4 -ml-2.5">
                        Falar sobre este serviço
                        <ArrowRight />
                      </Link>
                    </div>

                    <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
                      {category.items.map((item) => (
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
