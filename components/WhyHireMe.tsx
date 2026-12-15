"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { Code2, Lightbulb, Target, TrendingUp, Users, Zap, type LucideIcon } from "lucide-react";
import { useRef } from "react";
import { principles } from "../lib/content";
import { Section, Serif } from "./ui/Section";

const icons: LucideIcon[] = [Lightbulb, Code2, Zap, Target, Users, TrendingUp];

/**
 * One principle. As the row scrolls up through the screen its title fills
 * with colour from left to right and its text brightens.
 */
function Row({ title, text, index, Icon }: { title: string; text: string; index: number; Icon: LucideIcon }) {
  const ref = useRef<HTMLLIElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 88%", "start 42%"] });
  const fill = useTransform(scrollYProgress, [0, 1], ["100% 0", "0% 0"]);
  const textOpacity = useTransform(scrollYProgress, [0.3, 1], [0.35, 1]);
  const numOpacity = useTransform(scrollYProgress, [0.4, 1], [0.3, 1]);

  return (
    <li ref={ref} className="group relative border-b border-line">
      {/* Hover sweep */}
      <span
        aria-hidden="true"
        className="absolute inset-0 origin-left scale-x-0 bg-tint/[0.03] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
      />
      <span
        aria-hidden="true"
        className="absolute bottom-[-1px] left-0 h-px w-full origin-left scale-x-0 bg-accent transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
      />

      <div className="relative grid gap-3 py-8 sm:grid-cols-12 sm:items-center sm:gap-8 sm:py-10 lg:py-12">
        <motion.span style={{ opacity: numOpacity }} className="font-mono text-xs text-accent sm:col-span-1">
          {String(index + 1).padStart(2, "0")}
        </motion.span>

        <h3 className="pr-14 sm:col-span-6 sm:pr-0">
          <motion.span
            style={{
              backgroundPosition: fill,
              backgroundImage:
                "linear-gradient(90deg, var(--color-fg) 50%, color-mix(in srgb, var(--color-tint) 14%, transparent) 50%)",
              backgroundSize: "200% 100%",
            }}
            className="bg-clip-text text-[clamp(1.75rem,4.2vw,3.5rem)] font-medium leading-[1.02] tracking-[-0.04em] text-transparent transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] [-webkit-background-clip:text] group-hover:translate-x-2 sm:inline-block"
          >
            {title}
          </motion.span>
        </h3>

        <motion.p
          style={{ opacity: textOpacity }}
          className="text-pretty text-sm leading-6 text-muted sm:col-span-4 sm:text-[15px] sm:leading-7"
        >
          {text}
        </motion.p>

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
      id="why"
      index="07"
      label="Why hire me"
      title={
        <>
          What I bring <Serif>to the team.</Serif>
        </>
      }
      intro="The principles that guide how I work as a developer and as a team member."
    >
      <ol className="border-t border-line">
        {principles.map((p, i) => (
          <Row key={p.title} title={p.title} text={p.text} index={i} Icon={icons[i % icons.length]} />
        ))}
      </ol>
    </Section>
  );
}
