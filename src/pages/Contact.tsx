import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, ArrowUpRight, Check, CheckCircle2, Loader2, Mail, MapPin, MessageCircle, Phone, Send } from "lucide-react";
import Layout from "@/components/Layout";
import { MapLuanda, MAP_CREDIT } from "@/components/MapLuanda";
import { PageMeta } from "@/components/PageMeta";
import { PageHero } from "@/components/PageHero";
import { Reveal } from "@/components/Reveal";
import { site } from "@/data/content";
import { CONTACT_LIMITS, validateContact, type ContactErrors, type ContactValues } from "@/lib/contact-validation";
import { submitContact } from "@/lib/edge";
import { trackEvent } from "@/lib/visitor";
import { cn } from "@/lib/utils";
import heroBg from "@/assets/hero-bg.webp";
import aboutTeam from "@/assets/about-team.jpg";
import servicesTeam from "@/assets/services-team.jpg";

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

const EMPTY_FORM: ContactValues = { name: "", email: "", phone: "", message: "", website: "" };

const Contact = () => {
  const [values, setValues] = useState<ContactValues>(EMPTY_FORM);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof ContactValues, boolean>>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [serverError, setServerError] = useState<string | null>(null);
  const [sentName, setSentName] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const startedRef = useRef(false);

  const showError = (field: keyof ContactValues) => Boolean(touched[field] && errors[field]);

  const update =
    (field: keyof ContactValues) => (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const { value } = event.target;
      setValues((prev) => ({ ...prev, [field]: value }));
      setServerError(null);
      if (status === "error") setStatus("idle");

      if (!startedRef.current && field !== "website") {
        startedRef.current = true;
        void trackEvent("form_start", { field });
      }

      setErrors((prev) => {
        if (!prev[field]) return prev;
        const next = { ...prev };
        delete next[field];
        return next;
      });
    };

  const markTouched = (field: keyof ContactValues) => () => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors((prev) => ({ ...prev, [field]: validateContact(values)[field] }));
  };

  const reset = () => {
    setValues(EMPTY_FORM);
    setErrors({});
    setTouched({});
    setServerError(null);
    setSentName("");
    setStatus("idle");
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === "sending") return;

    const nextErrors = validateContact(values);
    setErrors(nextErrors);
    setTouched({ name: true, email: true, phone: true, message: true, website: true });

    const firstInvalid = (["name", "email", "phone", "message"] as const).find((field) => nextErrors[field]);
    if (firstInvalid) {
      formRef.current?.querySelector<HTMLElement>(`#contact-${firstInvalid}`)?.focus();
      return;
    }

    // Honeypot: humans never see this field, so a filled value means a bot.
    if (values.website.trim()) {
      setStatus("sent");
      return;
    }

    setStatus("sending");
    setServerError(null);

    const result = await submitContact({
      name: values.name.trim(),
      email: values.email.trim(),
      phone: values.phone.trim() || undefined,
      message: values.message.trim(),
      website: values.website,
      source: "contacto",
    });

    if (result.ok) {
      setSentName(values.name.trim().split(/\s+/)[0] ?? "");
      setValues(EMPTY_FORM);
      setErrors({});
      setTouched({});
      setStatus("sent");
      void trackEvent("cta_click", { target: "contact_form", source: "form" });
      return;
    }

    setStatus("error");
    setServerError(result.error ?? "Não foi possível enviar a mensagem. Tente novamente.");
    if (result.fields) setErrors(result.fields as ContactErrors);
  };

  const fieldClass = (field: keyof ContactValues) =>
    cn(inputClass, showError(field) && "border-destructive focus-visible:border-destructive focus-visible:ring-destructive/30");

  const remaining = CONTACT_LIMITS.message - values.message.length;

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
        images={[
          {
            src: heroBg,
            alt: "Infraestrutura tecnológica da NCSISTEMAS",
            caption: "Estamos em Luanda",
          },
          {
            src: aboutTeam,
            alt: "Equipa da NCSISTEMAS reunida em Luanda",
            caption: "Fale com a nossa equipa",
          },
          {
            src: servicesTeam,
            alt: "Equipa da NCSISTEMAS a trabalhar num projecto",
            caption: "Prontos para o seu projecto",
          },
        ]}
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
              <div className="card-soft p-6 sm:p-8">
                {status === "sent" ? (
                  <div className="flex flex-col items-start gap-5 py-3">
                    <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-700 ring-1 ring-brand-200/70">
                      <CheckCircle2 className="h-6 w-6" />
                    </span>
                    <div>
                      <h2 className="font-display text-xl font-semibold tracking-tight text-foreground">
                        Mensagem enviada
                      </h2>
                      <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
                        {sentName ? `Obrigado, ${sentName}.` : "Obrigado."} Recebemos o seu pedido e respondemos
                        normalmente no prazo de um dia útil.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2.5">
                      <button type="button" onClick={reset} className="btn btn-primary btn-md">
                        Enviar outra mensagem
                      </button>
                      <a href={`mailto:${site.email}`} className="btn btn-ghost btn-md">
                        Falar por email
                      </a>
                    </div>
                  </div>
                ) : (
                  <form ref={formRef} onSubmit={handleSubmit} noValidate>
                    <h2 className="font-display text-xl font-semibold tracking-tight text-foreground">
                      Envie-nos uma mensagem
                    </h2>
                    <p className="mt-1.5 text-sm text-muted-foreground">
                      Preencha os campos abaixo e respondemos com a maior brevidade possível.
                    </p>

                    <div className="mt-7 grid gap-5">
                      <div className="grid gap-5 sm:grid-cols-2">
                        <div>
                          <label htmlFor="contact-name" className="mb-1.5 block text-[13px] font-medium text-foreground">
                            Nome <span className="text-primary">*</span>
                          </label>
                          <input
                            id="contact-name"
                            name="name"
                            type="text"
                            maxLength={CONTACT_LIMITS.name + 20}
                            autoComplete="name"
                            value={values.name}
                            onChange={update("name")}
                            onBlur={markTouched("name")}
                            aria-invalid={showError("name") || undefined}
                            aria-describedby={showError("name") ? "contact-name-error" : undefined}
                            className={fieldClass("name")}
                            placeholder="O seu nome"
                          />
                          {showError("name") && (
                            <p
                              id="contact-name-error"
                              role="alert"
                              className="mt-1.5 flex items-center gap-1.5 text-[12px] text-destructive"
                            >
                              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                              {errors.name}
                            </p>
                          )}
                        </div>
                        <div>
                          <label htmlFor="contact-email" className="mb-1.5 block text-[13px] font-medium text-foreground">
                            Email <span className="text-primary">*</span>
                          </label>
                          <input
                            id="contact-email"
                            name="email"
                            type="email"
                            inputMode="email"
                            autoComplete="email"
                            autoCapitalize="none"
                            spellCheck={false}
                            maxLength={CONTACT_LIMITS.email + 20}
                            value={values.email}
                            onChange={update("email")}
                            onBlur={markTouched("email")}
                            aria-invalid={showError("email") || undefined}
                            aria-describedby={showError("email") ? "contact-email-error" : undefined}
                            className={fieldClass("email")}
                            placeholder="nome@empresa.ao"
                          />
                          {showError("email") && (
                            <p
                              id="contact-email-error"
                              role="alert"
                              className="mt-1.5 flex items-center gap-1.5 text-[12px] text-destructive"
                            >
                              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                              {errors.email}
                            </p>
                          )}
                        </div>
                      </div>

                      <div>
                        <label htmlFor="contact-phone" className="mb-1.5 block text-[13px] font-medium text-foreground">
                          Telefone <span className="font-normal text-muted-foreground">(opcional)</span>
                        </label>
                        <input
                          id="contact-phone"
                          name="phone"
                          type="tel"
                          inputMode="tel"
                          maxLength={CONTACT_LIMITS.phone}
                          autoComplete="tel"
                          value={values.phone}
                          onChange={update("phone")}
                          onBlur={markTouched("phone")}
                          aria-invalid={showError("phone") || undefined}
                          aria-describedby={showError("phone") ? "contact-phone-error" : undefined}
                          className={fieldClass("phone")}
                          placeholder="+244 ..."
                        />
                        {showError("phone") && (
                          <p
                            id="contact-phone-error"
                            role="alert"
                            className="mt-1.5 flex items-center gap-1.5 text-[12px] text-destructive"
                          >
                            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                            {errors.phone}
                          </p>
                        )}
                      </div>

                      <div>
                        <div className="mb-1.5 flex items-baseline justify-between gap-3">
                          <label htmlFor="contact-message" className="block text-[13px] font-medium text-foreground">
                            Mensagem <span className="text-primary">*</span>
                          </label>
                          <span
                            aria-hidden="true"
                            className={cn(
                              "text-[11px] tabular-nums text-muted-foreground",
                              remaining < 100 && "text-destructive",
                            )}
                          >
                            {values.message.length}/{CONTACT_LIMITS.message}
                          </span>
                        </div>
                        <textarea
                          id="contact-message"
                          name="message"
                          maxLength={CONTACT_LIMITS.message}
                          rows={5}
                          value={values.message}
                          onChange={update("message")}
                          onBlur={markTouched("message")}
                          aria-invalid={showError("message") || undefined}
                          aria-describedby={showError("message") ? "contact-message-error" : undefined}
                          className={cn(fieldClass("message"), "h-auto resize-none py-3")}
                          placeholder="Como podemos ajudar?"
                        />
                        {showError("message") && (
                          <p
                            id="contact-message-error"
                            role="alert"
                            className="mt-1.5 flex items-center gap-1.5 text-[12px] text-destructive"
                          >
                            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                            {errors.message}
                          </p>
                        )}
                      </div>

                      {/* Honeypot — hidden from people, irresistible to bots */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -left-[9999px] top-auto h-px w-px overflow-hidden"
                      >
                        <label htmlFor="contact-website">Website</label>
                        <input
                          id="contact-website"
                          name="website"
                          type="text"
                          tabIndex={-1}
                          autoComplete="off"
                          value={values.website}
                          onChange={update("website")}
                        />
                      </div>

                      {serverError && (
                        <div
                          role="alert"
                          className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 p-3.5 text-[12.5px] leading-relaxed text-destructive"
                        >
                          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                          <div>
                            <p>{serverError}</p>
                            <p className="mt-1 text-foreground/70">
                              Pode também escrever para{" "}
                              <a href={`mailto:${site.email}`} className="font-medium underline underline-offset-2">
                                {site.email}
                              </a>{" "}
                              ou{" "}
                              <a
                                href={site.whatsapp}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-medium underline underline-offset-2"
                              >
                                WhatsApp
                              </a>
                              .
                            </p>
                          </div>
                        </div>
                      )}

                      <div className="flex flex-col gap-4 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
                        <p className="max-w-xs text-xs leading-relaxed text-muted-foreground">
                          Ao enviar, concorda com a nossa{" "}
                          <Link
                            to="/privacidade"
                            className="font-medium text-foreground underline-offset-4 hover:underline"
                          >
                            Política de Privacidade
                          </Link>
                          .
                        </p>
                        <button
                          type="submit"
                          disabled={status === "sending"}
                          className="btn btn-primary btn-md shrink-0 disabled:opacity-70"
                        >
                          {status === "sending" ? (
                            <>
                              <Loader2 className="animate-spin" />
                              A enviar…
                            </>
                          ) : (
                            <>
                              <Send />
                              Enviar mensagem
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </form>
                )}
              </div>

              <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
                <Check className="h-3.5 w-3.5 text-primary" />
                Os seus dados são tratados de forma confidencial.
              </div>
            </Reveal>
          </div>

        </div>
      </section>

      {/* Location — clean framed map */}
      <section className="relative pb-20 md:pb-24" aria-label="Localização da NCSISTEMAS">
        <div className="container-page">
          <div className="relative h-[50vh] min-h-[340px] overflow-hidden rounded-2xl border border-border md:h-[540px]">
            <MapLuanda className="absolute inset-0" />
          </div>
          <p className="mt-3 text-center text-xs text-muted-foreground">
            Arraste para explorar — o mapa continua em todas as direcções.
          </p>
          <p
            className="mt-1 text-center text-[10px] text-muted-foreground/70 [&_a]:underline [&_a]:underline-offset-2"
            dangerouslySetInnerHTML={{ __html: MAP_CREDIT }}
          />
        </div>
      </section>
    </Layout>
  );
};

export default Contact;
