import { Quote } from "lucide-react";
import Layout from "@/components/Layout";
import { PageMeta } from "@/components/PageMeta";
import { PageHero } from "@/components/PageHero";
import { Reveal } from "@/components/Reveal";
import SectionHeader from "@/components/SectionHeader";
import CTASection from "@/components/home/CTASection";
import { clients, testimonials } from "@/data/content";
import clientsHero from "@/assets/hero-bg.webp";

const initials = (name: string) =>
  name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("");

const Clients = () => {
  return (
    <Layout>
      <PageMeta
        title="Clientes"
        description="Conheça as organizações que confiam na NCSISTEMAS para transformar a sua tecnologia — da banca à energia, das telecomunicações ao sector público."
      />

      <PageHero
        eyebrow="Clientes"
        title={
          <>
            Relações de confiança, construídas com <span className="text-gradient">resultados.</span>
          </>
        }
        description="Trabalhamos com organizações de diferentes dimensões e sectores, unidas pela exigência de tecnologia segura, estável e bem executada."
        image={{
          src: clientsHero,
          alt: "Representação abstracta de infraestrutura tecnológica",
          caption: "Parcerias de confiança",
        }}
      />

      {/* Client grid */}
      <section className="section">
        <div className="container-page">
          <SectionHeader
            eyebrow="Parceiros"
            title="Quem confia em nós"
            description="Algumas das maiores empresas e instituições de Angola escolheram a NCSISTEMAS como parceiro tecnológico."
          />

          <Reveal delay={0.1} className="mt-12">
            <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border md:grid-cols-3">
              {clients.map((client) => (
                <div
                  key={client.name}
                  className="flex min-h-[140px] items-center justify-center bg-background px-8 py-8 transition-colors duration-300 hover:bg-muted/60 sm:min-h-[160px]"
                >
                  <img
                    src={client.logo}
                    alt={`Logótipo ${client.name}`}
                    className="h-16 w-auto max-w-[180px] object-contain sm:h-20"
                    loading="lazy"
                  />
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Testimonials */}
      <section className="section surface-subtle border-y border-border">
        <div className="container-page">
          <SectionHeader
            eyebrow="Depoimentos"
            title="O que dizem os nossos clientes"
            description="A confiança constrói-se projecto a projecto. Estas são algumas palavras de quem já trabalhou connosco."
          />

          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {testimonials.map((testimonial, index) => (
              <Reveal key={testimonial.name} delay={index * 0.07} y={16}>
                <figure className="card-soft flex h-full flex-col p-7">
                  <Quote className="h-7 w-7 text-brand-200" aria-hidden="true" />
                  <blockquote className="mt-5 flex-1 text-[15px] leading-relaxed text-foreground/80">
                    “{testimonial.text}”
                  </blockquote>
                  <figcaption className="mt-6 flex items-center gap-3 border-t border-border pt-5">
                    <span className="grid h-10 w-10 place-items-center rounded-full bg-brand-50 text-[13px] font-semibold text-brand-700">
                      {initials(testimonial.name)}
                    </span>
                    <span>
                      <span className="block text-sm font-semibold text-foreground">{testimonial.name}</span>
                      <span className="block text-xs text-muted-foreground">{testimonial.role}</span>
                    </span>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <CTASection />
    </Layout>
  );
};

export default Clients;
