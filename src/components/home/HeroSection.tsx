import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { stats } from "@/data/content";
import heroVideo from "@/assets/hero-video.mp4";
import heroPoster from "@/assets/hero-bg.png";

const EASE = [0.22, 1, 0.36, 1] as const;

const highlights = ["Segurança gerida", "Cloud & infraestrutura", "Software à medida"];

const HeroSection = () => {
  const reduce = useReducedMotion();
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
      {/* Full-bleed background video */}
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        {reduce ? (
          <img src={heroPoster} alt="" className="h-full w-full object-cover" />
        ) : (
          <video
            className="h-full w-full object-cover"
            src={heroVideo}
            poster={heroPoster}
            autoPlay
            loop
            muted
            playsInline
            preload="metadata"
            tabIndex={-1}
          />
        )}

        {/* Legibility overlays */}
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/85 to-ink/40 lg:via-ink/70 lg:to-transparent" />
        <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-ink/70 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-ink/75 to-transparent" />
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
            className="mt-6 max-w-xl text-base leading-relaxed text-white/70 sm:text-[1.0625rem]"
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
            className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-[13px] font-medium text-white/70"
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
            <div key={stat.label} className="bg-white/[0.03] px-6 py-5">
              <dt className="text-[11px] font-medium uppercase tracking-[0.14em] text-white/50">{stat.label}</dt>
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
