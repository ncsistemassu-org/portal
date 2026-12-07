import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Bot, MessageCircle, Send, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { site } from "@/data/content";

interface ChatLink {
  label: string;
  to?: string;
  href?: string;
}

interface ChatMessage {
  id: string;
  role: "bot" | "user";
  text: string;
  links?: ChatLink[];
  quickReplies?: string[];
}

type BotReply = Omit<ChatMessage, "id" | "role">;

const welcome: BotReply = {
  text: "Olá! 👋 Sou o assistente virtual da NCSISTEMAS. Posso ajudar com serviços, orçamentos ou contacto. O que precisa?",
  quickReplies: ["Ver serviços", "Pedir orçamento", "Falar com humano", "Onde estão?"],
};

const normalize = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

function getReply(raw: string): BotReply {
  const q = normalize(raw);
  const words = q.split(/[^a-z0-9]+/).filter(Boolean);
  const has = (...terms: string[]) => terms.some((term) => q.includes(term));
  const hasWord = (...terms: string[]) => terms.some((term) => words.includes(term));

  if (has("obrigado", "obrigada", "agradecido", "thanks")) {
    return { text: "De nada! Se precisar de mais alguma coisa, estou por aqui. 😊" };
  }

  if (has("humano", "pessoa", "atendente", "agente", "operador")) {
    return {
      text: "Claro. Para falar com uma pessoa da equipa, use o WhatsApp ou o formulário de contacto — respondemos o mais rápido possível.",
      links: [
        { label: "WhatsApp", href: site.whatsapp },
        { label: "Formulário de contacto", to: "/contacto" },
      ],
    };
  }

  if (has("orcamento", "preco", "precos", "custo", "custos", "valor", "quanto", "proposta")) {
    return {
      text: "Cada projecto é único, por isso o orçamento é feito à medida após um diagnóstico rápido. Pode enviar o seu pedido pelo formulário ou falar directamente connosco.",
      links: [
        { label: "Pedir orçamento", to: "/contacto" },
        { label: "WhatsApp", href: site.whatsapp },
      ],
      quickReplies: ["Falar com humano"],
    };
  }

  if (has("contacto", "contato", "telefone", "telemovel", "email", "whatsapp", "reuniao", "marcar")) {
    return {
      text: `Pode falar connosco por email (${site.email}), telefone (${site.phone}) ou WhatsApp. Estamos em ${site.location}.`,
      links: [
        { label: "Formulário de contacto", to: "/contacto" },
        { label: "WhatsApp", href: site.whatsapp },
        { label: site.email, href: `mailto:${site.email}` },
      ],
    };
  }

  if (hasWord("onde", "localiza", "localizacao", "luanda", "endereco", "morada", "sede")) {
    return {
      text: "Estamos sediados em Luanda, Angola. Trabalhamos com organizações em todo o país e na região da África Austral.",
      links: [{ label: "Falar connosco", to: "/contacto" }],
    };
  }

  if (has("horario", "horarios", "aberto", "funcionamento", "expediente")) {
    return {
      text: "Prestamos suporte a incidentes críticos 24/7. Para questões comerciais, envie mensagem pelo formulário e respondemos o mais breve possível.",
      links: [{ label: "Contactar", to: "/contacto" }],
    };
  }

  if (has("seguranca", "pentest", "auditoria", "iso", "gdpr", "lgpd", "risco", "incidente")) {
    return {
      text: "Na Segurança da Informação fazemos auditoria e compliance (ISO 27001, GDPR/LGPD), pentest, gestão de riscos, resposta a incidentes e formação.",
      links: [{ label: "Detalhes de Segurança", to: "/servicos#servico-1" }],
      quickReplies: ["Ver serviços", "Pedir orçamento"],
    };
  }

  if (has("cloud", "nuvem", "infra", "kubernetes", "docker", "aws", "azure", "servidor", "data center")) {
    return {
      text: "Ajudamos na migração para a nuvem (AWS, Azure, Google Cloud), modernização de sistemas legados, automação, data centers, Docker/Kubernetes e recuperação de desastres.",
      links: [{ label: "Infraestrutura & Cloud", to: "/servicos#servico-3" }],
      quickReplies: ["Ver serviços", "Pedir orçamento"],
    };
  }

  if (has("software", "devops", "aplicacao", "website", "microsservico", "api", "programacao")) {
    return {
      text: "Desenvolvemos software à medida com práticas DevOps: microsserviços, serverless, CI/CD, Scrum/Kanban e revisão de código.",
      links: [{ label: "Software & DevOps", to: "/servicos#servico-4" }],
      quickReplies: ["Ver serviços", "Pedir orçamento"],
    };
  }

  if (hasWord("ux", "ui", "design")) {
    return {
      text: "Fazemos pesquisa de utilizadores, prototipagem, testes de usabilidade e design acessível para produtos digitais.",
      links: [{ label: "UX/UI & Design", to: "/servicos#servico-5" }],
    };
  }

  if (has("monitorizacao", "monitoramento", "suporte", "itsm", "itil", "zabbix", "grafana", "24/7")) {
    return {
      text: "Monitorizamos a sua infraestrutura 24/7 com Zabbix, Grafana e Dynatrace, com ServiceDesk, alertas automáticos e práticas ITIL.",
      links: [{ label: "Monitorização & ITSM", to: "/servicos#servico-6" }],
    };
  }

  if (has("cliente", "clientes", "portfolio", "projecto", "projeto")) {
    return {
      text: "Trabalhamos com organizações de vários sectores — da banca à energia, telecomunicações e sector público. Pode ver alguns parceiros e depoimentos.",
      links: [{ label: "Ver clientes", to: "/clientes" }],
    };
  }

  if (has("sobre", "empresa", "quem", "historia", "experiencia")) {
    return {
      text: "A NCSISTEMAS é uma empresa angolana com mais de 10 anos de experiência em segurança, cloud, software e transformação digital.",
      links: [{ label: "Sobre nós", to: "/sobre" }],
    };
  }

  if (has("blog", "artigo", "artigos", "insight", "insights")) {
    return {
      text: "No nosso blog publicamos perspectivas práticas sobre segurança, cloud, engenharia e transformação digital.",
      links: [{ label: "Ler o blog", to: "/blog" }],
    };
  }

  if (has("servico", "servicos", "solucao", "solucoes", "oferecem", "fazem")) {
    return {
      text: "Trabalhamos em seis áreas: Segurança da Informação, Transformação Digital, Infraestrutura & Cloud, Software & DevOps, UX/UI e Monitorização & ITSM. Quer explorar alguma em detalhe?",
      links: [{ label: "Ver todos os serviços", to: "/servicos" }],
      quickReplies: ["Segurança", "Cloud", "Software", "Falar com humano"],
    };
  }

  if (has("ola", "bom dia", "boa tarde", "boa noite", "hello", "hi") || hasWord("oi")) {
    return welcome;
  }

  return {
    text: "Não tenho a certeza sobre isso, mas posso encaminhá-lo. Pode ver os serviços ou falar directamente com a equipa.",
    links: [
      { label: "Ver serviços", to: "/servicos" },
      { label: "Formulário de contacto", to: "/contacto" },
    ],
    quickReplies: ["Falar com humano"],
  };
}

export function ChatAssistant() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: "welcome", role: "bot", ...welcome },
  ]);

  const reduce = useReducedMotion();
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const idRef = useRef(0);
  const timerRef = useRef<number | undefined>(undefined);

  const nextId = () => `msg-${++idRef.current}`;

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    if (!window.matchMedia("(min-width: 640px)").matches) return;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 220);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: reduce ? "auto" : "smooth" });
  }, [messages, typing, reduce]);

  const send = (raw: string) => {
    const text = raw.trim();
    if (!text || typing) return;

    setInput("");
    setMessages((prev) => [...prev, { id: nextId(), role: "user", text }]);
    setTyping(true);

    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(
      () => {
        const reply = getReply(text);
        setMessages((prev) => [...prev, { id: nextId(), role: "bot", ...reply }]);
        setTyping(false);
      },
      650 + Math.min(text.length * 8, 500),
    );
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    send(input);
  };

  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
      <AnimatePresence>
        {open && (
          <motion.div
            key="chat-panel"
            id="chat-assistant"
            role="dialog"
            aria-label="Assistente virtual NCSISTEMAS"
            initial={reduce ? false : { opacity: 0, y: 14, scale: 0.98 }}
            animate={reduce ? undefined : { opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? undefined : { opacity: 0, y: 14, scale: 0.98 }}
            transition={reduce ? { duration: 0 } : { duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="flex h-[560px] max-h-[calc(100svh-7rem)] w-[calc(100vw-2rem)] max-w-[380px] flex-col overflow-hidden rounded-[24px] border border-border bg-background shadow-lift"
          >
            {/* Header */}
            <div className="surface-ink relative flex items-center gap-3 border-b border-white/10 px-4 py-3.5">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-6 -top-8 h-24 w-24 rounded-full bg-brand-500/25 blur-2xl"
              />
              <span className="relative grid h-9 w-9 place-items-center rounded-xl bg-brand-500/15 text-brand-400 ring-1 ring-white/10">
                <Bot className="h-5 w-5" />
              </span>
              <div className="relative min-w-0">
                <p className="truncate text-sm font-semibold text-white">Assistente NCSISTEMAS</p>
                <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-white/60">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-400 opacity-70" />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-brand-400" />
                  </span>
                  Online agora
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="relative ml-auto grid h-8 w-8 place-items-center rounded-full text-white/60 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
                aria-label="Fechar assistente"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Messages */}
            <div
              ref={scrollRef}
              role="log"
              aria-live="polite"
              className="flex-1 space-y-3 overflow-y-auto bg-muted/30 px-4 py-4"
            >
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={cn("flex flex-col", message.role === "user" ? "items-end" : "items-start")}
                >
                  <div
                    className={cn(
                      "max-w-[86%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed",
                      message.role === "user"
                        ? "rounded-tr-md bg-primary text-primary-foreground"
                        : "rounded-tl-md border border-border bg-background text-foreground",
                    )}
                  >
                    {message.text}
                  </div>

                  {message.links && (
                    <div className="mt-2 flex max-w-[86%] flex-col items-start gap-1.5">
                      {message.links.map((link) =>
                        link.to ? (
                          <Link
                            key={link.label}
                            to={link.to}
                            onClick={() => setOpen(false)}
                            className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-primary hover:underline"
                          >
                            {link.label}
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        ) : (
                          <a
                            key={link.label}
                            href={link.href}
                            target={link.href?.startsWith("http") ? "_blank" : undefined}
                            rel={link.href?.startsWith("http") ? "noopener noreferrer" : undefined}
                            className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-primary hover:underline"
                          >
                            {link.label}
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </a>
                        ),
                      )}
                    </div>
                  )}

                  {message.quickReplies && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {message.quickReplies.map((reply) => (
                        <button
                          key={reply}
                          type="button"
                          onClick={() => send(reply)}
                          disabled={typing}
                          className="rounded-full border border-border bg-background px-3 py-1.5 text-[12px] font-medium text-foreground transition-colors hover:border-primary/30 hover:bg-brand-50 disabled:opacity-50"
                        >
                          {reply}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {typing && (
                <div className="flex justify-start">
                  <div className="flex items-center gap-1 rounded-2xl rounded-tl-md border border-border bg-background px-3.5 py-3">
                    {[0, 1, 2].map((dot) => (
                      <span
                        key={dot}
                        className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted-foreground/60"
                        style={{ animationDelay: `${dot * 120}ms` }}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Input */}
            <form onSubmit={onSubmit} className="border-t border-border bg-background p-3">
              <div className="flex items-end gap-2">
                <label htmlFor="chat-input" className="sr-only">
                  Escreva a sua mensagem
                </label>
                <input
                  ref={inputRef}
                  id="chat-input"
                  type="text"
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  placeholder="Escreva a sua mensagem…"
                  autoComplete="off"
                  className="h-11 flex-1 rounded-full border border-border bg-background px-4 text-sm text-foreground placeholder:text-muted-foreground/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || typing}
                  className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground transition-colors hover:bg-primary/90 disabled:pointer-events-none disabled:opacity-40"
                  aria-label="Enviar mensagem"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-2 text-center text-[10.5px] text-muted-foreground">
                Assistente virtual · respostas orientativas
              </p>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Launcher */}
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls="chat-assistant"
        aria-label={open ? "Fechar assistente" : "Abrir assistente de chat"}
        className="group relative inline-flex h-14 w-14 items-center justify-center gap-2.5 rounded-full bg-primary text-primary-foreground shadow-lift transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:w-auto sm:justify-start sm:px-5"
      >
        {open ? <X className="h-5 w-5" /> : <MessageCircle className="h-5 w-5" />}
        <span className="hidden text-sm font-semibold sm:inline">{open ? "Fechar" : "Assistente"}</span>
        {!open && (
          <span className="absolute right-0 top-0 flex h-3 w-3 sm:right-1 sm:top-1">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-300 opacity-75" />
            <span className="relative inline-flex h-3 w-3 rounded-full border-2 border-primary bg-brand-300" />
          </span>
        )}
      </button>
    </div>
  );
}
