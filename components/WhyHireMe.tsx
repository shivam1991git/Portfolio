"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, Bug, Compass, Gauge, ShieldCheck, Target, Users, type LucideIcon } from "lucide-react";
import { useRef } from "react";
import { offers, principles } from "../lib/content";
import { RevealGroup, RevealItem } from "./ui/Reveal";
import { Section, Serif } from "./ui/Section";

const icons: LucideIcon[] = [Target, Bug, ShieldCheck, Gauge, Compass, Users];

/**
 * One principle, with the proof behind it. As the row scrolls up through the
 * screen its title fills with colour from left to right and its text brightens.
 */
function Row({
  title,
  text,
  proof,
  index,
  Icon,
}: {
  title: string;
  text: string;
  proof: string;
  index: number;
  Icon: LucideIcon;
}) {
  const ref = useRef<HTMLLIElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 88%", "start 42%"] });
  const fill = useTransform(scrollYProgress, [0, 1], ["100% 0", "0% 0"]);
  const textOpacity = useTransform(scrollYProgress, [0.3, 1], [0.35, 1]);
  const numOpacity = useTransform(scrollYProgress, [0.4, 1], [0.3, 1]);

  return (
    <li ref={ref} className="group relative border-b border-line">
      <span
        aria-hidden="true"
        className="absolute inset-0 origin-left scale-x-0 bg-tint/[0.03] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
      />
      <span
        aria-hidden="true"
        className="absolute bottom-[-1px] left-0 h-px w-full origin-left scale-x-0 bg-accent transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
      />

      <div className="relative grid gap-3 py-8 sm:grid-cols-12 sm:items-start sm:gap-8 sm:py-10">
        <motion.span style={{ opacity: numOpacity }} className="font-mono text-xs text-accent sm:col-span-1 sm:pt-3">
          {String(index + 1).padStart(2, "0")}
        </motion.span>

        <h3 className="pr-14 sm:col-span-5 sm:pr-0">
          <motion.span
            style={{
              backgroundPosition: fill,
              backgroundImage:
                "linear-gradient(90deg, var(--color-fg) 50%, color-mix(in srgb, var(--color-tint) 14%, transparent) 50%)",
              backgroundSize: "200% 100%",
            }}
            className="bg-clip-text text-[clamp(1.6rem,3.4vw,2.75rem)] font-medium leading-[1.05] tracking-[-0.04em] text-transparent transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] [-webkit-background-clip:text] group-hover:translate-x-2 sm:inline-block"
          >
            {title}
          </motion.span>
        </h3>

        <motion.div style={{ opacity: textOpacity }} className="sm:col-span-5">
          <p className="text-pretty text-[15px] leading-7 text-fg/90">{text}</p>
          <p className="mt-3 text-pretty text-sm leading-6 text-muted">
            <span className="mr-2 font-mono text-[10px] uppercase tracking-[0.18em] text-accent">Proof</span>
            {proof}
          </p>
        </motion.div>

        <span
          aria-hidden="true"
          className="absolute right-0 top-8 grid h-10 w-10 place-items-center rounded-full border border-line text-subtle transition-all duration-500 group-hover:rotate-[360deg] group-hover:border-accent/60 group-hover:bg-accent group-hover:text-ink-950 sm:static sm:col-span-1 sm:justify-self-end"
        >
          <Icon size={17} />
        </span>
      </div>
    </li>
  );
}

export default function WhyHireMe() {
  return (
    <Section
      id="approach"
      index="05"
      label="How I work"
      title={
        <>
          What you get <Serif>when you hire me.</Serif>
        </>
      }
      intro="Whether you're hiring for a team, building a product or need someone to own a module, here's what I take on and how I work. Every claim comes with proof."
    >
      {/* ===== what I can take on ===== */}
      <RevealGroup className="grid gap-4 md:grid-cols-3">
        {offers.map((o) => (
          <RevealItem key={o.title}>
            <div className="flex h-full flex-col rounded-[1.5rem] border border-line bg-ink-900/60 p-6 transition-colors duration-300 hover:border-line-strong sm:p-7">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-accent">{o.audience}</p>
              <h3 className="mt-3 text-2xl font-medium tracking-[-0.03em]">{o.title}</h3>
              <p className="mt-3 text-pretty text-[15px] leading-7 text-muted">{o.text}</p>
              <ul className="mt-5 space-y-2 border-t border-line pt-5">
                {o.points.map((p) => (
                  <li key={p} className="flex gap-2.5 text-sm leading-6 text-fg/90">
                    <ArrowRight size={14} className="mt-1 shrink-0 text-accent" aria-hidden="true" />
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          </RevealItem>
        ))}
      </RevealGroup>

      {/* ===== how I work, with proof ===== */}
      <p className="mb-2 mt-20 font-mono text-[11px] uppercase tracking-[0.2em] text-subtle sm:mt-24">How I work</p>
      <ol className="border-t border-line">
        {principles.map((p, i) => (
          <Row key={p.title} title={p.title} text={p.text} proof={p.proof} index={i} Icon={icons[i % icons.length]} />
        ))}
      </ol>
    </Section>
  );
}
