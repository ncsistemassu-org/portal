import { ReactNode, useEffect } from "react";
import { useLocation } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";
import { ChatAssistant } from "./ChatAssistant";
import { ConsentBanner } from "./ConsentBanner";
import { useVisitorTracking } from "@/hooks/useVisitorTracking";

const Layout = ({ children }: { children: ReactNode }) => {
  const { pathname, hash } = useLocation();
  useVisitorTracking();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.replace("#", ""));
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <a href="#main-content" className="skip-link">
        Saltar para o conteúdo
      </a>
      <Navbar />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <Footer />
      <ChatAssistant />
      <ConsentBanner />
    </div>
  );
};

export default Layout;
