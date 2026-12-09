import {
  Shield,
  Cloud,
  Server,
  Code,
  BarChart3,
  AlertTriangle,
  Search,
  BookOpen,
  Bot,
  Brain,
  Network,
  Database,
  Container,
  DollarSign,
  RotateCcw,
  Layers,
  GitBranch,
  FileSearch,
  Users,
  PenTool,
  TestTube,
  Terminal,
  Headphones,
  Bell,
  Settings,
  Award,
  Clock,
  HeartHandshake,
  Cpu,
  Globe,
  GraduationCap,
  type LucideIcon,
} from "lucide-react";

import client1 from "@/assets/image-client/client-1.jpg";
import client2 from "@/assets/image-client/client-2.jpg";
import client3 from "@/assets/image-client/client-3.jpg";
import client4 from "@/assets/image-client/client-4.png";
import client5 from "@/assets/image-client/client-5.png";
import client6 from "@/assets/image-client/client-6.png";

export const site = {
  name: "NCSISTEMAS",
  legalName: "NCSISTEMAS — Tecnologias de Informação",
  tagline: "Transformação digital com padrão global.",
  description:
    "A NCSISTEMAS é uma empresa angolana especializada em desenvolvimento de software, operações de rede (NOC), operações de segurança (SOC) e infraestrutura de TI. Há mais de 10 anos a construir a tecnologia que move organizações em Angola.",
  email: "info@ncsistemas.ao",
  phone: "+244 923 000 000",
  phoneHref: "tel:+244923000000",
  whatsapp: "https://wa.me/244923000000",
  location: "Luanda, Angola",
  social: {
    linkedin: "https://www.linkedin.com",
    facebook: "https://www.facebook.com",
    instagram: "https://www.instagram.com",
  },
};

export const navItems = [
  { label: "Início", path: "/" },
  { label: "Serviços", path: "/servicos" },
  { label: "Sobre", path: "/sobre" },
  { label: "Clientes", path: "/clientes" },
  { label: "Blog", path: "/blog" },
  { label: "Contacto", path: "/contacto" },
];

export const stats = [
  { value: "10+", label: "Anos de experiência" },
  { value: "200+", label: "Projectos entregues" },
  { value: "50+", label: "Clientes activos" },
  { value: "99%", label: "Satisfação" },
];

export interface ServicePillar {
  id: string;
  label: string;
  icon: LucideIcon;
  title: string;
  description: string;
  /** One-line promise used on home cards. */
  summary: string;
  items: { icon: LucideIcon; title: string; desc: string }[];
}

export const pillars: ServicePillar[] = [
  {
    id: "software",
    label: "Software",
    icon: Code,
    title: "Desenvolvimento de Software",
    description: "Aplicações e sistemas à medida, desenhados para o seu processo de negócio.",
    summary: "Produto digital à medida, com engenharia e design no mesmo fluxo.",
    items: [
      { icon: Layers, title: "Aplicações & APIs", desc: "Web, mobile e microsserviços" },
      { icon: GitBranch, title: "CI/CD & DevOps", desc: "Entrega contínua e observabilidade" },
      { icon: Bot, title: "Automação RPA/BPM", desc: "Processos repetitivos automatizados" },
      { icon: Brain, title: "IA & Machine Learning", desc: "Modelos aplicados ao negócio" },
      { icon: PenTool, title: "UX/UI & Prototipagem", desc: "Design centrado no utilizador" },
      { icon: TestTube, title: "Qualidade & SonarQube", desc: "Code review e testes automatizados" },
    ],
  },
  {
    id: "noc",
    label: "NOC",
    icon: Network,
    title: "Centro de Operações de Rede",
    description: "Monitorização e gestão de redes e sistemas, para manter o serviço sempre disponível.",
    summary: "Visibilidade 24/7 sobre redes, servidores e serviços críticos.",
    items: [
      { icon: BarChart3, title: "Monitorização 24/7", desc: "Zabbix, Grafana e Dynatrace" },
      { icon: Network, title: "Gestão de Redes", desc: "Routers, switches, VPN e Wi-Fi" },
      { icon: Bell, title: "Alertas & Escalação", desc: "Teams, SMS e regime on-call" },
      { icon: Headphones, title: "ServiceDesk & JIRA", desc: "Chamados e incidentes" },
      { icon: Settings, title: "ITIL & ITSM", desc: "Processos, catálogo e SLAs" },
      { icon: Terminal, title: "Automação de Scripts", desc: "Tarefas repetitivas eliminadas" },
    ],
  },
  {
    id: "soc",
    label: "SOC",
    icon: Shield,
    title: "Centro de Operações de Segurança",
    description: "Detecção, análise e resposta a incidentes de cibersegurança.",
    summary: "Defesa contínua: detectar, conter e responder antes do impacto.",
    items: [
      { icon: FileSearch, title: "Auditoria & Compliance", desc: "ISO 27001, GDPR/LGPD" },
      { icon: Search, title: "Pentest", desc: "Testes de intrusão e vulnerabilidades" },
      { icon: AlertTriangle, title: "Gestão de Riscos", desc: "Identificação e mitigação" },
      { icon: Shield, title: "Resposta a Incidentes", desc: "Contenção, análise e recuperação" },
      { icon: Cpu, title: "SIEM & Threat Hunting", desc: "Correlação de eventos e caça a ameaças" },
      { icon: BookOpen, title: "Formação", desc: "Consciencialização das equipas" },
    ],
  },
  {
    id: "infraestrutura",
    label: "Infraestrutura",
    icon: Server,
    title: "Infraestrutura de TI",
    description: "Planeamento e gestão da estrutura tecnológica, com foco em eficiência e escalabilidade.",
    summary: "Do data center à cloud, com continuidade e custo sob controlo.",
    items: [
      { icon: Cloud, title: "Cloud & Migração", desc: "AWS, Azure e Google Cloud" },
      { icon: Database, title: "Data Centers", desc: "Gestão e optimização" },
      { icon: Container, title: "Docker & Kubernetes", desc: "Conteinerização e orquestração" },
      { icon: RotateCcw, title: "Backup & Recuperação", desc: "Continuidade de negócio" },
      { icon: Server, title: "Modernização Legada", desc: "Sistemas actualizados" },
      { icon: DollarSign, title: "Optimização de Custos", desc: "Eficiência em despesas de TI" },
    ],
  },
];

export const differentials = [
  {
    icon: Award,
    title: "Excelência comprovada",
    desc: "Mais de 200 projectos entregues com sucesso em Angola e na região.",
  },
  {
    icon: Clock,
    title: "Suporte 24/7",
    desc: "Monitorização contínua e resposta rápida a incidentes.",
  },
  {
    icon: HeartHandshake,
    title: "Parceria estratégica",
    desc: "Actuamos como extensão da sua equipa de TI.",
  },
  {
    icon: Cpu,
    title: "Tecnologia de ponta",
    desc: "Utilizamos as melhores ferramentas e metodologias do mercado.",
  },
  {
    icon: Globe,
    title: "Visão global",
    desc: "Padrões internacionais adaptados à realidade angolana.",
  },
  {
    icon: GraduationCap,
    title: "Capacitação",
    desc: "Formamos e desenvolvemos o talento local.",
  },
];

export const values = [
  { icon: Award, title: "Excelência", desc: "Buscamos os mais altos padrões em tudo o que fazemos." },
  { icon: HeartHandshake, title: "Integridade", desc: "Actuamos com ética, transparência e respeito." },
  { icon: Users, title: "Colaboração", desc: "Trabalhamos em equipa com clientes e parceiros." },
  { icon: Globe, title: "Inovação", desc: "Abraçamos a mudança e promovemos soluções criativas." },
];

export const clients = [
  { name: "Cliente 1", logo: client1 },
  { name: "Cliente 2", logo: client2 },
  { name: "Cliente 3", logo: client3 },
  { name: "Cliente 4", logo: client4 },
  { name: "Cliente 5", logo: client5 },
  { name: "Cliente 6", logo: client6 },
];

export const testimonials = [
  {
    name: "Carlos Mendes",
    role: "CTO, Sonangol",
    text: "A NCSISTEMAS transformou a nossa infraestrutura de TI. A equipa demonstrou profissionalismo e competência excepcionais ao longo de todo o projecto.",
  },
  {
    name: "Ana Ferreira",
    role: "Directora de TI, TAAG",
    text: "A parceria com a NCSISTEMAS permitiu-nos modernizar os nossos sistemas de forma segura e eficiente. Recomendamos sem hesitação.",
  },
  {
    name: "João Silva",
    role: "CISO, Banco BAI",
    text: "A auditoria de segurança realizada pela NCSISTEMAS foi fundamental para fortalecer a nossa postura de cibersegurança. Profissionais de referência.",
  },
];

export const blogCategories = [
  "Todos",
  "Segurança",
  "Cloud",
  "Transformação Digital",
  "DevOps",
  "Inovação em Angola",
];

export const posts = [
  {
    title: "Como a IA está a transformar o sector bancário em Angola",
    summary: "Descubra como a inteligência artificial está a revolucionar os serviços financeiros no mercado angolano.",
    category: "Inovação em Angola",
    date: "15 Fev, 2026",
    reading: "6 min",
  },
  {
    title: "5 práticas essenciais de cibersegurança para empresas",
    summary: "Proteja a sua organização com estas estratégias comprovadas de segurança da informação.",
    category: "Segurança",
    date: "10 Fev, 2026",
    reading: "5 min",
  },
  {
    title: "Migração para a cloud: guia completo para PMEs angolanas",
    summary: "Tudo o que precisa de saber para migrar a sua infraestrutura para a nuvem de forma segura.",
    category: "Cloud",
    date: "5 Fev, 2026",
    reading: "8 min",
  },
  {
    title: "DevOps em Angola: desafios e oportunidades",
    summary: "Uma análise das práticas DevOps e como podem ser aplicadas no contexto angolano.",
    category: "DevOps",
    date: "28 Jan, 2026",
    reading: "5 min",
  },
  {
    title: "Transformação digital: por onde começar?",
    summary: "Um guia prático para empresas que querem iniciar a sua jornada de transformação digital.",
    category: "Transformação Digital",
    date: "20 Jan, 2026",
    reading: "7 min",
  },
  {
    title: "O papel do talento local na revolução tecnológica de Angola",
    summary: "Como o investimento em capital humano está a moldar o futuro tecnológico do país.",
    category: "Inovação em Angola",
    date: "15 Jan, 2026",
    reading: "4 min",
  },
];
