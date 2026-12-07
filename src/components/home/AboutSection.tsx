import { Link } from "react-router-dom";
import { ArrowRight, Check } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import aboutTeam from "@/assets/about-team.jpg";

const pillars = [
  "Equipa local altamente qualificada",
  "Metodologias e padrões internacionais",
  "Compromisso com resultados mensuráveis",
];

const AboutSection = () => {
  return (
    <section className="section border-t border-border">
      <div className="container-page">
        <div className="grid items-center gap-14 lg:grid-cols-2 lg:gap-16">
          <Reveal className="order-2 lg:order-1" y={22}>
            <div className="relative">
              <div className="relative overflow-hidden rounded-[26px] border border-border bg-muted">
                <img
                  src={aboutTeam}
                  alt="Equipa da NCSISTEMAS a colaborar num projecto tecnológico"
                  className="h-[340px] w-full object-cover sm:h-[420px]"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/45 via-transparent to-transparent" />
              </div>

              <div className="absolute -bottom-6 left-5 right-5 rounded-2xl border border-border bg-background/95 p-5 shadow-lift backdrop-blur sm:left-8 sm:right-auto sm:max-w-[16rem]">
                <p className="font-display text-3xl font-semibold tracking-tight text-foreground">10+</p>
                <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
                  anos a impulsionar a transformação digital em Angola.
                </p>
              </div>
            </div>
          </Reveal>

          <Reveal className="order-1 lg:order-2" y={22}>
            <span className="eyebrow">
              <span className="eyebrow-dot" />
              Sobre a NCSISTEMAS
            </span>
            <h2 className="display-2 mt-5 text-foreground">
              Tecnologia construída por talento angolano, para padrões globais.
            </h2>
            <div className="mt-5 space-y-4 text-[15px] leading-relaxed text-muted-foreground sm:text-base">
              <p>
                A NCSISTEMAS é uma empresa angolana especializada em transformação digital, segurança da informação e
                soluções tecnológicas de ponta. Há mais de 10 anos que ajudamos organizações a modernizar processos,
                proteger dados e alcançar resultados excepcionais.
              </p>
              <p>
                O nosso compromisso é com o desenvolvimento do talento angolano, promovendo a inovação local e
                conectando Angola ao futuro digital global.
              </p>
            </div>

            <ul className="mt-7 space-y-3">
              {pillars.map((pillar) => (
                <li key={pillar} className="flex items-center gap-3 text-sm font-medium text-foreground">
                  <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700">
                    <Check className="h-3 w-3" />
                  </span>
                  {pillar}
                </li>
              ))}
            </ul>

            <Link to="/sobre" className="btn btn-outline btn-md mt-8">
              Conhecer a empresa
              <ArrowRight />
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
