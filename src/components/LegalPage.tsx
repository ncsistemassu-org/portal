import Layout from "@/components/Layout";
import { PageMeta } from "@/components/PageMeta";
import { PageHero } from "@/components/PageHero";
import { Reveal } from "@/components/Reveal";
import { site } from "@/data/content";

export interface LegalSection {
  title: string;
  body: string[];
}

interface LegalPageProps {
  title: string;
  description: string;
  updated: string;
  sections: LegalSection[];
}

export function LegalPage({ title, description, updated, sections }: LegalPageProps) {
  return (
    <Layout>
      <PageMeta title={title} description={description} />
      <PageHero eyebrow="Informação legal" title={title} description={description}>
        <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
          Última actualização: {updated}
        </p>
      </PageHero>

      <section className="section">
        <div className="container-page">
          <div className="max-w-3xl">
            <div className="divide-y divide-border border-t border-border">
              {sections.map((section, index) => (
                <Reveal key={section.title} delay={index * 0.04} y={12}>
                  <div className="py-8">
                    <h2 className="font-display text-xl font-semibold tracking-tight text-foreground">
                      {section.title}
                    </h2>
                    <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-muted-foreground">
                      {section.body.map((paragraph) => (
                        <p key={paragraph}>{paragraph}</p>
                      ))}
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>

            <div className="mt-10 rounded-2xl border border-border bg-muted/40 p-6">
              <p className="text-sm font-semibold text-foreground">Dúvidas sobre este documento?</p>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                Contacte-nos através de{" "}
                <a href={`mailto:${site.email}`} className="font-medium text-foreground underline-offset-4 hover:underline">
                  {site.email}
                </a>{" "}
                ou pelo telefone {site.phone}.
              </p>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
