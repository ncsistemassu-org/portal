import {
  Shield,
  Cloud,
  Server,
  Code,
  Palette,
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
  Workflow,
  FileSearch,
  Users,
  PenTool,
  TestTube,
  Accessibility,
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
    "A NCSISTEMAS é uma empresa angolana especializada em segurança da informação, cloud, software e transformação digital. Há mais de 10 anos a construir a tecnologia que move organizações em Angola.",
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
];

export const stats = [
  { value: "10+", label: "Anos de experiência" },
  { value: "200+", label: "Projectos entregues" },
  { value: "50+", label: "Clientes activos" },
  { value: "99%", label: "Satisfação" },
];

export const servicesSummary = [
  {
    icon: Shield,
    title: "Segurança da Informação",
    desc: "Auditoria, compliance, pentest e gestão de riscos para proteger o seu negócio.",
  },
  {
    icon: Cloud,
    title: "Transformação Digital",
    desc: "Migração para a nuvem, automação com RPA/BPM, IA e Machine Learning.",
  },
  {
    icon: Server,
    title: "Infraestrutura & Cloud",
    desc: "Arquitectura de redes, data centers, Docker, Kubernetes e recuperação de desastres.",
  },
  {
    icon: Code,
    title: "Desenvolvimento & DevOps",
    desc: "Microsserviços, serverless, CI/CD, Scrum e code review com SonarQube.",
  },
  {
    icon: Palette,
    title: "UX/UI & Design Thinking",
    desc: "Pesquisa de utilizadores, prototipagem, testes de usabilidade e acessibilidade.",
  },
  {
    icon: BarChart3,
    title: "Monitorização & ITSM",
    desc: "Zabbix, Grafana, Dynatrace, ServiceDesk, JIRA e integração ITIL.",
  },
];

export interface ServiceCategory {
  icon: LucideIcon;
  title: string;
  description: string;
  items: { icon: LucideIcon; title: string; desc: string }[];
}

export const serviceCategories: ServiceCategory[] = [
  {
    icon: Shield,
    title: "Segurança da Informação",
    description: "Protecção completa para os activos digitais da sua organização.",
    items: [
      { icon: FileSearch, title: "Auditoria e Compliance", desc: "LGPD, GDPR, ISO 27001" },
      { icon: Search, title: "Pentest", desc: "Testes de penetração e vulnerabilidades" },
      { icon: AlertTriangle, title: "Gestão de Riscos", desc: "Identificação e mitigação de riscos" },
      { icon: Shield, title: "Resposta a Incidentes", desc: "Reacção rápida e eficaz a ameaças" },
      { icon: BookOpen, title: "Formação", desc: "Consciencialização em segurança digital" },
    ],
  },
  {
    icon: Cloud,
    title: "Transformação Digital",
    description: "Modernize os seus processos com as mais avançadas tecnologias.",
    items: [
      { icon: Cloud, title: "Migração para a Nuvem", desc: "AWS, Azure, Google Cloud" },
      { icon: Server, title: "Modernização Legada", desc: "Actualização de sistemas existentes" },
      { icon: Bot, title: "Automação RPA/BPM", desc: "Automação inteligente de processos" },
      { icon: Brain, title: "IA & Machine Learning", desc: "Inteligência artificial aplicada" },
    ],
  },
  {
    icon: Server,
    title: "Infraestrutura & Cloud Computing",
    description: "Infraestrutura robusta e escalável para o seu negócio.",
    items: [
      { icon: Network, title: "Arquitectura de Redes", desc: "Design e implementação de redes" },
      { icon: Database, title: "Data Centers", desc: "Gestão e optimização de data centers" },
      { icon: Container, title: "Docker & Kubernetes", desc: "Conteinerização e orquestração" },
      { icon: DollarSign, title: "Optimização de Custos", desc: "Eficiência em despesas de TI" },
      { icon: RotateCcw, title: "Recuperação de Desastres", desc: "Planos de continuidade de negócio" },
    ],
  },
  {
    icon: Code,
    title: "Desenvolvimento de Software & DevOps",
    description: "Desenvolvimento ágil com práticas DevOps de excelência.",
    items: [
      { icon: Layers, title: "Microsserviços", desc: "Arquitectura modular escalável" },
      { icon: Cloud, title: "Serverless", desc: "Computação sem servidor" },
      { icon: GitBranch, title: "CI/CD", desc: "Integração e entrega contínua" },
      { icon: Workflow, title: "Scrum & Kanban", desc: "Metodologias ágeis" },
      { icon: FileSearch, title: "Code Review & SonarQube", desc: "Qualidade de código garantida" },
    ],
  },
  {
    icon: Palette,
    title: "UX, UI & Design Thinking",
    description: "Experiências digitais centradas no utilizador.",
    items: [
      { icon: Users, title: "Pesquisa de Utilizadores", desc: "Entendimento profundo do utilizador" },
      { icon: PenTool, title: "Prototipagem", desc: "Protótipos interactivos de alta fidelidade" },
      { icon: TestTube, title: "Testes de Usabilidade", desc: "Validação com utilizadores reais" },
      { icon: Accessibility, title: "Acessibilidade Digital", desc: "Design inclusivo para todos" },
    ],
  },
  {
    icon: BarChart3,
    title: "Monitorização & ITSM",
    description: "Visibilidade total sobre a sua infraestrutura de TI.",
    items: [
      { icon: BarChart3, title: "Zabbix, Grafana, Dynatrace", desc: "Monitorização avançada" },
      { icon: Terminal, title: "Automação de Scripts", desc: "Automação de tarefas repetitivas" },
      { icon: Headphones, title: "ServiceDesk & JIRA", desc: "Gestão de chamados e incidentes" },
      { icon: Bell, title: "Alertas Automáticos", desc: "Teams, SMS e notificações" },
      { icon: Settings, title: "Integração ITIL", desc: "Melhores práticas ITSM" },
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
