import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import SectionHeader from "@/components/SectionHeader";
import { clients } from "@/data/content";

const ClientsSection = () => {
  return (
    <section className="section">
      <div className="container-page">
        <SectionHeader
          eyebrow="Clientes"
          title="A confiança de organizações líderes."
          description="Orgulhamo-nos de ser parceiros de confiança de algumas das maiores empresas e instituições de Angola."
        />

        <Reveal delay={0.1} className="mt-12">
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border md:grid-cols-3">
            {clients.map((client) => (
              <div
                key={client.name}
                className="flex min-h-[120px] items-center justify-center bg-background px-6 py-6 transition-colors duration-300 hover:bg-muted/60 sm:min-h-[140px]"
              >
                <img
                  src={client.logo}
                  alt={`Logótipo ${client.name}`}
                  className="h-14 w-auto max-w-[160px] object-contain sm:h-16"
                  loading="lazy"
                />
              </div>
            ))}
          </div>
        </Reveal>

        <Reveal delay={0.15} className="mt-8 text-center">
          <Link to="/clientes" className="btn btn-ghost btn-sm">
            Ver clientes e depoimentos
            <ArrowRight />
          </Link>
        </Reveal>
      </div>
    </section>
  );
};

export default ClientsSection;
