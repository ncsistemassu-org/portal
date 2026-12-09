import { Link } from "react-router-dom";
import { ArrowRight, Eye, Target } from "lucide-react";
import Layout from "@/components/Layout";
import { PageMeta } from "@/components/PageMeta";
import { PageHero } from "@/components/PageHero";
import { Reveal } from "@/components/Reveal";
import CTASection from "@/components/home/CTASection";
import { stats, values } from "@/data/content";
import aboutTeam from "@/assets/about-team.jpg";
import servicesTeam from "@/assets/services-team.jpg";
import heroBg from "@/assets/hero-bg.webp";

const processSteps = [
  {
    title: "Diagnóstico",
    desc: "Compreendemos o contexto, os sistemas e os objectivos do negócio antes de propor qualquer solução.",
  },
  {
    title: "Desenho",
    desc: "Definimos a solução, o âmbito e o plano de execução com critérios claros de sucesso.",
  },
  {
    title: "Implementação",
    desc: "Executamos com governança, segurança e comunicação contínua ao longo de todo o projecto.",
  },
  {
    title: "Operação",
    desc: "Monitorizamos, mantemos e evoluímos a solução para que continue a gerar valor.",
  },
];

const About = () => {
  return (
    <Layout>
      <PageMeta
        title="Sobre nós"
        description="Conheça a NCSISTEMAS: mais de 10 anos de experiência em transformação digital, segurança da informação e tecnologia em Angola."
      />

      <PageHero
        eyebrow="Sobre a NCSISTEMAS"
        title={
          <>
            Mais de uma década a construir o futuro digital de <span className="text-gradient">Angola.</span>
          </>
        }
        description="Somos uma equipa angolana que combina conhecimento profundo do contexto local com os padrões internacionais de engenharia e segurança."
        images={[
          {
            src: aboutTeam,
            alt: "Equipa da NCSISTEMAS reunida em Luanda",
            caption: "Luanda, Angola",
          },
          {
            src: servicesTeam,
            alt: "Equipa da NCSISTEMAS a colaborar num projecto",
            caption: "Trabalho em equipa",
          },
          {
            src: heroBg,
            alt: "Infraestrutura tecnológica da NCSISTEMAS",
            caption: "Tecnologia com raízes locais",
          },
        ]}
      />

      {/* Story */}
      <section className="section">
        <div className="container-page">
          <div className="grid items-center gap-14 lg:grid-cols-2 lg:gap-16">
            <Reveal>
              <span className="eyebrow">
                <span className="eyebrow-dot" />
                A nossa história
              </span>
              <h2 className="display-2 mt-5">Uma jornada de inovação, com raízes em Angola.</h2>
              <div className="mt-5 space-y-4 text-[15px] leading-relaxed text-muted-foreground sm:text-base">
                <p>
                  Fundada em Angola, a NCSISTEMAS nasceu com a missão de transformar o panorama tecnológico do país.
                  Ao longo de mais de 10 anos, construímos uma reputação sólida como parceiros de confiança para
                  empresas que buscam a excelência digital.
                </p>
                <p>
                  A nossa equipa é composta por profissionais altamente qualificados, apaixonados por tecnologia e
                  comprometidos com o desenvolvimento do talento angolano. Acreditamos que a transformação digital é o
                  motor do crescimento económico de Angola.
                </p>
              </div>
              <Link to="/contacto" className="btn btn-outline btn-md mt-8">
                Conhecer a equipa
                <ArrowRight />
              </Link>
            </Reveal>

            <Reveal delay={0.1} y={22}>
              <div className="relative overflow-hidden rounded-[26px] border border-border bg-muted">
                <img
                  src={servicesTeam}
                  alt="Equipa da NCSISTEMAS a planear soluções tecnológicas"
                  className="h-[360px] w-full object-cover sm:h-[440px]"
                  loading="lazy"
                />
                <div className="absolute bottom-5 left-5 rounded-xl border border-white/15 bg-ink/60 px-4 py-3 backdrop-blur">
                  <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-white/50">Sede</p>
                  <p className="mt-0.5 text-sm font-semibold text-white">Luanda, Angola</p>
                </div>
              </div>
            </Reveal>
          </div>

          <Reveal delay={0.15} className="mt-16">
            <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border md:grid-cols-4">
              {stats.map((stat) => (
                <div key={stat.label} className="bg-background px-6 py-6">
                  <dt className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                    {stat.label}
                  </dt>
                  <dd className="mt-2 font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                    {stat.value}
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </section>

      {/* Mission / Vision */}
      <section className="section surface-subtle border-y border-border">
        <div className="container-page">
          <Reveal className="max-w-2xl">
            <span className="eyebrow">
              <span className="eyebrow-dot" />
              Propósito
            </span>
            <h2 className="display-2 mt-5">O que nos move todos os dias.</h2>
          </Reveal>

          <div className="mt-10 grid gap-4 md:grid-cols-2">
            <Reveal delay={0.05}>
              <div className="card-soft h-full p-8">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand-700">
                  <Target className="h-5 w-5" />
                </span>
                <h3 className="mt-5 font-display text-xl font-semibold tracking-tight">Missão</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
                  Fornecer soluções tecnológicas inovadoras e seguras que impulsionem a transformação digital das
                  organizações angolanas, contribuindo para o desenvolvimento económico e social do país.
                </p>
              </div>
            </Reveal>
            <Reveal delay={0.1}>
              <div className="card-soft h-full p-8">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand-700">
                  <Eye className="h-5 w-5" />
                </span>
                <h3 className="mt-5 font-display text-xl font-semibold tracking-tight">Visão</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
                  Ser a referência em transformação digital em Angola e na região da África Austral, reconhecidos pela
                  excelência, inovação e pelo impacto positivo na sociedade.
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="section">
        <div className="container-page">
          <Reveal className="max-w-2xl">
            <span className="eyebrow">
              <span className="eyebrow-dot" />
              Valores
            </span>
            <h2 className="display-2 mt-5">O que nos define.</h2>
          </Reveal>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((value, index) => (
              <Reveal key={value.title} delay={index * 0.06} y={16}>
                <div className="card-interactive h-full p-6">
                  <span className="grid h-10 w-10 place-items-center rounded-xl border border-border bg-background text-primary">
                    <value.icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-5 font-display text-base font-semibold tracking-tight">{value.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{value.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Process */}
      <section className="section border-t border-border">
        <div className="container-page">
          <div className="grid gap-10 lg:grid-cols-[0.9fr_1.4fr] lg:gap-16">
            <Reveal>
              <span className="eyebrow">
                <span className="eyebrow-dot" />
                Metodologia
              </span>
              <h2 className="display-2 mt-5">Como trabalhamos.</h2>
              <p className="lead mt-4 max-w-sm">
                Um processo claro, previsível e transparente — do primeiro diagnóstico à operação contínua.
              </p>
            </Reveal>

            <div className="grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2">
              {processSteps.map((step, index) => (
                <Reveal key={step.title} delay={index * 0.05} y={14}>
                  <div className="h-full bg-background p-6">
                    <span className="font-display text-[11px] font-semibold tracking-[0.16em] text-primary">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <h3 className="mt-4 font-display text-base font-semibold tracking-tight">{step.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.desc}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      <CTASection />
    </Layout>
  );
};

export default About;
