import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Check, Mail, MapPin, MessageCircle, Phone, Send } from "lucide-react";
import Layout from "@/components/Layout";
import { PageMeta } from "@/components/PageMeta";
import { PageHero } from "@/components/PageHero";
import { Reveal } from "@/components/Reveal";
import { useToast } from "@/hooks/use-toast";
import { site } from "@/data/content";

const channels = [
  { icon: Mail, label: "Email", value: site.email, href: `mailto:${site.email}` },
  { icon: Phone, label: "Telefone", value: site.phone, href: site.phoneHref },
  { icon: MapPin, label: "Localização", value: site.location, href: undefined },
];

const steps = [
  "Entramos em contacto para compreender o seu contexto.",
  "Marcamos uma conversa com o especialista adequado.",
  "Apresentamos uma proposta clara, com âmbito e próximos passos.",
];

const inputClass =
  "h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground shadow-xs transition-colors placeholder:text-muted-foreground/60 focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

const Contact = () => {
  const { toast } = useToast();
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    toast({ title: "Mensagem enviada!", description: "Entraremos em contacto em breve." });
    setForm({ name: "", email: "", phone: "", message: "" });
  };

  return (
    <Layout>
      <PageMeta
        title="Contacto"
        description="Fale com a NCSISTEMAS. Estamos prontos para ajudar a transformar o seu negócio com tecnologia segura e bem executada."
      />

      <PageHero
        eyebrow="Contacto"
        title={
          <>
            Vamos falar sobre o seu próximo <span className="text-gradient">projecto.</span>
          </>
        }
        description="Conte-nos o que precisa. Respondemos com uma abordagem clara, sem compromisso e orientada a resultados."
      />

      <section className="section">
        <div className="container-page">
          <div className="grid gap-10 lg:grid-cols-5 lg:gap-14">
            {/* Info */}
            <Reveal className="lg:col-span-2">
              <span className="eyebrow">
                <span className="eyebrow-dot" />
                Canais directos
              </span>
              <h2 className="display-2 mt-5">Fale com a nossa equipa.</h2>
              <p className="lead mt-4">
                Escolha o canal que lhe for mais conveniente. Estamos disponíveis para esclarecer dúvidas e avaliar o
                seu desafio.
              </p>

              <div className="mt-8 space-y-2.5">
                {channels.map((channel) => {
                  const content = (
                    <>
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700">
                        <channel.icon className="h-4 w-4" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                          {channel.label}
                        </span>
                        <span className="mt-0.5 block truncate text-sm font-medium text-foreground">
                          {channel.value}
                        </span>
                      </span>
                      {channel.href && (
                        <ArrowUpRight className="ml-auto h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                      )}
                    </>
                  );

                  return channel.href ? (
                    <a
                      key={channel.label}
                      href={channel.href}
                      className="group flex items-center gap-3.5 rounded-2xl border border-border bg-background p-3.5 transition-colors hover:border-foreground/15 hover:bg-muted/50"
                    >
                      {content}
                    </a>
                  ) : (
                    <div
                      key={channel.label}
                      className="flex items-center gap-3.5 rounded-2xl border border-border bg-background p-3.5"
                    >
                      {content}
                    </div>
                  );
                })}
              </div>

              <a
                href={site.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline btn-md mt-3 w-full"
              >
                <MessageCircle />
                Falar no WhatsApp
              </a>

              <div className="mt-8 rounded-2xl border border-border bg-muted/40 p-5">
                <p className="font-display text-sm font-semibold text-foreground">O que acontece a seguir</p>
                <ol className="mt-4 space-y-3">
                  {steps.map((step, index) => (
                    <li key={step} className="flex gap-3 text-[13px] leading-relaxed text-muted-foreground">
                      <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-background text-[10px] font-semibold text-brand-700 ring-1 ring-border">
                        {index + 1}
                      </span>
                      {step}
                    </li>
                  ))}
                </ol>
              </div>
            </Reveal>

            {/* Form */}
            <Reveal delay={0.1} className="lg:col-span-3">
              <form onSubmit={handleSubmit} className="card-soft p-6 sm:p-8">
                <h2 className="font-display text-xl font-semibold tracking-tight text-foreground">
                  Envie-nos uma mensagem
                </h2>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  Preencha os campos abaixo e respondemos com a maior brevidade possível.
                </p>

                <div className="mt-7 grid gap-5">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="name" className="mb-1.5 block text-[13px] font-medium text-foreground">
                        Nome <span className="text-primary">*</span>
                      </label>
                      <input
                        id="name"
                        name="name"
                        type="text"
                        required
                        maxLength={100}
                        autoComplete="name"
                        value={form.name}
                        onChange={(event) => setForm({ ...form, name: event.target.value })}
                        className={inputClass}
                        placeholder="O seu nome"
                      />
                    </div>
                    <div>
                      <label htmlFor="email" className="mb-1.5 block text-[13px] font-medium text-foreground">
                        Email <span className="text-primary">*</span>
                      </label>
                      <input
                        id="email"
                        name="email"
                        type="email"
                        required
                        maxLength={255}
                        autoComplete="email"
                        value={form.email}
                        onChange={(event) => setForm({ ...form, email: event.target.value })}
                        className={inputClass}
                        placeholder="nome@empresa.ao"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="phone" className="mb-1.5 block text-[13px] font-medium text-foreground">
                      Telefone <span className="font-normal text-muted-foreground">(opcional)</span>
                    </label>
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      maxLength={20}
                      autoComplete="tel"
                      value={form.phone}
                      onChange={(event) => setForm({ ...form, phone: event.target.value })}
                      className={inputClass}
                      placeholder="+244 ..."
                    />
                  </div>

                  <div>
                    <label htmlFor="message" className="mb-1.5 block text-[13px] font-medium text-foreground">
                      Mensagem <span className="text-primary">*</span>
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      required
                      maxLength={1000}
                      rows={5}
                      value={form.message}
                      onChange={(event) => setForm({ ...form, message: event.target.value })}
                      className={`${inputClass} h-auto resize-none py-3`}
                      placeholder="Como podemos ajudar?"
                    />
                  </div>

                  <div className="flex flex-col gap-4 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
                    <p className="max-w-xs text-xs leading-relaxed text-muted-foreground">
                      Ao enviar, concorda com a nossa{" "}
                      <Link to="/privacidade" className="font-medium text-foreground underline-offset-4 hover:underline">
                        Política de Privacidade
                      </Link>
                      .
                    </p>
                    <button type="submit" className="btn btn-primary btn-md shrink-0">
                      <Send />
                      Enviar mensagem
                    </button>
                  </div>
                </div>
              </form>

              <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
                <Check className="h-3.5 w-3.5 text-primary" />
                Os seus dados são tratados de forma confidencial.
              </div>
            </Reveal>
          </div>

          {/* Map */}
          <Reveal delay={0.1} className="mt-16">
            <div className="overflow-hidden rounded-[26px] border border-border bg-muted">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d126093.76601892284!2d13.1613!3d-8.8383!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x1a51f15cdc4f02e7%3A0x7e5f26b7f2f5d2a0!2sLuanda%2C%20Angola!5e0!3m2!1spt-BR!2sao!4v1"
                width="100%"
                height="100%"
                className="h-80 w-full"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Localização da NCSISTEMAS — Luanda, Angola"
              />
            </div>
          </Reveal>
        </div>
      </section>
    </Layout>
  );
};

export default Contact;
