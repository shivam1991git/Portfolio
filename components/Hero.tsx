"use client";

import { motion } from "framer-motion";
import { ArrowDown, ArrowRight, Download } from "lucide-react";
import { flipSkills, profile, socials } from "../lib/content";
import { ease } from "../lib/motion";
import AbilityCard from "./AbilityCard";
import { useIntroDone } from "./PortraitIntro";
import { Button } from "./ui/Button";
import { FlipCalendar } from "./ui/FlipCalendar";
import { SocialIcon } from "./ui/Icons";
import { container, Serif } from "./ui/Section";

/** Each letter rises out of a mask — the h1 keeps the plain-text name for screen readers. */
function SplitWord({ word, delay, play, className = "" }: { word: string; delay: number; play: boolean; className?: string }) {
  return (
    <span aria-hidden="true" className={`block overflow-hidden pb-[0.06em] ${className}`}>
      {word.split("").map((char, i) => (
        <motion.span
          key={i}
          className="inline-block"
          initial={{ y: "110%" }}
          animate={play ? { y: 0 } : undefined}
          transition={{ duration: 1, ease, delay: delay + i * 0.04 }}
        >
          {char}
        </motion.span>
      ))}
    </span>
  );
}

/** Entrance animations hold until the portrait intro hands over to the page. */
const fadeIn = (delay: number, play: boolean) => ({
  initial: { opacity: 0, y: 16 },
  animate: play ? { opacity: 1, y: 0 } : undefined,
  transition: { duration: 0.8, ease, delay },
});

export default function Hero() {
  const play = useIntroDone();

  return (
    <section
      id="home"
      aria-labelledby="home-title"
      className="relative isolate flex min-h-[100svh] flex-col overflow-hidden pt-28 sm:pt-32"
    >
      {/* Blueprint grid and a single light source behind the stack */}
      <div aria-hidden="true" className="bg-blueprint absolute inset-0 -z-10" />
      <div
        aria-hidden="true"
        className="absolute -right-40 top-1/4 -z-10 h-[420px] w-[420px] rounded-full bg-accent/[0.08] blur-[110px] lg:right-0 lg:h-[560px] lg:w-[560px]"
      />

      <div className={`${container} grid flex-1 items-center gap-14 pb-14 lg:grid-cols-12 lg:gap-6`}>
        {/* ===== Copy ===== */}
        <div className="min-w-0 lg:col-span-7">
          <motion.p
            {...fadeIn(0, play)}
            className="inline-flex max-w-full items-center gap-2.5 rounded-full border border-line bg-ink-900/70 py-1.5 pl-2.5 pr-4 text-[13px] text-muted backdrop-blur"
          >
            <span className="h-2 w-2 shrink-0 animate-pulse-dot rounded-full bg-green-400" />
            <span className="truncate">
              <span className="hidden sm:inline">Currently at </span>
              <span className="sm:hidden">At </span>
              <span className="text-fg">{profile.current.company}</span> — {profile.current.focus}
            </span>
          </motion.p>

          <h1
            id="home-title"
            aria-label={profile.name}
            className="mt-7 text-[clamp(3.1rem,12vw,6.75rem)] font-semibold leading-[0.9] tracking-[-0.055em]"
          >
            <SplitWord word={profile.firstName} delay={0.15} play={play} />
            <SplitWord word={`${profile.lastName}.`} delay={0.3} play={play} />
          </h1>

          <motion.p {...fadeIn(0.7, play)} className="mt-6 text-2xl tracking-tight text-muted sm:text-3xl">
            <Serif>
              <span className="text-fg">Full stack developer</span>
            </Serif>{" "}
            who owns features end to end.
          </motion.p>

          {/* everything the role covers, not just a title */}
          <motion.ul {...fadeIn(0.72, play)} aria-label="What I work on" className="mt-4 flex flex-wrap gap-2">
            {profile.disciplines.map((d) => (
              <li
                key={d}
                className="rounded-full border border-line-strong bg-ink-900/60 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.14em] text-fg"
              >
                {d}
              </li>
            ))}
          </motion.ul>

          <motion.p {...fadeIn(0.75, play)} className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2 text-xl tracking-tight text-muted sm:text-2xl">
            I build with <FlipCalendar words={flipSkills} play={play} className="text-[1.15em]" />
          </motion.p>

          <motion.p {...fadeIn(0.8, play)} className="mt-6 max-w-xl text-pretty text-base leading-7 text-muted">
            {profile.intro}
          </motion.p>

          {/* buttons wrap on narrow screens; the socials get their own line below lg */}
          <motion.div {...fadeIn(0.85, play)} className="mt-8 flex flex-wrap items-center gap-3">
            {/* 1. Highlighted primary: Get in touch */}
            <Button href="#contact" magnetic>
              Get in touch
              <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden="true" />
            </Button>

            {/* 2. Case studies */}
            <Button href="#projects" variant="secondary" magnetic>
              See the case studies
            </Button>

            {/* 3. Résumé: sirf mobile par (desktop par header me hai) */}
            <Button href={profile.resume} variant="secondary" download magnetic className="sm:hidden">
              <Download size={16} aria-hidden="true" />
              Download résumé
            </Button>

            <span className="hidden h-4 w-px bg-line-strong xl:block" aria-hidden="true" />

            {/* Socials */}
            <ul className="-ml-2.5 flex w-full items-center gap-1 xl:ml-0 xl:w-auto">
              {socials.map((s) => (
                <li key={s.key}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${s.label} profile`}
                    className="grid h-10 w-10 place-items-center rounded-full text-muted transition-colors hover:bg-tint/[0.05] hover:text-fg"
                  >
                    <SocialIcon name={s.key} />
                  </a>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* <motion.div {...fadeIn(1, play)} className="mt-9 flex items-center gap-5">
            <a
              href="#contact"
              className="text-m text-muted underline decoration-line-strong underline-offset-[6px] transition-colors hover:text-fg hover:decoration-accent"
            >
              Get in touch
            </a>
            <span className="h-4 w-px bg-line-strong" aria-hidden="true" />
            <ul className="flex items-center gap-1">
              {socials.map((s) => (
                <li key={s.key}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${s.label} profile`}
                    className="grid h-10 w-10 place-items-center rounded-full text-muted transition-colors hover:bg-tint/[0.05] hover:text-fg"
                  >
                    <SocialIcon name={s.key} />
                  </a>
                </li>
              ))}
            </ul>
          </motion.div> */}
        </div>

        {/* ===== Portrait ===== */}
        <motion.div
          className="lg:col-span-5"
          initial={{ opacity: 0, scale: 0.96 }}
          animate={play ? { opacity: 1, scale: 1 } : undefined}
          transition={{ duration: 1.2, ease, delay: 0.4 }}
        >
          <AbilityCard />
        </motion.div>
      </div>

      {/* ===== Bottom rail ===== */}
      <div className="border-t border-line">
        <div className={`${container} flex items-center justify-between gap-4 py-4 font-mono text-[11px] uppercase tracking-[0.18em] text-subtle`}>
          <a href="#about" className="inline-flex items-center gap-2 transition-colors hover:text-fg">
            <ArrowDown size={13} aria-hidden="true" className="animate-bounce" />
            Scroll to explore
          </a>
          <span className="hidden sm:inline">{profile.availability}</span>
        </div>
      </div>
    </section>
  );
}
