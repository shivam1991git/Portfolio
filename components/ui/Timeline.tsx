"use client";

import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { History, Plus } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import type { TimelineEntry } from "../../lib/content";
import { ease } from "../../lib/motion";
import { ClockTunnel } from "./ClockTunnel";
import { Tag } from "./Icons";

function TimelineItem({ entry, active }: { entry: TimelineEntry; active: boolean }) {
  const [open, setOpen] = useState(false);
  const detailsId = useId();

  return (
    <li
      className={`relative pb-24 transition-opacity duration-500 last:pb-0 sm:pb-28 ${active ? "opacity-100" : "opacity-35"}`}
    >
      <p className="font-mono text-xs uppercase tracking-[0.16em] text-subtle">{entry.duration}</p>
      <h3 className="mt-3 text-balance text-3xl font-medium tracking-[-0.03em] sm:text-4xl">{entry.title}</h3>
      <p className="mt-2 text-base text-muted sm:text-lg">
        {entry.org}
        {entry.location && <span className="text-subtle"> · {entry.location}</span>}
        {entry.current && (
          <span className="ml-3 inline-flex translate-y-[-2px] rounded-full border border-accent/40 bg-accent/10 px-2.5 py-0.5 align-middle font-mono text-[10px] uppercase tracking-[0.16em] text-accent">
            Current
          </span>
        )}
      </p>

      {(entry.badges || entry.stack) && (
        <ul className="mt-5 flex flex-wrap gap-2">
          {entry.badges?.map((b) => (
            <li key={b} className="rounded-full bg-tint/[0.06] px-3 py-1 text-xs text-fg">
              {b}
            </li>
          ))}
          {entry.stack?.map((s) => (
            <li key={s}>
              <Tag>{s}</Tag>
            </li>
          ))}
        </ul>
      )}

      <ul className="mt-6 space-y-2.5">
        {entry.highlights.map((h) => (
          <li key={h} className="flex gap-3 text-[15px] leading-7 text-fg/90 sm:text-base">
            <span aria-hidden="true" className="text-subtle">
              –
            </span>
            {h}
          </li>
        ))}
      </ul>

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={detailsId}
        className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm text-muted transition-colors hover:text-fg"
      >
        <Plus size={15} aria-hidden="true" className={`transition-transform duration-300 ${open ? "rotate-45 text-accent" : ""}`} />
        {open ? `Hide ${entry.detailsLabel.toLowerCase()}` : `${entry.detailsLabel} (${entry.details.length})`}
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={detailsId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.45, ease }}
            className="overflow-hidden"
          >
            <ul className="mt-2 space-y-2.5 border-l border-line pl-5">
              {entry.details.map((d) => (
                <li key={d} className="text-sm leading-6 text-muted">
                  {d}
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}

const startYear = (duration: string) => duration.match(/\d{4}/)?.[0] ?? "";

/** An odometer: each digit rolls to its new value. */
function RollingYear({ year }: { year: string }) {
  return (
    <span className="flex overflow-hidden leading-none" aria-hidden="true">
      {year.split("").map((ch, k) => {
        const d = Number(ch);
        return (
          <span key={k} className="relative block h-[1em] overflow-hidden">
            <motion.span
              className="flex flex-col"
              initial={false}
              animate={{ y: `${-d * 10}%` }}
              transition={{ type: "spring", stiffness: 70, damping: 16, delay: k * 0.05 }}
            >
              {Array.from({ length: 10 }, (_, n) => (
                <span key={n} className="block h-[1em] tabular-nums">
                  {n}
                </span>
              ))}
            </motion.span>
          </span>
        );
      })}
    </span>
  );
}

/** The light in the corners takes each chapter's colour. */
const AMBIENT = ["#ff6b3d", "#a78bfa", "#22d3ee", "#f59e0b", "#4ade80"];

type StoryProps = {
  id: string;
  index: string;
  label: string;
  title: React.ReactNode;
  intro?: string;
  entries: TimelineEntry[];
};

/**
 * "Back in time" story section. On large screens the left column stays put
 * (heading, a huge rolling year, the dates and a rewind meter) while the
 * chapters scroll past on the right; the chapter in the middle of the screen
 * is the lit one. A tunnel of clock dials turns back behind the year, and
 * the light in the corners changes colour with every chapter.
 */
export function StorySection({ id, index, label, title, intro, entries }: StoryProps) {
  const ref = useRef<HTMLOListElement>(null);
  const yearRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start center", "end center"] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  // which chapter has reached the middle of the screen
  useEffect(() => {
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const items = ref.current?.querySelectorAll<HTMLLIElement>(":scope > li");
        if (!items?.length) return;
        const mid = window.innerHeight / 2;
        let next = 0;
        items.forEach((el, k) => {
          if (el.getBoundingClientRect().top <= mid + 40) next = k;
        });
        setActive((cur) => (cur === next ? cur : next));
      });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const entry = entries[active] ?? entries[0];
  const pad = (n: number) => String(n).padStart(2, "0");
  const year = startYear(entry.duration);
  const hue = AMBIENT[active % AMBIENT.length];
  const hue2 = AMBIENT[(active + 2) % AMBIENT.length];

  return (
    <section id={id} aria-labelledby={`${id}-title`} className="relative isolate py-24 sm:py-32">
      {/* ===== ambient light in the corners ===== */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-20 overflow-hidden">
        <div className="sticky top-0 h-[100svh] w-full">
          <motion.div
            className="absolute -left-[18%] -top-[20%] h-[65vmax] w-[65vmax] rounded-full opacity-[0.13] blur-[130px]"
            animate={{ backgroundColor: hue }}
            transition={{ duration: 1.2, ease }}
          />
          <motion.div
            className="absolute -bottom-[25%] -right-[18%] h-[60vmax] w-[60vmax] rounded-full opacity-[0.1] blur-[130px]"
            animate={{ backgroundColor: hue2 }}
            transition={{ duration: 1.2, ease }}
          />
        </div>
      </div>

      {/* ===== clock tunnel, pinned behind the whole story ===== */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,transparent,black_10%,black_90%,transparent)]"
      >
        <div className="sticky top-0 h-[100svh] w-full">
          <ClockTunnel progress={progress} chapters={entries.length} anchor={yearRef} className="h-full w-full" />
        </div>
      </div>

      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8 lg:grid lg:grid-cols-12 lg:gap-12">
        {/* ===== the clock column ===== */}
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-0 lg:flex lg:h-[100svh] lg:flex-col lg:justify-center">
            <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-subtle">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
              <span className="text-accent">{index}</span>
              <span className="text-line-strong">/</span>
              {label}
            </p>
            <h2
              id={`${id}-title`}
              className="mt-4 text-balance text-4xl font-semibold leading-[1.02] tracking-[-0.04em] sm:text-5xl"
            >
              {title}
            </h2>
            {intro && <p className="mt-4 max-w-md text-pretty text-[15px] leading-7 text-muted lg:hidden">{intro}</p>}

            <div className="hidden lg:block">
              <div
                ref={yearRef}
                className="mt-6 w-fit text-[clamp(6rem,10.5vw,10rem)] font-semibold leading-none tracking-[-0.06em] text-fg"
              >
                <RollingYear year={year} />
              </div>
              <AnimatePresence mode="wait" initial={false}>
                <motion.p
                  key={entry.duration + entry.title}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.3, ease }}
                  className="mt-6 font-mono text-xs uppercase tracking-[0.16em] text-muted"
                >
                  {entry.duration}
                </motion.p>
              </AnimatePresence>

              {/* rewind meter */}
              <div className="mt-6 flex items-center gap-3 text-sm">
                <History size={17} className="text-muted" aria-hidden="true" />
                <span className="font-mono font-semibold tabular-nums text-fg">{pad(active + 1)}</span>
                <span className="font-mono text-subtle">/ {pad(entries.length)}</span>
                <span className="relative ml-3 h-[2px] w-44 overflow-hidden rounded-full bg-line-strong">
                  <motion.span className="absolute inset-0 origin-left bg-fg" style={{ scaleX: progress }} />
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* ===== the chapters ===== */}
        <div className="mt-12 lg:col-span-7 lg:mt-0">
          {/* small screens: the year rides along in a sticky bar */}
          <div className="sticky top-[4.6rem] z-20 -mx-5 mb-12 flex items-center gap-4 border-y border-line bg-ink-950/75 px-5 py-3 backdrop-blur-md sm:-mx-8 sm:px-8 lg:hidden">
            <span className="text-5xl font-semibold leading-none tracking-[-0.05em] text-fg">
              <RollingYear year={year} />
            </span>
            <span className="min-w-0">
              <span className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.2em] text-subtle">
                <History size={12} aria-hidden="true" />
                <span className="text-fg">{pad(active + 1)}</span> / {pad(entries.length)}
              </span>
              <span className="mt-0.5 block truncate font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
                {entry.duration}
              </span>
            </span>
          </div>

          <ol ref={ref} className="lg:py-[32vh]">
            {entries.map((e, k) => (
              <TimelineItem key={e.title} entry={e} active={k === active} />
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
