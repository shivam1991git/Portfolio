"use client";

import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowRight, ArrowUpRight, Check, Copy, Phone } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { profile, socials } from "../lib/content";
import ContactWizard from "./ContactWizard";
import { SocialIcon } from "./ui/Icons";
import { Reveal } from "./ui/Reveal";
import { container } from "./ui/Section";

const rows = [
  ...socials.map((s) => ({
    key: s.key,
    label: s.label,
    value: s.handle,
    href: s.href,
    icon: <SocialIcon name={s.key} size={18} />,
    external: true,
  })),
  {
    key: "phone",
    label: "Phone",
    value: profile.phone.display,
    href: profile.phone.href,
    icon: <Phone size={18} aria-hidden="true" />,
    external: false,
  },
];

const ease = [0.22, 1, 0.36, 1] as const;

/* ================= PIECES ================= */

/** Heading whose words rise one after another out of a mask. */
function RiseWords({ words, serif = false, delay = 0 }: { words: string[]; serif?: boolean; delay?: number }) {
  return (
    <>
      {words.map((w, i) => (
        <span key={i} className="inline-block overflow-hidden pb-[0.12em] align-top">
          <motion.span
            className={`inline-block ${serif ? "font-serif font-normal italic tracking-[-0.01em]" : ""}`}
            variants={{
              hidden: { y: "110%", rotate: 4 },
              visible: { y: "0%", rotate: 0, transition: { duration: 1, ease, delay: delay + i * 0.08 } },
            }}
          >
            {w}
            {" "}
          </motion.span>
        </span>
      ))}
    </>
  );
}

const timeFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Kolkata",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});

/** Live clock in India time, so visitors know when a reply is likely. */
function LocalTime() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const tick = () => {
      if (ref.current) ref.current.textContent = timeFormat.format(new Date());
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return <span ref={ref} className="tabular-nums" suppressHydrationWarning />;
}

/** Wraps a control so it leans toward the cursor and springs back when left. */
function Magnetic({ children, strength = 0.35 }: { children: React.ReactNode; strength?: number }) {
  const reduced = useReducedMotion();
  const x = useSpring(0, { stiffness: 220, damping: 15, mass: 0.4 });
  const y = useSpring(0, { stiffness: 220, damping: 15, mass: 0.4 });

  return (
    <motion.div
      style={{ x, y }}
      className="inline-block"
      onPointerMove={(e) => {
        if (reduced || e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        x.set((e.clientX - r.left - r.width / 2) * strength);
        y.set((e.clientY - r.top - r.height / 2) * strength);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.div>
  );
}

/** Round badge with "Let's talk" text circling an arrow. Opens the questionnaire. */
function TalkBadge({ onClick }: { onClick: () => void }) {
  const reduced = useReducedMotion();
  const label = "LET'S TALK • START A PROJECT • ";
  return (
    <Magnetic strength={0.25}>
      <button
        type="button"
        onClick={onClick}
        aria-label="Start a conversation"
        className="group relative grid h-36 w-36 place-items-center rounded-full sm:h-44 sm:w-44"
      >
        <motion.svg
          viewBox="0 0 100 100"
          aria-hidden="true"
          className="absolute inset-0 h-full w-full text-muted transition-colors duration-300 group-hover:text-fg"
          animate={reduced ? undefined : { rotate: 360 }}
          transition={{ duration: 18, ease: "linear", repeat: Infinity }}
        >
          <defs>
            <path id="talk-circle" d="M50,50 m-39,0 a39,39 0 1,1 78,0 a39,39 0 1,1 -78,0" />
          </defs>
          <text className="fill-current font-mono text-[7.6px]">
            <textPath href="#talk-circle" textLength="242" lengthAdjust="spacing">
              {label}
            </textPath>
          </text>
        </motion.svg>
        <span className="grid h-16 w-16 place-items-center rounded-full bg-accent text-ink-950 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-125 sm:h-20 sm:w-20">
          <ArrowUpRight size={26} aria-hidden="true" className="transition-transform duration-500 group-hover:rotate-45" />
        </span>
      </button>
    </Magnetic>
  );
}

/* ================= SECTION ================= */

export default function Contact() {
  const [copied, setCopied] = useState(false);
  const [wizardOpen, setWizardOpen] = useState(false);
  const closeWizard = useCallback(() => setWizardOpen(false), []);
  const openWizard = useCallback(() => setWizardOpen(true), []);

  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start end", "end end"] });
  const glowY = useTransform(scrollYProgress, [0, 1], [180, 0]);
  const glowScale = useTransform(scrollYProgress, [0, 1], [0.6, 1.15]);

  useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(id);
  }, [copied]);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  return (
    <section
      ref={sectionRef}
      id="contact"
      aria-labelledby="contact-title"
      className="relative isolate overflow-hidden py-24 sm:py-32"
    >
      <div aria-hidden="true" className="bg-blueprint absolute inset-0 -z-10 opacity-60" />
      <div aria-hidden="true" className="absolute -bottom-48 left-1/2 -z-10 -translate-x-1/2">
        <motion.div
          style={{ y: glowY, scale: glowScale }}
          className="h-[420px] w-[720px] rounded-full bg-accent/[0.1] blur-[120px]"
        />
      </div>

      <div className={container}>
        {/* ===== Status bar ===== */}
        <Reveal className="flex flex-wrap items-center justify-between gap-4">
          <p className="flex items-center font-mono text-xs uppercase tracking-[0.2em] text-subtle">
            <span aria-hidden="true" className="mr-2.5 h-1.5 w-1.5 animate-pulse rounded-full bg-accent" />
            <span className="text-accent">08</span>
            <span className="mx-2 text-line-strong">/</span>
            Contact
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-ink-900/60 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-muted backdrop-blur">
              <span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-[#4ade80]" aria-hidden="true" />
              Open to full-time &amp; freelance
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-ink-900/60 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-muted backdrop-blur">
              India · <LocalTime /> IST
            </span>
          </div>
        </Reveal>

        {/* ===== Headline + badge ===== */}
        <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:items-end">
          <motion.div
            className="lg:col-span-9"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "0px 0px -15% 0px" }}
          >
            <h2
              id="contact-title"
              className="max-w-4xl text-[clamp(2.75rem,8vw,6.25rem)] font-medium leading-[0.98] tracking-[-0.045em]"
            >
              <span className="sr-only">Let&apos;s build something worth shipping.</span>
              <span aria-hidden="true">
                <RiseWords words={["Let's", "build", "something"]} />
                <RiseWords words={["worth", "shipping."]} serif delay={0.25} />
              </span>
            </h2>
            <motion.p
              variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease, delay: 0.5 } } }}
              className="mt-6 max-w-xl text-pretty text-base leading-7 text-muted"
            >
              Hiring for a full-stack, frontend, backend or React Native role? Need an MVP, an internal tool or an
              admin console built? Tell me what you&apos;re working on and I&apos;ll tell you how I&apos;d approach it.
            </motion.p>
            <motion.div
              variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease, delay: 0.65 } } }}
              className="mt-9"
            >
              <Magnetic>
                <button
                  type="button"
                  onClick={openWizard}
                  className="group relative inline-flex h-12 items-center gap-2 overflow-hidden rounded-full bg-accent px-6 text-sm font-medium text-ink-950"
                >
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 translate-y-full rounded-full bg-fg transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0"
                  />
                  <span className="relative">Start a conversation</span>
                  <ArrowRight
                    size={16}
                    aria-hidden="true"
                    className="relative transition-transform duration-300 group-hover:translate-x-1"
                  />
                </button>
              </Magnetic>
            </motion.div>
          </motion.div>

          <Reveal delay={0.3} className="hidden justify-self-end lg:col-span-3 lg:block">
            <TalkBadge onClick={openWizard} />
          </Reveal>
        </div>

        {/* ===== Email ===== */}
        <Reveal delay={0.1} className="mt-14 flex flex-col gap-4 sm:flex-row sm:items-center">
          <a
            href={`mailto:${profile.email}`}
            className="group inline-flex min-w-0 items-center gap-3 text-[clamp(1.25rem,4vw,2.25rem)] font-medium tracking-tight"
          >
            <span className="relative truncate pb-1">
              {profile.email}
              <span aria-hidden="true" className="absolute bottom-0 left-0 h-px w-full bg-line-strong" />
              <span
                aria-hidden="true"
                className="absolute bottom-0 left-0 h-px w-full origin-right scale-x-0 bg-accent transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:origin-left group-hover:scale-x-100"
              />
            </span>
            <ArrowUpRight
              aria-hidden="true"
              className="h-[0.8em] w-[0.8em] shrink-0 text-accent transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1"
            />
          </a>
          <button
            type="button"
            onClick={copyEmail}
            className="inline-flex h-11 w-fit items-center gap-2 rounded-full border border-line-strong px-4 text-sm text-muted transition-colors hover:border-accent/60 hover:text-fg"
          >
            <motion.span key={copied ? "y" : "n"} initial={{ scale: 0.4, rotate: -90 }} animate={{ scale: 1, rotate: 0 }}>
              {copied ? <Check size={15} className="text-accent" aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
            </motion.span>
            <span aria-live="polite">{copied ? "Copied" : "Copy email"}</span>
          </button>
        </Reveal>

        {/* ===== Channels ===== */}
        <motion.ul
          className="mt-16 border-t border-line"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "0px 0px -10% 0px" }}
          variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.09 } } }}
        >
          {rows.map((row, i) => (
            <motion.li
              key={row.key}
              className="relative border-b border-line"
              variants={{ hidden: { opacity: 0, y: 24 }, visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease } } }}
            >
              <a
                href={row.href}
                target={row.external ? "_blank" : undefined}
                rel={row.external ? "noopener noreferrer" : undefined}
                className="group relative flex items-center gap-4 overflow-hidden py-5 sm:gap-6 sm:py-6"
              >
                {/* Fill rises from the bottom on hover */}
                <span
                  aria-hidden="true"
                  className="absolute inset-0 origin-bottom scale-y-0 bg-tint/[0.04] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-y-100"
                />
                <span className="relative hidden w-8 font-mono text-[11px] text-subtle sm:block">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="relative text-subtle transition-all duration-500 group-hover:rotate-[-12deg] group-hover:scale-125 group-hover:text-accent">
                  {row.icon}
                </span>
                <span className="relative w-24 text-base font-medium transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:w-40 sm:text-lg sm:group-hover:translate-x-3">
                  {row.label}
                </span>
                <span className="relative min-w-0 flex-1 truncate font-mono text-xs text-muted transition-colors group-hover:text-fg sm:text-sm">
                  {row.value}
                </span>
                <span className="relative mr-1 grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line text-subtle transition-all duration-500 group-hover:rotate-45 group-hover:border-accent group-hover:bg-accent group-hover:text-ink-950">
                  <ArrowUpRight size={16} aria-hidden="true" />
                </span>
              </a>
            </motion.li>
          ))}
        </motion.ul>
      </div>

      <ContactWizard open={wizardOpen} onClose={closeWizard} />
    </section>
  );
}
