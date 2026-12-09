import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { AmbientVideo } from "@/components/AmbientVideo";
import { stats } from "@/data/content";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import heroVideo from "@/assets/hero-video.mp4";
import heroPoster from "@/assets/hero-bg.webp";

const EASE = [0.22, 1, 0.36, 1] as const;

const highlights = ["Segurança gerida", "Cloud & infraestrutura", "Software à medida"];

const HeroSection = () => {
  const reduce = useReducedMotion();
  const isDesktop = useMediaQuery("(min-width: 1024px)");

  const motionProps = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 18 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.7, delay, ease: EASE },
        };

  return (
    <section className="relative isolate flex min-h-[100svh] items-center overflow-hidden bg-ink">
      {/* Full-bleed media: poster on every screen, video only from lg upwards */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 overflow-hidden bg-ink">
        <AmbientVideo src={heroVideo} poster={heroPoster} active={isDesktop} />

        {/* Legibility overlays — a stronger vertical wash on small screens,
            a horizontal wash over the empty left column from lg upwards. */}
        <div className="absolute inset-0 bg-gradient-to-b from-ink via-ink/85 to-ink lg:hidden" />
        <div className="absolute inset-0 hidden bg-gradient-to-r from-ink via-ink/85 to-ink/35 lg:block" />
        <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-ink/80 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-ink/85 to-transparent" />
        <div className="absolute inset-0 grid-bg-dark opacity-25 [mask-image:linear-gradient(to_bottom,black,transparent_75%)]" />
      </div>

      <div className="container-page relative z-10 w-full py-28">
        <div className="max-w-3xl">
          <motion.span {...motionProps(0)} className="eyebrow eyebrow-dark">
            <span className="eyebrow-dot" />
            Parceiro tecnológico em Angola
          </motion.span>

          <motion.h1 {...motionProps(0.08)} className="display-1 mt-6 text-white">
            Transformação digital com o rigor que o seu negócio{" "}
            <span className="text-gradient-light">exige.</span>
          </motion.h1>

          <motion.p
            {...motionProps(0.16)}
            className="mt-6 max-w-xl text-base leading-relaxed text-white/75 sm:text-[1.0625rem]"
          >
            Segurança da informação, cloud, software e operações de TI para organizações que não podem falhar. Há
            mais de 10 anos a construir tecnologia em Angola.
          </motion.p>

          <motion.div {...motionProps(0.24)} className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link to="/servicos" className="btn btn-primary btn-lg">
              Explorar serviços
              <ArrowRight />
            </Link>
            <Link to="/contacto" className="btn btn-outline-dark btn-lg">
              Falar com um especialista
              <ArrowUpRight />
            </Link>
          </motion.div>

          <motion.ul
            {...motionProps(0.32)}
            className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-[13px] font-medium text-white/80"
          >
            {highlights.map((item) => (
              <li key={item} className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-brand-400" />
                {item}
              </li>
            ))}
          </motion.ul>
        </div>

        {/* Proof strip */}
        <motion.dl
          {...motionProps(0.4)}
          className="mt-14 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 backdrop-blur-md md:grid-cols-4"
        >
          {stats.map((stat) => (
            <div key={stat.label} className="bg-ink/80 px-6 py-5 sm:bg-white/[0.03]">
              <dt className="text-[11px] font-medium uppercase tracking-[0.14em] text-white/60">{stat.label}</dt>
              <dd className="mt-2 font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                {stat.value}
              </dd>
            </div>
          ))}
        </motion.dl>
      </div>
    </section>
  );
};

export default HeroSection;
