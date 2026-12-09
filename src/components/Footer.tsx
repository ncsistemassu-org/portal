import { Link } from "react-router-dom";
import { ArrowUpRight, Facebook, Instagram, Linkedin, Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "@/components/Logo";
import { navItems, pillars, site } from "@/data/content";
import { openConsentPreferences } from "@/lib/consent";

const legalLinks = [
  { label: "Política de Privacidade", path: "/privacidade" },
  { label: "Termos de Uso", path: "/termos" },
];

const socialLinks = [
  { label: "LinkedIn", href: site.social.linkedin, icon: Linkedin },
  { label: "Facebook", href: site.social.facebook, icon: Facebook },
  { label: "Instagram", href: site.social.instagram, icon: Instagram },
];

const Footer = () => {
  return (
    <footer className="surface-ink relative overflow-hidden">
      {/* Ambient detail */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="grid-bg-dark absolute inset-0 opacity-[0.35] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_0%,black,transparent)]" />
        <div className="absolute -top-32 left-1/2 h-72 w-[36rem] -translate-x-1/2 rounded-full bg-brand-500/20 blur-[120px]" />
      </div>

      <div className="container-page relative">
        <div className="grid gap-12 py-16 md:py-20 lg:grid-cols-[1.5fr_1fr_1fr_1.1fr]">
          {/* Brand */}
          <div className="max-w-sm">
            <Logo inverted />
            <p className="mt-5 text-sm leading-relaxed text-white/60">
              Transformação digital que impulsiona o futuro de Angola. Há mais de 10 anos a desenhar, implementar e
              operar tecnologia para organizações que não podem falhar.
            </p>
            <div className="mt-6 flex items-center gap-2">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  className="grid h-9 w-9 place-items-center rounded-full border border-white/10 text-white/60 transition-colors hover:border-white/25 hover:text-white"
                >
                  <social.icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Company */}
          <nav aria-label="Navegação do rodapé">
            <h3 className="text-[13px] font-semibold uppercase tracking-[0.14em] text-white/50">Empresa</h3>
            <ul className="mt-4 space-y-3 text-sm">
              {navItems.map((item) => (
                <li key={item.path}>
                  <Link to={item.path} className="text-white/65 transition-colors hover:text-white">
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/contacto" className="text-white/65 transition-colors hover:text-white">
                  Contacto
                </Link>
              </li>
            </ul>
          </nav>

          {/* Services */}
          <div>
            <h3 className="text-[13px] font-semibold uppercase tracking-[0.14em] text-white/50">Serviços</h3>
            <ul className="mt-4 space-y-3 text-sm">
              {pillars.map((pillar) => (
                <li key={pillar.id}>
                  <Link
                    to={`/servicos#${pillar.id}`}
                    className="inline-flex items-baseline gap-2 text-white/65 transition-colors hover:text-white"
                  >
                    <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-brand-400/70">
                      {pillar.label}
                    </span>
                    {pillar.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-[13px] font-semibold uppercase tracking-[0.14em] text-white/50">Contacto</h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <a
                  href={`mailto:${site.email}`}
                  className="inline-flex items-center gap-2.5 text-white/65 transition-colors hover:text-white"
                >
                  <Mail className="h-4 w-4 text-brand-400" />
                  {site.email}
                </a>
              </li>
              <li>
                <a
                  href={site.phoneHref}
                  className="inline-flex items-center gap-2.5 text-white/65 transition-colors hover:text-white"
                >
                  <Phone className="h-4 w-4 text-brand-400" />
                  {site.phone}
                </a>
              </li>
              <li className="inline-flex items-start gap-2.5 text-white/65">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" />
                {site.location}
              </li>
            </ul>
            <Link to="/contacto" className="btn btn-primary btn-sm mt-6">
              Pedir orçamento
              <ArrowUpRight />
            </Link>
          </div>
        </div>

        <div className="flex flex-col gap-4 border-t border-white/10 py-7 text-xs text-white/50 md:flex-row md:items-center md:justify-between">
          <p>
            &copy; {new Date().getFullYear()} {site.name}. Todos os direitos reservados.
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {legalLinks.map((link) => (
              <Link key={link.path} to={link.path} className="transition-colors hover:text-white/70">
                {link.label}
              </Link>
            ))}
            <button
              type="button"
              onClick={() => openConsentPreferences()}
              className="text-left transition-colors hover:text-white/70"
            >
              Preferências de cookies
            </button>
            <span className="hidden h-3 w-px bg-white/15 md:block" />
            <span>Feito em Angola</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
