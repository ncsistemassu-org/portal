import { useState } from "react";
import { ArrowUpRight, Calendar, Clock } from "lucide-react";
import Layout from "@/components/Layout";
import { PageMeta } from "@/components/PageMeta";
import { PageHero } from "@/components/PageHero";
import { Reveal } from "@/components/Reveal";
import CTASection from "@/components/home/CTASection";
import { blogCategories, posts } from "@/data/content";
import { cn } from "@/lib/utils";
import blogHero from "@/assets/differentials-dev.jpg";
import servicesTeam from "@/assets/services-team.jpg";
import aboutTeam from "@/assets/about-team.jpg";

function PostCover({ category, featured = false }: { category: string; featured?: boolean }) {
  return (
    <div
      className={cn(
        "relative overflow-hidden border-b border-border bg-brand-50",
        featured ? "min-h-[220px] lg:min-h-full lg:border-b-0 lg:border-r" : "h-44",
      )}
    >
      <div className="absolute -right-8 -top-10 h-36 w-36 rounded-full border border-brand-200/70" aria-hidden="true" />
      <div className="absolute -right-2 -top-4 h-20 w-20 rounded-full border border-brand-200/70" aria-hidden="true" />
      <div className="absolute bottom-8 right-10 h-3 w-3 rounded-full bg-primary" aria-hidden="true" />
      <span className="absolute bottom-4 left-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-brand-700/60">
        {category}
      </span>
    </div>
  );
}

const Blog = () => {
  const [active, setActive] = useState("Todos");
  const filtered = active === "Todos" ? posts : posts.filter((post) => post.category === active);
  const [featured, ...rest] = filtered;

  return (
    <Layout>
      <PageMeta
        title="Blog & Insights"
        description="Artigos e perspectivas sobre segurança, cloud, transformação digital, DevOps e inovação em Angola."
      />

      <PageHero
        eyebrow="Blog & Insights"
        title={
          <>
            Ideias para navegar a próxima vaga <span className="text-gradient">tecnológica.</span>
          </>
        }
        description="Perspectivas práticas sobre segurança, cloud, engenharia e transformação digital — escritas por quem implementa no terreno."
        images={[
          {
            src: blogHero,
            alt: "Profissional de engenharia a trabalhar em código",
            caption: "Insights do terreno",
          },
          {
            src: servicesTeam,
            alt: "Equipa da NCSISTEMAS a colaborar num projecto",
            caption: "Engenharia aplicada",
          },
          {
            src: aboutTeam,
            alt: "Equipa da NCSISTEMAS reunida em Luanda",
            caption: "Conhecimento local",
          },
        ]}
      />

      {/* Categories */}
      <div className="sticky top-[70px] z-30 border-b border-border bg-background/85 backdrop-blur-xl">
        <div className="container-page">
          <div className="no-scrollbar flex gap-1.5 overflow-x-auto py-3.5" role="tablist" aria-label="Categorias do blog">
            {blogCategories.map((category) => (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active === category}
                onClick={() => setActive(category)}
                className={cn(
                  "shrink-0 rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors",
                  active === category
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      </div>

      <section className="section">
        <div className="container-page">
          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border py-20 text-center">
              <p className="text-sm text-muted-foreground">Ainda não existem artigos nesta categoria.</p>
            </div>
          ) : (
            <>
              {featured && (
                <Reveal>
                  <article className="card-soft overflow-hidden lg:grid lg:grid-cols-2">
                    <PostCover category={featured.category} featured />
                    <div className="flex flex-col p-7 lg:p-10">
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
                        <span className="rounded-full bg-brand-50 px-2.5 py-1 font-medium text-brand-700">
                          {featured.category}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5" />
                          {featured.date}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5" />
                          {featured.reading} de leitura
                        </span>
                      </div>
                      <h2 className="mt-5 font-display text-2xl font-semibold leading-tight tracking-[-0.02em] text-foreground lg:text-3xl">
                        {featured.title}
                      </h2>
                      <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">{featured.summary}</p>
                      <span className="mt-auto inline-flex items-center gap-1.5 pt-8 text-[13px] font-semibold text-foreground">
                        Ler artigo
                        <ArrowUpRight className="h-4 w-4 text-primary" />
                      </span>
                    </div>
                  </article>
                </Reveal>
              )}

              {rest.length > 0 && (
                <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {rest.map((post, index) => (
                    <Reveal key={post.title} delay={index * 0.05} y={16} className="h-full">
                      <article className="group card-interactive flex h-full flex-col overflow-hidden">
                        <PostCover category={post.category} />
                        <div className="flex flex-1 flex-col p-6">
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11.5px] text-muted-foreground">
                            <span className="rounded-full bg-brand-50 px-2 py-0.5 font-medium text-brand-700">
                              {post.category}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {post.date}
                            </span>
                          </div>
                          <h3 className="mt-3 font-display text-[17px] font-semibold leading-snug tracking-tight text-foreground transition-colors group-hover:text-primary">
                            {post.title}
                          </h3>
                          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                            {post.summary}
                          </p>
                          <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-[12.5px] font-semibold text-foreground">
                            Ler artigo
                            <ArrowUpRight className="h-3.5 w-3.5 text-primary transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                          </span>
                        </div>
                      </article>
                    </Reveal>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </section>

      <CTASection />
    </Layout>
  );
};

export default Blog;
