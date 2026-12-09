import Layout from "@/components/Layout";
import { PageMeta } from "@/components/PageMeta";
import HeroSection from "@/components/home/HeroSection";
import AboutSection from "@/components/home/AboutSection";
import ServicesSection from "@/components/home/ServicesSection";
import DifferentialsSection from "@/components/home/DifferentialsSection";
import ClientsSection from "@/components/home/ClientsSection";
import CTASection from "@/components/home/CTASection";

const Index = () => {
  return (
    <Layout>
      <PageMeta
        title="NCSISTEMAS — Transformação digital em Angola"
        description="Software, NOC, SOC e infraestrutura de TI. Há mais de 10 anos a construir a tecnologia que move as organizações angolanas."
      />
      <HeroSection />
      <AboutSection />
      <ServicesSection />
      <DifferentialsSection />
      <ClientsSection />
      <CTASection />
    </Layout>
  );
};

export default Index;
