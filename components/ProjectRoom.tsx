"use client";

import { AnimatePresence, motion, useSpring } from "framer-motion";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Check, Github, Lock, Plus } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { projects, type CaseStudy, type Diagram, type Group, type Project } from "../lib/content";
import { ease } from "../lib/motion";
import { Tag } from "./ui/Icons";

/* =====================================================================
   The project's room: what you see once you've walked through its door.
   Written as a case study, not a list of keywords: what it is and my part
   in it, the numbers, how the system fits together, then each big piece of
   work as Problem → What I built → How it works → Decisions → Result.
   ===================================================================== */

const pad = (n: number) => String(n).padStart(2, "0");

/** Fades in as it scrolls into view inside the room. */
function InView({ children, className = "", id }: { children: React.ReactNode; className?: string; id?: string }) {
  return (
    <motion.section
      id={id}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ duration: 0.8, ease }}
      className={`scroll-mt-24 ${className}`}
    >
      {children}
    </motion.section>
  );
}

function Heading({ kicker, title, intro }: { kicker: string; title: string; intro?: string }) {
  return (
    <div className="mb-8 grid gap-3 lg:grid-cols-12 lg:items-end">
      <div className="lg:col-span-7">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent">{kicker}</p>
        <h3 className="mt-3 text-balance text-3xl font-medium tracking-[-0.03em] sm:text-4xl">{title}</h3>
      </div>
      {intro && <p className="max-w-md text-pretty text-[15px] leading-7 text-muted lg:col-span-5 lg:justify-self-end">{intro}</p>}
    </div>
  );
}

const label = "font-mono text-[11px] uppercase tracking-[0.18em] text-subtle";

/* ---------------------------------------------------------------- */

function Stats({ stats, compact = false }: { stats: NonNullable<Project["stats"]>; compact?: boolean }) {
  return (
    <dl className={`grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line ${compact ? "" : stats.length % 3 === 0 ? "sm:grid-cols-3" : "lg:grid-cols-4"}`}>
      {stats.map((s) => (
        <div key={s.label} className="bg-ink-950 p-5 sm:p-6">
          <dt className="sr-only">{s.label}</dt>
          <dd>
            <span className="block text-3xl font-semibold tracking-[-0.04em] tabular-nums sm:text-4xl">{s.value}</span>
            <span className="mt-1.5 block text-sm leading-5 text-muted">{s.label}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}

/* ---------------------------------------------------------------- */

function Down() {
  return (
    <div aria-hidden="true" className="flex justify-center py-2 text-subtle">
      <span className="flex flex-col items-center">
        <span className="h-5 w-px bg-line-strong" />
        <ArrowDown size={14} className="-mt-1" />
      </span>
    </div>
  );
}

function Box({ name, note, strong = false }: { name: string; note: string; strong?: boolean }) {
  return (
    <div
      className={`rounded-xl border px-4 py-3 text-center ${
        strong ? "border-accent/50 bg-accent/[0.06]" : "border-line-strong bg-ink-900"
      }`}
    >
      <p className="text-[15px] font-medium tracking-tight">{name}</p>
      <p className="mt-0.5 text-xs leading-5 text-muted">{note}</p>
    </div>
  );
}

/** Who uses it → the apps → the API → what the API talks to. */
function SystemDiagram({ d }: { d: Diagram }) {
  return (
    <figure className="rounded-[1.75rem] border border-line bg-ink-900/60 p-5 sm:p-8">
      <ul className="flex flex-wrap justify-center gap-2" aria-label="Users">
        {d.users.map((u) => (
          <li key={u} className="rounded-full border border-line bg-ink-950 px-3 py-1 text-xs text-fg sm:text-sm">
            {u}
          </li>
        ))}
      </ul>
      <Down />
      <div className={`mx-auto grid max-w-2xl gap-3 ${d.clients.length > 1 ? "sm:grid-cols-2" : ""}`}>
        {d.clients.map((c) => (
          <Box key={c.name} {...c} />
        ))}
      </div>
      <Down />
      <div className="mx-auto max-w-2xl">
        <Box {...d.api} strong />
      </div>
      <Down />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {d.services.map((s) => (
          <Box key={s.name} {...s} />
        ))}
      </div>
      {d.footnote && <figcaption className="mt-5 text-center text-xs text-subtle">{d.footnote}</figcaption>}
    </figure>
  );
}

/* ---------------------------------------------------------------- */

function CaseStudyItem({
  cs,
  n,
  open,
  onToggle,
  color,
  anchor,
}: {
  cs: CaseStudy;
  n: number;
  open: boolean;
  onToggle: () => void;
  color: string;
  anchor: string;
}) {
  const bodyId = `cs-${cs.id}`;
  return (
    <li id={anchor} className={`scroll-mt-20 rounded-[1.5rem] border transition-colors duration-300 ${open ? "border-line-strong bg-ink-900" : "border-line hover:border-line-strong"}`}>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={bodyId}
        className="grid w-full grid-cols-[auto_1fr_auto] items-start gap-4 p-5 text-left sm:gap-6 sm:p-7"
      >
        <span className="mt-1 font-mono text-xs text-accent">{pad(n)}</span>
        <span className="min-w-0">
          <span className="block text-xl font-medium tracking-[-0.02em] sm:text-2xl">{cs.title}</span>
          <span className="mt-1.5 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-subtle">
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: color }} aria-hidden="true" />
            {cs.scope}
          </span>
        </span>
        <span
          aria-hidden="true"
          className={`mt-0.5 grid h-9 w-9 place-items-center rounded-full border border-line-strong transition-all duration-300 ${
            open ? "rotate-45 border-accent bg-accent text-ink-950" : "text-muted"
          }`}
        >
          <Plus size={16} />
        </span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={bodyId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.5, ease }}
            className="overflow-hidden"
          >
            <div className="space-y-9 border-t border-line px-5 pb-8 pt-7 sm:px-7 sm:pl-[4.6rem]">
              <div className="grid gap-6 md:grid-cols-2 md:gap-10">
                <div>
                  <p className={label}>The problem</p>
                  <p className="mt-2.5 text-pretty text-[15px] leading-7 text-fg/90">{cs.problem}</p>
                </div>
                <div>
                  <p className={label}>What I built</p>
                  <p className="mt-2.5 text-pretty text-[15px] leading-7 text-fg/90">{cs.built}</p>
                </div>
              </div>

              <div>
                <p className={label}>How it works</p>
                <ol className="mt-4 space-y-3">
                  {cs.flow.map((step, k) => (
                    <li key={k} className="flex gap-4 text-[15px] leading-7 text-fg/90">
                      <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border border-line-strong font-mono text-[11px] text-muted">
                        {k + 1}
                      </span>
                      <span className="text-pretty">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              {cs.decisions && cs.decisions.length > 0 && (
                <div>
                  <p className={label}>Engineering decisions</p>
                  <ul className="mt-4 grid gap-3 md:grid-cols-2">
                    {cs.decisions.map((d) => (
                      <li key={d} className="flex gap-3 rounded-xl border border-line bg-ink-950/60 p-4 text-sm leading-6 text-fg/90">
                        <Check size={15} className="mt-1 shrink-0 text-accent" aria-hidden="true" />
                        <span className="text-pretty">{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {cs.challenges && cs.challenges.length > 0 && (
                <div>
                  <p className={label}>Challenges → how I solved them</p>
                  <ul className="mt-4 divide-y divide-line overflow-hidden rounded-xl border border-line">
                    {cs.challenges.map((c) => (
                      <li key={c.problem} className="grid gap-2 p-4 text-sm leading-6 md:grid-cols-[1fr_auto_1.4fr] md:items-start md:gap-4">
                        <span className="text-muted">{c.problem}</span>
                        <ArrowRight size={15} className="mt-1 hidden text-accent md:block" aria-hidden="true" />
                        <span className="text-pretty text-fg/90">{c.solution}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {cs.result && (
                <div className="rounded-xl border-l-2 border-accent bg-accent/[0.06] px-5 py-4">
                  <p className={label}>Result</p>
                  <p className="mt-1.5 text-pretty text-[15px] leading-7 text-fg">{cs.result}</p>
                </div>
              )}

              <ul className="flex flex-wrap gap-2" aria-label="Technologies">
                {cs.tech.map((t) => (
                  <li key={t}>
                    <Tag>{t}</Tag>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}

function CaseStudies({
  items,
  color,
  open,
  onToggle,
  anchor,
}: {
  items: CaseStudy[];
  color: string;
  open: Set<string>;
  onToggle: (id: string) => void;
  anchor: (id: string) => string;
}) {
  return (
    <ol className="space-y-3">
      {items.map((cs, k) => (
        <CaseStudyItem
          key={cs.id}
          cs={cs}
          n={k + 1}
          open={open.has(cs.id)}
          onToggle={() => onToggle(cs.id)}
          color={color}
          anchor={anchor(cs.id)}
        />
      ))}
    </ol>
  );
}

/* ---------------------------------------------------------------- */

function GroupGrid({ groups, cols = "md:grid-cols-2" }: { groups: Group[]; cols?: string }) {
  return (
    <div className={`grid gap-4 ${cols}`}>
      {groups.map((g) => (
        <div key={g.title} className="rounded-2xl border border-line bg-ink-900/60 p-6">
          <h4 className="text-lg font-medium tracking-tight">{g.title}</h4>
          <ul className="mt-4 space-y-2.5">
            {g.items.map((it) => (
              <li key={it} className="flex gap-3 text-sm leading-6 text-muted">
                <span aria-hidden="true" className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-accent" />
                <span className="text-pretty">{it}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

function StackTable({ groups }: { groups: Group[] }) {
  return (
    <dl className="divide-y divide-line border-y border-line">
      {groups.map((g) => (
        <div key={g.title} className="grid gap-3 py-4 sm:grid-cols-[11rem_1fr] sm:items-baseline">
          <dt className={label}>{g.title}</dt>
          <dd className="flex flex-wrap gap-2">
            {g.items.map((t) => (
              <Tag key={t}>{t}</Tag>
            ))}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/* ---------------------------------------------------------------- */

function Links({ project }: { project: Project }) {
  if (!project.links.live && !project.links.github && !project.note) return null;
  return (
    <div className="flex flex-wrap items-center gap-3">
      {project.links.live && (
        <a
          href={project.links.live}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-11 items-center gap-2 rounded-full bg-fg px-5 text-sm font-medium text-ink-950 transition-colors hover:bg-accent"
        >
          Live demo
          <ArrowUpRight size={15} aria-hidden="true" />
        </a>
      )}
      {project.links.github && (
        <a
          href={project.links.github}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-11 items-center gap-2 rounded-full border border-line-strong px-5 text-sm font-medium transition-colors hover:bg-tint/[0.04]"
        >
          <Github size={15} aria-hidden="true" />
          Source code
        </a>
      )}
      {project.note && (
        <p className="inline-flex items-center gap-2 text-sm text-subtle">
          <Lock size={14} aria-hidden="true" />
          {project.note}
        </p>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- */

export default function ProjectRoom({
  index,
  color,
  onBack,
  leaving,
}: {
  index: number;
  color: string;
  onBack: () => void;
  leaving: boolean;
}) {
  const project = projects[index];
  const backRef = useRef<HTMLButtonElement>(null);
  const deviceRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const rx = useSpring(0, { stiffness: 120, damping: 18 });
  const ry = useSpring(0, { stiffness: 120, damping: 18 });
  const sid = (s: string) => `${project.id}-${s}`;

  const onBackRef = useRef(onBack);
  useEffect(() => {
    onBackRef.current = onBack;
  });
  useEffect(() => {
    backRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onBackRef.current();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const float = (k: number) => ({
    initial: { opacity: 0, y: 40 },
    animate: leaving ? { opacity: 0, y: 24 } : { opacity: 1, y: 0 },
    transition: leaving ? { duration: 0.35, ease } : { duration: 0.9, ease, delay: 0.25 + k * 0.09 },
  });

  const nav = [
    { id: "overview", label: "Overview", on: true },
    { id: "architecture", label: "Architecture", on: !!project.diagram },
    { id: "case-studies", label: project.caseStudies && project.caseStudies.length > 1 ? "Case studies" : "How it works", on: !!project.caseStudies?.length },
    { id: "engineering", label: "Engineering", on: !!project.engineering?.length },
    { id: "modules", label: "Other modules", on: !!project.modules?.length },
    { id: "stack", label: "Stack", on: true },
    { id: "next", label: "What's next", on: !!project.next?.length },
  ].filter((n) => n.on);

  const cases = project.caseStudies ?? [];
  const anchor = (id: string) => `case-${project.id}-${id}`;
  const [openCases, setOpenCases] = useState<Set<string>>(() => new Set(cases.slice(0, 1).map((c) => c.id)));
  const toggleCase = (id: string) =>
    setOpenCases((cur) => {
      const next = new Set(cur);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  /** "Read in detail": open that case study and bring it into view. */
  const readCase = (id: string) => {
    setOpenCases((cur) => new Set(cur).add(id));
    window.setTimeout(() => document.getElementById(anchor(id))?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
  };

  const jump = (id: string) => document.getElementById(sid(id))?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={`${project.title} — project`}
      className="fixed inset-0 z-[90] bg-[var(--room)]"
      initial={{ opacity: 1 }}
      animate={{ opacity: leaving ? 0 : 1 }}
      transition={{ duration: 0.36, delay: leaving ? 0.5 : 0 }}
    >
      <motion.div
        ref={scrollerRef}
        data-lenis-prevent
        className="absolute inset-0 overflow-y-auto overscroll-contain bg-ink-950 sm:inset-2 sm:rounded-[2rem] sm:border sm:border-line"
        initial={{ opacity: 0 }}
        animate={{ opacity: leaving ? 0 : 1 }}
        transition={{ duration: leaving ? 0.4 : 0.7, ease: "easeOut" }}
      >
        <div className="mx-auto max-w-6xl px-5 pb-32 pt-10 sm:px-10 sm:pt-16">
          {/* ===== header ===== */}
          <motion.p {...float(0)} className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-subtle">
            <span className="h-2 w-2 rounded-full" style={{ background: color }} aria-hidden="true" />
            Project {pad(index + 1)} / {pad(projects.length)}
            <span className="text-line-strong">·</span>
            <span className="truncate">{project.context}</span>
          </motion.p>
          <motion.h2
            {...float(1)}
            className="mt-5 text-balance text-[clamp(2.6rem,7.5vw,6rem)] font-semibold leading-[0.95] tracking-[-0.05em]"
          >
            {project.title}
          </motion.h2>
          {project.status && (
            <motion.p
              {...float(1)}
              className="mt-5 inline-flex items-center gap-2 rounded-full border border-line-strong bg-ink-900/70 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-muted"
            >
              <span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-[#4ade80]" aria-hidden="true" />
              {project.status}
            </motion.p>
          )}
          <motion.p {...float(2)} className="mt-6 max-w-3xl text-pretty text-lg leading-8 text-fg/90">
            {project.description}
          </motion.p>
          <motion.p {...float(2)} className="mt-4 max-w-3xl text-sm leading-6 text-muted">
            <span className={`${label} mr-2`}>My role</span>
            {project.role}
          </motion.p>
          <motion.div {...float(3)} className="mt-7">
            <Links project={project} />
          </motion.div>
        </div>

        {/* ===== in-room navigation ===== */}
        {nav.length > 2 && (
          <nav
            aria-label={`${project.title} sections`}
            className="sticky top-0 z-10 -mt-24 mb-2 border-y border-line bg-ink-950/85 backdrop-blur-md"
          >
            <ul className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-5 py-2.5 [scrollbar-width:none] sm:px-10">
              {nav.map((n) => (
                <li key={n.id} className="shrink-0">
                  <button
                    type="button"
                    onClick={() => jump(n.id)}
                    className="rounded-full px-3.5 py-1.5 text-[13px] text-muted transition-colors hover:bg-tint/[0.06] hover:text-fg"
                  >
                    {n.label}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        )}

        <div className="mx-auto max-w-6xl space-y-24 px-5 pb-40 pt-12 sm:px-10 sm:space-y-28">
          {/* ===== overview: the screenshot and the numbers, then every piece of work in short ===== */}
          <InView id={sid("overview")}>
            <div className={`grid items-start gap-8 lg:gap-10 ${project.stats ? "lg:grid-cols-12" : ""}`}>
              {/* a browser window that leans toward the pointer; the image keeps its own shape, so nothing is cropped */}
              <div
                className={`[perspective:1400px] ${project.stats ? "lg:col-span-7" : "mx-auto w-full max-w-3xl"}`}
                onPointerMove={(e) => {
                  const r = deviceRef.current?.getBoundingClientRect();
                  if (!r || e.pointerType !== "mouse") return;
                  ry.set(((e.clientX - r.left) / r.width - 0.5) * 10);
                  rx.set(-((e.clientY - r.top) / r.height - 0.5) * 8);
                }}
                onPointerLeave={() => {
                  rx.set(0);
                  ry.set(0);
                }}
              >
                <motion.div
                  ref={deviceRef}
                  style={{ rotateX: rx, rotateY: ry }}
                  className="overflow-hidden rounded-2xl border border-line-strong bg-ink-950 shadow-2xl shadow-black/40"
                >
                  <div className="flex items-center gap-2 border-b border-line px-4 py-3">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
                    <span className="mx-auto truncate rounded-md bg-tint/[0.05] px-3 py-1 font-mono text-[11px] text-subtle">
                      {project.frameLabel}
                    </span>
                  </div>
                  <Image
                    src={project.image}
                    alt={project.imageAlt}
                    sizes="(min-width: 1024px) 640px, 100vw"
                    className="block h-auto w-full"
                  />
                </motion.div>
              </div>

              {project.stats && (
                <div className="lg:col-span-5">
                  <p className={`${label} mb-4`}>At a glance</p>
                  <Stats stats={project.stats} compact />
                </div>
              )}
            </div>

            {cases.length > 0 && (
              <div className="mt-14">
                <p className={label}>In short</p>
                <ol className="mt-5 grid gap-4 md:grid-cols-2">
                  {cases.map((cs, k) => (
                    <li
                      key={cs.id}
                      className="flex flex-col rounded-2xl border border-line bg-ink-900/60 p-6 transition-colors duration-300 hover:border-line-strong md:[&:last-child:nth-child(odd)]:col-span-2"
                    >
                      <div className="flex items-baseline gap-3">
                        <span className="font-mono text-xs text-accent">{pad(k + 1)}</span>
                        <h4 className="text-lg font-medium leading-snug tracking-[-0.01em]">{cs.title}</h4>
                      </div>
                      <p className="mt-3 flex-1 text-pretty text-[15px] leading-7 text-muted">{cs.summary}</p>
                      <button
                        type="button"
                        onClick={() => readCase(cs.id)}
                        className="mt-5 inline-flex items-center gap-1.5 self-start rounded-full border border-line-strong px-4 py-2 text-[13px] font-medium text-fg transition-colors hover:border-accent hover:text-accent"
                      >
                        Read in detail
                        <ArrowDown size={14} aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </InView>

          {project.diagram && (
            <InView id={sid("architecture")}>
              <Heading
                kicker="Architecture"
                title="How the system fits together"
                intro="Who uses it, the apps they use, the API in the middle and everything it talks to."
              />
              <SystemDiagram d={project.diagram} />
            </InView>
          )}

          {project.caseStudies && project.caseStudies.length > 0 && (
            <InView id={sid("case-studies")}>
              <Heading
                kicker={project.caseStudies.length > 1 ? "Case studies" : "How it works"}
                title={project.caseStudies.length > 1 ? "The work, one piece at a time" : "What I built"}
                intro={
                  project.caseStudies.length > 1
                    ? "Each one: the problem, what I built, how it works, the decisions behind it and the result. Open any of them."
                    : undefined
                }
              />
              <CaseStudies items={cases} color={color} open={openCases} onToggle={toggleCase} anchor={anchor} />
            </InView>
          )}

          {project.engineering && (
            <InView id={sid("engineering")}>
              <Heading
                kicker="Engineering"
                title="Built to scale, survive failure and be debugged"
                intro="The patterns that run through every feature above."
              />
              <GroupGrid groups={project.engineering} cols={project.engineering.length === 3 ? "md:grid-cols-3" : "md:grid-cols-2"} />
            </InView>
          )}

          {project.modules && (
            <InView id={sid("modules")}>
              <Heading kicker="Also built" title="Other modules I delivered" />
              <GroupGrid groups={project.modules} cols="md:grid-cols-2 lg:grid-cols-3" />
            </InView>
          )}

          <InView id={sid("stack")}>
            <Heading kicker="Stack" title="Tools I used" />
            {project.stack ? (
              <StackTable groups={project.stack} />
            ) : (
              <ul className="flex flex-wrap gap-2">
                {project.tech.map((t) => (
                  <li key={t}>
                    <Tag>{t}</Tag>
                  </li>
                ))}
              </ul>
            )}
          </InView>

          {project.next && (
            <InView id={sid("next")}>
              <Heading kicker="Roadmap" title="What's next" intro="What I'd build next, in order of what matters most to the business." />
              <ol className="grid gap-3 md:grid-cols-2">
                {project.next.map((n, k) => (
                  <li key={n} className="flex gap-4 rounded-2xl border border-line p-5 text-[15px] leading-7 text-fg/90">
                    <span className="font-mono text-xs leading-7 text-accent">{pad(k + 1)}</span>
                    <span className="text-pretty">{n}</span>
                  </li>
                ))}
              </ol>
            </InView>
          )}

          <InView className="flex flex-col items-start gap-6 border-t border-line pt-10 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-md text-pretty text-lg leading-7">Want something like this built for your team or product?</p>
            <a
              href="#contact"
              onClick={onBack}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-accent px-5 text-sm font-medium text-ink-950 transition-colors hover:bg-fg"
            >
              Let&apos;s talk
              <ArrowRight size={15} aria-hidden="true" />
            </a>
          </InView>
        </div>

        <motion.button
          ref={backRef}
          type="button"
          onClick={onBack}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: leaving ? 0 : 1, y: 0 }}
          transition={{ duration: 0.5, ease, delay: leaving ? 0 : 0.6 }}
          className="fixed bottom-5 left-5 z-20 inline-flex h-12 items-center gap-2 rounded-full border border-line-strong bg-ink-900/85 px-5 text-sm font-medium text-fg shadow-lg backdrop-blur-xl transition-colors hover:bg-ink-800 sm:bottom-8 sm:left-8"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Back to the doors
        </motion.button>
      </motion.div>
    </motion.div>
  );
}
