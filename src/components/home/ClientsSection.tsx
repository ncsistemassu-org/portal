import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { ClientsMosaic } from "@/components/ClientsMosaic";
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
          <ClientsMosaic items={clients} />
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
