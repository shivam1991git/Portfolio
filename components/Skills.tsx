"use client";

import {
  AnimatePresence,
  animate,
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  wrap,
} from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { skillGroups, usedIn, type Skill, type SkillGroup } from "../lib/content";
import { TechIcon } from "./ui/Icons";
import { RevealGroup, RevealItem } from "./ui/Reveal";
import { Section, Serif } from "./ui/Section";
import { SpotlightCard } from "./ui/SpotlightCard";

const marqueeSkills = skillGroups.flatMap((g) => g.items).filter((s) => s.icon);
const half = Math.ceil(marqueeSkills.length / 2);
const rows = [marqueeSkills.slice(0, half), marqueeSkills.slice(half)];

/** Counted from the content, so the numbers never drift from the cards. */
const stats = [
  { value: skillGroups.length, label: "Disciplines" },
  { value: skillGroups.reduce((n, g) => n + g.items.length, 0), label: "Tools & skills" },
  { value: marqueeSkills.length, label: "Daily technologies" },
];

// Bento layout, in skillGroups order: wide Frontend, three small cards, two halves, full-width Tools
const spans = [
  "md:col-span-2 lg:col-span-4",
  "lg:col-span-2",
  "lg:col-span-2",
  "lg:col-span-2",
  "lg:col-span-2",
  "lg:col-span-3",
  "lg:col-span-3",
  "md:col-span-2 lg:col-span-6",
];

/* ================= MARQUEE ================= */

/**
 * One row of technologies that drifts on its own and speeds up, skews and
 * changes direction with the page's scroll velocity.
 */
function VelocityRow({ row, base }: { row: Skill[]; base: number }) {
  const reduced = useReducedMotion();
  const x = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });
  const boost = useTransform(velocity, [-2000, 0, 2000], [-4, 0, 4], { clamp: false });
  const skew = useTransform(velocity, [-2000, 2000], [8, -8]);
  const dir = useRef(1);

  useAnimationFrame((_, delta) => {
    if (reduced) return;
    const b = boost.get();
    if (b < 0) dir.current = -1;
    else if (b > 0) dir.current = 1;
    const move = dir.current * base * (delta / 1000) * (1 + Math.abs(b));
    x.set(wrap(-50, 0, x.get() + move));
  });

  const translate = useTransform(x, (v) => `${v}%`);

  return (
    <motion.div style={{ x: translate, skewX: reduced ? 0 : skew }} className="flex w-max will-change-transform">
      {[...row, ...row].map((skill, i) => (
        <span
          key={i}
          className="flex items-center gap-4 px-6 text-4xl font-medium tracking-tight text-tint/15 transition-colors duration-300 hover:text-fg sm:px-8 sm:text-6xl"
        >
          <TechIcon name={skill.icon!} className="h-[0.7em] w-[0.7em]" />
          {skill.name}
        </span>
      ))}
    </motion.div>
  );
}

/** Two counter-drifting rows of technologies. Decorative: the grid below is the accessible list. */
function Marquee() {
  return (
    <div aria-hidden="true" className="mask-fade-x -mx-5 mb-14 space-y-3 overflow-hidden py-2 sm:-mx-8 sm:mb-16">
      <VelocityRow row={rows[0]} base={-2.2} />
      <VelocityRow row={rows[1]} base={1.8} />
    </div>
  );
}

/* ================= STATS ================= */

function Counter({ to }: { to: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });

  useEffect(() => {
    const el = ref.current;
    if (!seen || !el) return;
    const controls = animate(0, to, {
      duration: 1.6,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => (el.textContent = String(Math.round(v)).padStart(2, "0")),
    });
    return () => controls.stop();
  }, [seen, to]);

  return (
    <span ref={ref} className="tabular-nums">
      00
    </span>
  );
}

function Stats() {
  return (
    <RevealGroup className="mb-14 grid grid-cols-3 border-y border-line sm:mb-16">
      {stats.map((s, i) => (
        <RevealItem key={s.label} className={`py-6 sm:py-8 ${i ? "border-l border-line pl-4 sm:pl-8" : ""}`}>
          <p className="text-4xl font-medium tracking-[-0.04em] sm:text-6xl">
            <Counter to={s.value} />
            <span className="text-accent">.</span>
          </p>
          <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.18em] text-subtle sm:text-[11px]">{s.label}</p>
        </RevealItem>
      ))}
    </RevealGroup>
  );
}

/* ================= CARDS ================= */

/** Card that tilts toward the cursor in 3D. */
function Tilt({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const reduced = useReducedMotion();
  const rx = useSpring(0, { stiffness: 180, damping: 18 });
  const ry = useSpring(0, { stiffness: 180, damping: 18 });

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduced || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    // Wide cards tilt less, so they don't swing too far
    const k = Math.min(1, 420 / r.width);
    rx.set(-py * 9 * k);
    ry.set(px * 11 * k);
  };
  const reset = () => {
    rx.set(0);
    ry.set(0);
  };

  return (
    <div className={`h-full [perspective:1100px] ${className}`} onPointerMove={onMove} onPointerLeave={reset}>
      <motion.div style={{ rotateX: rx, rotateY: ry }} className="h-full [transform-style:preserve-3d]">
        {children}
      </motion.div>
    </div>
  );
}

function SkillCard({ group, index }: { group: SkillGroup; index: number }) {
  const [active, setActive] = useState<Skill | null>(null);
  const places = active && !active.note ? usedIn(active.name) : [];
  const detail = active
    ? active.note
      ? active.note
      : places.length
        ? `used in ${places.join(" · ")}`
        : "part of my everyday toolkit"
    : null;

  return (
    <Tilt>
      <SpotlightCard className="flex h-full flex-col p-6 sm:p-7">
        {/* Big ghost number in the corner */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-2 -top-6 select-none text-[7rem] font-medium leading-none tracking-[-0.06em] text-fg opacity-[0.04] transition-[opacity,color] duration-500 group-hover/spot:text-accent group-hover/spot:opacity-[0.12]"
        >
          0{index + 1}
        </span>

        <div className="flex items-baseline justify-between gap-4">
          <h3 className="text-xl font-medium tracking-tight">{group.title}</h3>
          <span className="font-mono text-[11px] text-subtle">
            {String(group.items.length).padStart(2, "0")} items
          </span>
        </div>
        <p className="mt-2 text-sm leading-6 text-muted">{group.blurb}</p>

        <motion.ul
          className="mt-6 flex flex-wrap gap-2"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "0px 0px -8% 0px" }}
          variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.045, delayChildren: 0.2 } } }}
        >
          {group.items.map((skill) => {
            const on = active?.name === skill.name;
            return (
              <motion.li
                key={skill.name}
                variants={{
                  hidden: { opacity: 0, y: 14, scale: 0.85 },
                  visible: { opacity: 1, y: 0, scale: 1, transition: { type: "spring", stiffness: 320, damping: 22 } },
                }}
              >
                <motion.button
                  type="button"
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.95 }}
                  onMouseEnter={() => setActive(skill)}
                  onMouseLeave={() => setActive(null)}
                  onFocus={() => setActive(skill)}
                  onBlur={() => setActive(null)}
                  onClick={() => setActive(skill)}
                  className={`inline-flex min-h-10 items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-[color,background-color,border-color,box-shadow] duration-200 ${
                    on
                      ? "border-accent/60 bg-accent/10 text-fg shadow-[0_8px_24px_-10px_rgb(255_107_61/0.6)]"
                      : "border-line bg-ink-800/50 text-muted hover:text-fg"
                  }`}
                >
                  {skill.icon && (
                    <TechIcon
                      name={skill.icon}
                      className={`h-4 w-4 transition-[color,transform] duration-300 ${on ? "rotate-[-8deg] scale-110 text-accent" : "text-subtle"}`}
                    />
                  )}
                  {skill.name}
                </motion.button>
              </motion.li>
            );
          })}
        </motion.ul>

        <p aria-live="polite" className="relative mt-auto min-h-6 overflow-hidden pt-6 font-mono text-[11px] leading-5 text-subtle">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={active?.name ?? "hint"}
              className="block"
              initial={{ y: "100%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: "-100%", opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            >
              {active ? (
                <>
                  <span className="text-accent">{active.name}</span> → {detail}
                </>
              ) : (
                "Hover or tap a skill to see where I've used it"
              )}
            </motion.span>
          </AnimatePresence>
        </p>
      </SpotlightCard>
    </Tilt>
  );
}

export default function Skills() {
  return (
    <Section
      id="skills"
      index="02"
      label="Skills"
      title={
        <>
          A toolkit for the <Serif>entire</Serif> stack.
        </>
      }
      intro="Technologies I use to build modern, scalable applications — each one tied to real work, not a percentage bar."
    >
      <Marquee />
      <Stats />

      <RevealGroup className="grid gap-4 md:grid-cols-2 lg:grid-cols-6">
        {skillGroups.map((group, i) => (
          <RevealItem key={group.title} className={spans[i]}>
            <SkillCard group={group} index={i} />
          </RevealItem>
        ))}
      </RevealGroup>
    </Section>
  );
}
