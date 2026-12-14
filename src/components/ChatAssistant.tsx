import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Bot, MessageCircle, RotateCcw, Send, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { site } from "@/data/content";
import { isBackendConfigured, streamChatReply } from "@/lib/edge";
import { hasConsent } from "@/lib/consent";
import { collectContext, requestGeolocation, trackEvent } from "@/lib/visitor";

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

/** Shared motion language: one spring for surfaces, a snappier one for icons. */
const PANEL_SPRING = { type: "spring", stiffness: 340, damping: 30, mass: 0.85 } as const;
const BUBBLE_SPRING = { type: "spring", stiffness: 480, damping: 34, mass: 0.7 } as const;
const ICON_SPRING = { type: "spring", stiffness: 520, damping: 28 } as const;

const AI_FOLLOW_UPS: ChatLink[] = [
  { label: "Pedir orçamento", to: "/contacto" },
  { label: "WhatsApp", href: site.whatsapp },
];

/**
 * Quick actions for an AI answer: contextual pillar links first, then the two
 * conversion links. Keeps at most three so the options stay scannable.
 */
const ACTION_RULES: { pattern: RegExp; link: ChatLink }[] = [
  {
    pattern: /(seguran[çc]a|\bsoc\b|pentest|iso\s?27001|gdpr|lgpd|auditoria|riscos?|incidentes?|ciber)/i,
    link: { label: "SOC & segurança", to: "/servicos#soc" },
  },
  {
    pattern: /(\bnoc\b|redes?|monitoriza|24\/7|itil|itsm|zabbix|grafana|dynatrace|alertas?)/i,
    link: { label: "NOC & redes", to: "/servicos#noc" },
  },
  {
    pattern: /(software|aplica[çc][õo]es?|\bapis?\b|devops|ci\/cd|rpa|machine learning|intelig[êe]ncia artificial|\bux\b|interfaces?)/i,
    link: { label: "Software", to: "/servicos#software" },
  },
  {
    pattern: /(infraestrutura|cloud|nuvem|data ?cent(?:er|re)s?|kubernetes|docker|backup|servidores?|aws|azure)/i,
    link: { label: "Infraestrutura de TI", to: "/servicos#infraestrutura" },
  },
  {
    pattern: /(clientes?|parcerias?|depoimentos?|casos? de sucesso)/i,
    link: { label: "Clientes", to: "/clientes" },
  },
  {
    pattern: /(quem somos|sobre a ncsistemas|hist[óo]ria|equipa|funda[çc][ãa]o|desde quando)/i,
    link: { label: "Sobre nós", to: "/sobre" },
  },
];

function suggestActions(text: string): ChatLink[] {
  const contextual = ACTION_RULES.filter((rule) => rule.pattern.test(text))
    .map((rule) => rule.link)
    .slice(0, 2);
  return [...contextual, ...AI_FOLLOW_UPS].slice(0, 3);
}

const welcome: BotReply = {
  text: "Olá! 👋 Sou o assistente virtual da NCSISTEMAS. Posso ajudar com serviços, orçamentos ou contacto. O que precisa?",
  quickReplies: ["Ver serviços", "Pedir orçamento", "Falar com humano", "Onde estão?"],
};

const normalize = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

const CHAT_STORAGE_KEY = "ncs_chat_v1";
const MAX_STORED_MESSAGES = 40;

const NAME_STOPWORDS = new Set([
  "o", "a", "um", "uma", "de", "da", "do", "aqui", "novo", "nova",
  "responsavel", "diretor", "diretora", "gerente", "gestor", "gestora", "dono", "dona",
  "ceo", "cto", "cio", "coo", "fundador", "fundadora", "administrador", "administradora",
  "cliente", "interessado", "interessada", "representante", "engenheiro", "engenheira",
  "empresa", "companhia", "equipa", "equipe", "tecnico", "tecnica",
]);

/** "Meu nome é Nalson", "chamo-me Ana", "sou o João" → "Nalson" | "Ana" | "João". */
function extractVisitorName(text: string): string | null {
  const explicit = text.match(
    /(?:meu nome (?:é|e)|o meu nome (?:é|e)|chamo-me|me chamo|pode chamar-me|podes chamar-me|pode me chamar|podes chamar)\s+([A-Za-zÀ-ÿ][A-Za-zÀ-ÿ'’-]{1,29})/i,
  );
  // Bare "sou" only counts with a capitalised name ("sou o João"), so
  // "sou programador" or "sou de Luanda" are not mistaken for introductions.
  const informal = text.match(/(?:^|[.,!?]\s*)(?:sou (?:o |a )?)([A-ZÀ-Ý][a-zà-ÿ'’-]{1,29})\b/);
  const match = explicit ?? informal;
  if (!match) return null;
  const raw = match[1].trim();
  if (NAME_STOPWORDS.has(normalize(raw))) return null;
  const lower = raw.toLocaleLowerCase("pt");
  return raw === raw.toUpperCase() || raw === lower ? lower.charAt(0).toUpperCase() + lower.slice(1) : raw;
}

/** Restores the conversation for this tab (survives reloads and navigation). */
function loadStoredChat(): { messages: ChatMessage[]; open: boolean; name?: string } | null {
  try {
    const raw = window.sessionStorage.getItem(CHAT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { messages?: ChatMessage[]; open?: boolean; name?: string };
    if (!Array.isArray(parsed.messages) || parsed.messages.length === 0) return null;
    return {
      messages: parsed.messages.slice(-MAX_STORED_MESSAGES),
      open: Boolean(parsed.open),
      name: typeof parsed.name === "string" && parsed.name.trim() ? parsed.name.trim() : undefined,
    };
  } catch {
    return null;
  }
}

const INTERNAL_PATH =
  /^\/(?:servicos(?:#(?:software|noc|soc|infraestrutura))?|sobre|clientes|blog|contacto|privacidade|termos)$/;

/** Minimal safe formatting: **bold**, *italic*, `code`, bullets, URLs and site paths. */
function RichText({ text }: { text: string }) {
  const normalized = text.replace(/^\s*[-*]\s+/gm, "• ");
  const parts = normalized.split(
    /(\*\*[^*]+\*\*|`[^`]+`|\*[^*\n]+\*|https?:\/\/[^\s)]+|\/(?:servicos(?:#(?:software|noc|soc|infraestrutura))?|sobre|clientes|blog|contacto|privacidade|termos))/g,
  );

  return (
    <>
      {parts.map((part, index) => {
        if (part.startsWith("**") && part.endsWith("**")) {
          return <strong key={index}>{part.slice(2, -2)}</strong>;
        }
        if (part.startsWith("`") && part.endsWith("`")) {
          const inner = part.slice(1, -1);
          if (INTERNAL_PATH.test(inner)) {
            return (
              <Link key={index} to={inner} className="underline underline-offset-2">
                {inner}
              </Link>
            );
          }
          return (
            <code key={index} className="rounded bg-white/10 px-1 py-0.5 text-[12px]">
              {inner}
            </code>
          );
        }
        if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
          return <em key={index}>{part.slice(1, -1)}</em>;
        }
        if (INTERNAL_PATH.test(part)) {
          return (
            <Link key={index} to={part} className="underline underline-offset-2">
              {part}
            </Link>
          );
        }
        if (/^https?:\/\//.test(part)) {
          return (
            <a
              key={index}
              href={part}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2"
            >
              {part}
            </a>
          );
        }
        return <span key={index}>{part}</span>;
      })}
    </>
  );
}

function getReply(raw: string, visitorName?: string): BotReply {
  const q = normalize(raw);
  const words = q.split(/[^a-z0-9]+/).filter(Boolean);
  const has = (...terms: string[]) => terms.some((term) => q.includes(term));
  const hasWord = (...terms: string[]) => terms.some((term) => words.includes(term));
  const name = visitorName?.trim();

  if (extractVisitorName(raw)) {
    const introduced = extractVisitorName(raw) as string;
    return {
      text: `Prazer, ${introduced}! 👋 Fico feliz por falar consigo. Em que posso ajudar hoje — desenvolvimento de software, NOC, SOC, infraestrutura de TI ou algo mais específico?`,
      quickReplies: ["Ver serviços", "Pedir orçamento", "Falar com humano"],
    };
  }

  if (
    has("quem es", "quem e voce", "es um robo", "e um robo", "es humano", "e humano", "inteligencia artificial", "chatbot") ||
    hasWord("bot", "robo")
  ) {
    return {
      text: `Sou o assistente virtual da NCSISTEMAS — uma IA que responde com base no site e nos nossos serviços${name ? `, ${name}` : ""}. Se preferir falar com uma pessoa da equipa, encaminho-o num instante.`,
      links: [
        { label: "WhatsApp", href: site.whatsapp },
        { label: "Formulário de contacto", to: "/contacto" },
      ],
      quickReplies: ["Falar com humano", "Ver serviços"],
    };
  }

  if (has("obrigado", "obrigada", "agradecido", "thanks")) {
    return { text: `De nada${name ? `, ${name}` : ""}! Se precisar de mais alguma coisa, estou por aqui. 😊` };
  }

  if (has("humano", "pessoa", "atendente", "agente", "operador")) {
    return {
      text: `Claro${name ? `, ${name}` : ""}. Para falar com uma pessoa da equipa, use o WhatsApp ou o formulário de contacto — respondemos o mais rápido possível.`,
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
      text: "No nosso SOC — Centro de Operações de Segurança — fazemos auditoria e compliance (ISO 27001, GDPR/LGPD), pentest, gestão de riscos, resposta a incidentes e formação.",
      links: [{ label: "SOC & segurança", to: "/servicos#soc" }],
      quickReplies: ["Ver serviços", "Pedir orçamento"],
    };
  }

  if (has("cloud", "nuvem", "infra", "kubernetes", "docker", "aws", "azure", "servidor", "data center")) {
    return {
      text: "Na Infraestrutura de TI tratamos da migração para a nuvem (AWS, Azure, Google Cloud), data centers, Docker/Kubernetes, modernização de sistemas legados, backup e recuperação de desastres.",
      links: [{ label: "Infraestrutura de TI", to: "/servicos#infraestrutura" }],
      quickReplies: ["Ver serviços", "Pedir orçamento"],
    };
  }

  if (has("software", "devops", "aplicacao", "website", "microsservico", "api", "programacao")) {
    return {
      text: "Desenvolvemos software à medida com práticas DevOps: microsserviços, serverless, CI/CD, Scrum/Kanban e revisão de código.",
      links: [{ label: "Desenvolvimento de Software", to: "/servicos#software" }],
      quickReplies: ["Ver serviços", "Pedir orçamento"],
    };
  }

  if (hasWord("ux", "ui", "design")) {
    return {
      text: "Fazemos pesquisa de utilizadores, prototipagem, testes de usabilidade e design acessível para produtos digitais.",
      links: [{ label: "Software & design", to: "/servicos#software" }],
    };
  }

  if (has("monitorizacao", "monitoramento", "suporte", "itsm", "itil", "zabbix", "grafana", "24/7")) {
    return {
      text: "No NOC — Centro de Operações de Rede — monitorizamos a sua infraestrutura 24/7 com Zabbix, Grafana e Dynatrace, com ServiceDesk, alertas automáticos e práticas ITIL.",
      links: [{ label: "NOC & monitorização", to: "/servicos#noc" }],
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
      text: "A NCSISTEMAS é uma empresa angolana com mais de 10 anos de experiência, organizada em quatro pilares: software, NOC, SOC e infraestrutura de TI.",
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
      text: "Trabalhamos em quatro pilares: Desenvolvimento de Software, NOC (operações de rede), SOC (operações de segurança) e Infraestrutura de TI. Quer explorar algum em detalhe?",
      links: [{ label: "Ver os quatro pilares", to: "/servicos" }],
      quickReplies: ["SOC", "NOC", "Software", "Falar com humano"],
    };
  }

  if (has("ola", "bom dia", "boa tarde", "boa noite", "hello", "hi") || hasWord("oi")) {
    return {
      text: `Olá${name ? `, ${name}` : ""}! 👋 ${name ? "Que bom falar consigo novamente. " : "Bem-vindo(a) à NCSISTEMAS. "}Posso ajudar com serviços, orçamentos ou contacto — o que precisa?`,
      quickReplies: ["Ver serviços", "Pedir orçamento", "Falar com humano", "Onde estão?"],
    };
  }

  return {
    text: `${name ? `${name}, b` : "B"}oa pergunta! Para não lhe dar uma resposta imprecisa, o melhor é a nossa equipa confirmar consigo. Entretanto, posso ajudar com os nossos serviços, orçamentos ou contacto.`,
    links: [
      { label: "Ver serviços", to: "/servicos" },
      { label: "Formulário de contacto", to: "/contacto" },
    ],
    quickReplies: ["Ver serviços", "Falar com humano"],
  };
}

export function ChatAssistant() {
  const restored = useRef<{ messages: ChatMessage[]; open: boolean; name?: string } | null>(null);
  if (restored.current === null) restored.current = loadStoredChat();

  const [open, setOpen] = useState(() => restored.current?.open ?? false);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [slow, setSlow] = useState(false);
  const [visitorName, setVisitorName] = useState(() => restored.current?.name ?? "");
  const [messages, setMessages] = useState<ChatMessage[]>(
    () => restored.current?.messages ?? [{ id: "welcome", role: "bot", ...welcome }],
  );

  const reduce = useReducedMotion();
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const idRef = useRef(0);
  const timerRef = useRef<number | undefined>(undefined);
  const wasOpenRef = useRef(false);
  const frameRef = useRef<number>(0);
  const abortRef = useRef<AbortController | null>(null);

  const nextId = () => `msg-${++idRef.current}`;

  // Continue numbering after restored messages so keys never collide.
  useEffect(() => {
    for (const message of messages) {
      const match = /^msg-(\d+)$/.exec(message.id);
      if (match) idRef.current = Math.max(idRef.current, Number(match[1]));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Persist the conversation (debounced so streaming does not write per frame).
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        window.sessionStorage.setItem(
          CHAT_STORAGE_KEY,
          JSON.stringify({ messages: messages.slice(-MAX_STORED_MESSAGES), open, name: visitorName }),
        );
      } catch {
        /* storage may be blocked */
      }
    }, 250);
    return () => window.clearTimeout(timer);
  }, [messages, open, visitorName]);

  // After a few seconds without tokens, explain the wait instead of silent dots.
  useEffect(() => {
    if (!typing) {
      setSlow(false);
      return;
    }
    const timer = window.setTimeout(() => setSlow(true), 2200);
    return () => window.clearTimeout(timer);
  }, [typing]);

  const resetChat = () => {
    abortRef.current?.abort();
    if (timerRef.current) window.clearTimeout(timerRef.current);
    if (frameRef.current) window.cancelAnimationFrame(frameRef.current);
    setMessages([{ id: `msg-${++idRef.current}`, role: "bot", ...welcome }]);
    setTyping(false);
    setInput("");
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      if (frameRef.current) window.cancelAnimationFrame(frameRef.current);
      abortRef.current?.abort();
    };
  }, []);

  // Return focus to the launcher when the panel closes (keyboard users).
  useEffect(() => {
    if (open) {
      wasOpenRef.current = true;
    } else if (wasOpenRef.current) {
      launcherRef.current?.focus({ preventScroll: true });
    }
  }, [open]);

  // Keep the page still behind the panel while it covers the screen on phones.
  useEffect(() => {
    if (!open) return;
    if (window.matchMedia("(min-width: 640px)").matches) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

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

  // Opening the widget is a consent-gated event; precise location is only
  // requested when the visitor explicitly enabled it in the cookie banner.
  useEffect(() => {
    if (!open) return;
    void trackEvent("chat_open", { path: window.location.pathname });
    if (hasConsent("geolocation")) {
      void requestGeolocation().then((point) => {
        if (point) void trackEvent("geo_granted", { ...point });
      });
    }
  }, [open]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: reduce ? "auto" : "smooth" });
  }, [messages, typing, reduce]);

  const send = async (raw: string, source: "typed" | "quick" = "typed") => {
    const text = raw.trim();
    if (!text || typing) return;

    // Remember a name the visitor chooses to share (persisted with the chat).
    const detectedName = extractVisitorName(text);
    const name = detectedName ?? visitorName;
    if (detectedName && detectedName !== visitorName) setVisitorName(detectedName);

    const userMessage: ChatMessage = { id: nextId(), role: "user", text };
    const history = [...messages, userMessage]
      .filter((message) => message.text.trim().length > 0)
      .slice(-10)
      .map((message) => ({
        role: message.role === "bot" ? ("assistant" as const) : ("user" as const),
        content: message.text,
      }));

    setInput("");
    setMessages((prev) => [...prev, userMessage]);
    setTyping(true);
    void trackEvent("chat_message", { chars: text.length, source });

    if (isBackendConfigured) {
      const botId = nextId();
      let streamed = "";

      const flush = () => {
        frameRef.current = 0;
        const snapshot = streamed;
        setMessages((prev) => prev.map((message) => (message.id === botId ? { ...message, text: snapshot } : message)));
      };

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      const result = await streamChatReply(history, {
        signal: controller.signal,
        context: collectContext(name ? { visitor: { name } } : {}),
        onDelta: (delta) => {
          if (!streamed) {
            // First token: replace the typing bubble with the real answer.
            setTyping(false);
            setMessages((prev) => [...prev, { id: botId, role: "bot", text: delta }]);
          }
          streamed += delta;
          // Coalesce tokens into one paint per frame instead of one per chunk.
          if (!frameRef.current) frameRef.current = window.requestAnimationFrame(flush);
        },
      });

      if (result.ok) {
        if (!streamed) {
          setTyping(false);
          setMessages((prev) => [...prev, { id: botId, role: "bot", ...getReply(text, name) }]);
        } else {
          if (frameRef.current) {
            window.cancelAnimationFrame(frameRef.current);
            frameRef.current = 0;
          }
          setMessages((prev) =>
            prev.map((message) =>
              message.id === botId
                ? { ...message, text: streamed, links: suggestActions(`${text}\n${streamed}`) }
                : message,
            ),
          );
        }
        return;
      }

      // A partial answer was already rendered — keep it instead of duplicating.
      if (streamed) {
        if (frameRef.current) {
          window.cancelAnimationFrame(frameRef.current);
          frameRef.current = 0;
        }
        setTyping(false);
        return;
      }
    }

    // Scripted fallback: the widget stays useful without the backend.
    setTyping(true);
    await new Promise<void>((resolve) => {
      timerRef.current = window.setTimeout(resolve, 650 + Math.min(text.length * 8, 500));
    });
    setMessages((prev) => [...prev, { id: nextId(), role: "bot", ...getReply(text, name) }]);
    setTyping(false);
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    send(input);
  };

  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
      {/* Mobile backdrop — the panel reads as a sheet floating over the page */}
      <AnimatePresence>
        {open && (
          <motion.button
            key="chat-backdrop"
            type="button"
            tabIndex={-1}
            aria-label="Fechar assistente"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.2 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-30 cursor-default bg-ink/55 backdrop-blur-[2px] sm:hidden"
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <motion.div
            key="chat-panel"
            id="chat-assistant"
            role="dialog"
            aria-label="Assistente virtual NCSISTEMAS"
            initial={reduce ? false : { opacity: 0, y: 26, scale: 0.9 }}
            animate={reduce ? undefined : { opacity: 1, y: 0, scale: 1 }}
            exit={
              reduce
                ? undefined
                : { opacity: 0, y: 16, scale: 0.96, transition: { duration: 0.16, ease: [0.4, 0, 1, 1] } }
            }
            transition={reduce ? { duration: 0 } : PANEL_SPRING}
            style={{ transformOrigin: "100% 100%" }}
            className="relative z-40 flex h-[560px] max-h-[calc(100svh-7rem)] w-[calc(100vw-2rem)] max-w-[380px] flex-col overflow-hidden rounded-[26px] border border-border bg-background shadow-lift will-change-transform"
          >
            {/* Header */}
            <motion.div
              initial={reduce ? false : { opacity: 0, y: -8 }}
              animate={reduce ? undefined : { opacity: 1, y: 0 }}
              transition={{ delay: reduce ? 0 : 0.06, duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="surface-ink relative flex items-center gap-3 border-b border-white/10 px-4 py-3.5"
            >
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
                  Online agora{visitorName ? ` · Olá, ${visitorName}` : ""}
                </p>
              </div>
              <div className="relative ml-auto flex items-center gap-1">
                {messages.length > 1 && (
                  <button
                    type="button"
                    onClick={resetChat}
                    className="grid h-8 w-8 place-items-center rounded-full text-white/60 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
                    aria-label="Nova conversa"
                    title="Nova conversa"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="grid h-8 w-8 place-items-center rounded-full text-white/60 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
                  aria-label="Fechar assistente"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </motion.div>

            {/* Messages */}
            <div
              ref={scrollRef}
              role="log"
              aria-live="polite"
              className="flex-1 space-y-3 overflow-y-auto bg-muted/30 px-4 py-4"
            >
              {messages.map((message, index) => (
                <motion.div
                  key={message.id}
                  initial={reduce ? false : { opacity: 0, y: 10, scale: 0.97 }}
                  animate={reduce ? undefined : { opacity: 1, y: 0, scale: 1 }}
                  transition={
                    reduce
                      ? { duration: 0 }
                      : { ...BUBBLE_SPRING, delay: index < 6 ? index * 0.04 : 0 }
                  }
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
                    <RichText text={message.text} />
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
                    <motion.div
                      initial={reduce ? false : "hidden"}
                      animate={reduce ? undefined : "visible"}
                      variants={{ visible: { transition: { staggerChildren: 0.05, delayChildren: 0.08 } } }}
                      className="mt-2.5 flex flex-wrap gap-1.5"
                    >
                      {message.quickReplies.map((reply) => (
                        <motion.button
                          key={reply}
                          type="button"
                          onClick={() => send(reply, "quick")}
                          disabled={typing}
                          variants={{
                            hidden: { opacity: 0, y: 6, scale: 0.96 },
                            visible: { opacity: 1, y: 0, scale: 1 },
                          }}
                          transition={reduce ? { duration: 0 } : BUBBLE_SPRING}
                          className="rounded-full border border-border bg-background px-3 py-1.5 text-[12px] font-medium text-foreground transition-colors hover:border-primary/30 hover:bg-brand-50 disabled:opacity-50"
                        >
                          {reply}
                        </motion.button>
                      ))}
                    </motion.div>
                  )}
                </motion.div>
              ))}

              <AnimatePresence initial={false}>
                {typing && (
                  <motion.div
                    key="typing"
                    initial={reduce ? false : { opacity: 0, y: 8, scale: 0.96 }}
                    animate={reduce ? undefined : { opacity: 1, y: 0, scale: 1 }}
                    exit={reduce ? undefined : { opacity: 0, scale: 0.96, transition: { duration: 0.12 } }}
                    transition={reduce ? { duration: 0 } : BUBBLE_SPRING}
                    className="flex justify-start"
                  >
                    <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-md border border-border bg-background px-3.5 py-3">
                      {[0, 1, 2].map((dot) => (
                        <motion.span
                          key={dot}
                          className="h-1.5 w-1.5 rounded-full bg-muted-foreground/70"
                          animate={
                            reduce ? undefined : { y: [0, -3, 0], opacity: [0.4, 1, 0.4], scale: [1, 1.15, 1] }
                          }
                          transition={
                            reduce
                              ? { duration: 0 }
                              : { duration: 1.05, repeat: Infinity, ease: "easeInOut", delay: dot * 0.14 }
                          }
                        />
                      ))}
                      {slow && (
                        <span className="ml-1 text-[11.5px] text-muted-foreground">A preparar resposta…</span>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Input */}
            <motion.form
              onSubmit={onSubmit}
              initial={reduce ? false : { opacity: 0, y: 10 }}
              animate={reduce ? undefined : { opacity: 1, y: 0 }}
              transition={{ delay: reduce ? 0 : 0.1, duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="border-t border-border bg-background p-3"
            >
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
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Launcher */}
      <motion.button
        ref={launcherRef}
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls="chat-assistant"
        aria-label={open ? "Fechar assistente" : "Abrir assistente de chat"}
        whileHover={reduce ? undefined : { y: -2 }}
        whileTap={reduce ? undefined : { scale: 0.95 }}
        transition={reduce ? { duration: 0 } : ICON_SPRING}
        className="group relative inline-flex h-14 w-14 items-center justify-center gap-2.5 rounded-full bg-primary text-primary-foreground shadow-lift transition-colors duration-200 hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:w-auto sm:justify-start sm:px-5"
      >
        <span className="relative grid h-5 w-5 place-items-center">
          <AnimatePresence initial={false} mode="wait">
            <motion.span
              key={open ? "close" : "chat"}
              initial={reduce ? false : { opacity: 0, scale: 0.5, rotate: -60 }}
              animate={reduce ? undefined : { opacity: 1, scale: 1, rotate: 0 }}
              exit={reduce ? undefined : { opacity: 0, scale: 0.5, rotate: 60 }}
              transition={reduce ? { duration: 0 } : ICON_SPRING}
              className="absolute inset-0 grid place-items-center"
            >
              {open ? <X className="h-5 w-5" /> : <MessageCircle className="h-5 w-5" />}
            </motion.span>
          </AnimatePresence>
        </span>
        <span className="hidden text-sm font-semibold sm:inline">{open ? "Fechar" : "Assistente"}</span>
        {!open && (
          <span className="absolute right-0 top-0 flex h-3 w-3 sm:right-1 sm:top-1">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-300 opacity-75" />
            <span className="relative inline-flex h-3 w-3 rounded-full border-2 border-primary bg-brand-300" />
          </span>
        )}
      </motion.button>
    </div>
  );
}
