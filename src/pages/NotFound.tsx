import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Layout from "@/components/Layout";
import { PageMeta } from "@/components/PageMeta";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: rota inexistente:", location.pathname);
  }, [location.pathname]);

  return (
    <Layout>
      <PageMeta title="Página não encontrada" description="O endereço que procura não existe ou foi movido." />
      <section className="relative flex min-h-[72vh] items-center overflow-hidden pb-24 pt-32">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute inset-0 grid-bg opacity-60 [mask-image:radial-gradient(ellipse_65%_65%_at_50%_40%,black,transparent)]" />
          <div className="absolute left-1/2 top-1/3 h-72 w-72 -translate-x-1/2 rounded-full bg-brand-500/10 blur-[110px]" />
        </div>

        <div className="container-page text-center">
          <span className="eyebrow">
            <span className="eyebrow-dot" />
            Erro 404
          </span>
          <h1 className="display-1 mt-6">
            Esta página saiu do <span className="text-gradient">radar.</span>
          </h1>
          <p className="lead mx-auto mt-4 max-w-xl">
            O endereço que procura não existe ou foi movido. Volte ao início ou explore as nossas soluções.
          </p>
          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link to="/" className="btn btn-primary btn-lg">
              <ArrowLeft />
              Voltar ao início
            </Link>
            <Link to="/servicos" className="btn btn-outline btn-lg">
              Explorar serviços
              <ArrowRight />
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default NotFound;
