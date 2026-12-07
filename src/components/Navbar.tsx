import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Mail, Menu, Phone, X } from "lucide-react";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { cn } from "@/lib/utils";
import { navItems, site } from "@/data/content";

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!open) return;
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = original;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const isActive = (path: string) =>
    path === "/" ? location.pathname === "/" : location.pathname.startsWith(path);

  // On the homepage the hero is a full-bleed video, so the header sits on dark
  // until the user scrolls (or opens the menu), then it becomes light glass.
  const overHero = location.pathname === "/" && !scrolled && !open;

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        scrolled || open
          ? "border-b border-border/80 bg-background/85 backdrop-blur-xl supports-[backdrop-filter]:bg-background/70"
          : "border-b border-transparent bg-transparent",
      )}
    >
      <div className="container-page flex h-[70px] items-center justify-between gap-6">
        <Logo inverted={overHero} />

        {/* Desktop navigation */}
        <nav aria-label="Navegação principal" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {navItems.map((item) => {
              const active = isActive(item.path);
              return (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className={cn(
                      "relative inline-flex h-9 items-center rounded-full px-3.5 text-[13.5px] font-medium transition-colors",
                      overHero
                        ? active
                          ? "bg-white/10 text-white"
                          : "text-white/70 hover:bg-white/10 hover:text-white"
                        : active
                          ? "bg-secondary text-foreground"
                          : "text-muted-foreground hover:bg-secondary/70 hover:text-foreground",
                    )}
                    aria-current={active ? "page" : undefined}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <ThemeToggle inverted={overHero} />
          <Link to="/contacto" className="btn btn-primary btn-sm">
            Fale connosco
            <ArrowUpRight />
          </Link>
        </div>

        {/* Mobile controls */}
        <div className="flex items-center gap-2 lg:hidden">
          <ThemeToggle inverted={overHero} />
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            className={cn(
              "inline-flex h-10 w-10 items-center justify-center rounded-full border transition-colors",
              overHero
                ? "border-white/20 bg-white/10 text-white hover:bg-white/15"
                : "border-border bg-background/70 text-foreground hover:bg-muted",
            )}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Fechar menu" : "Abrir menu"}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="mobile-menu"
            id="mobile-menu"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="lg:hidden"
          >
            <div className="border-t border-border bg-background/95 backdrop-blur-xl">
              <div className="container-page pb-8 pt-4">
                <ul className="flex flex-col">
                  {navItems.map((item) => {
                    const active = isActive(item.path);
                    return (
                      <li key={item.path}>
                        <Link
                          to={item.path}
                          className={cn(
                            "flex items-center justify-between rounded-xl px-3 py-3.5 text-[15px] font-medium transition-colors",
                            active ? "bg-secondary text-foreground" : "text-muted-foreground hover:bg-muted",
                          )}
                        >
                          {item.label}
                          <ArrowUpRight className="h-4 w-4 opacity-40" />
                        </Link>
                      </li>
                    );
                  })}
                </ul>

                <Link to="/contacto" className="btn btn-primary btn-md mt-5 w-full">
                  Fale connosco
                  <ArrowUpRight />
                </Link>

                <div className="mt-6 flex flex-col gap-2.5 border-t border-border pt-5 text-sm text-muted-foreground">
                  <a href={`mailto:${site.email}`} className="inline-flex items-center gap-2 hover:text-foreground">
                    <Mail className="h-4 w-4 text-primary" />
                    {site.email}
                  </a>
                  <a href={site.phoneHref} className="inline-flex items-center gap-2 hover:text-foreground">
                    <Phone className="h-4 w-4 text-primary" />
                    {site.phone}
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;
