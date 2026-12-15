"use client";

import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { Check, Cloud, Database, Network, Sparkles, type LucideIcon } from "lucide-react";
import { useRef } from "react";
import { learning, type LearningItem, type LearningStatus } from "../lib/content";
import { Tag } from "./ui/Icons";
import { Section, Serif } from "./ui/Section";

const icons: LucideIcon[] = [Network, Database, Cloud, Sparkles];
/** One glow colour per card, same family as the story section's ambient colours. */
const glows = ["#ff6b3d", "#a78bfa", "#22d3ee", "#4ade80"];

function StatusPill({ status }: { status: LearningStatus }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-line bg-ink-950/60 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-muted backdrop-blur">
      {status === "In progress" && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" aria-hidden="true" />}
      {status === "Completed" && <Check size={12} className="text-accent" aria-hidden="true" />}
      {status === "Self-taught" && <span className="h-1.5 w-1.5 rounded-full bg-muted" aria-hidden="true" />}
      {status}
    </span>
  );
}

/**
 * Animated emblem that tells the status at a glance:
 * a ring that draws itself shut (completed), a ring still turning (in progress),
 * or dots orbiting on their own (self-taught).
 */
function Emblem({ status, Icon, color }: { status: LearningStatus; Icon: LucideIcon; color: string }) {
  const reduced = useReducedMotion();
  const spin = reduced ? undefined : { rotate: 360 };

  return (
    <div aria-hidden="true" className="relative grid aspect-square w-20 place-items-center sm:w-32 lg:w-52">
      <div className="absolute inset-[18%] rounded-full blur-2xl" style={{ background: color, opacity: 0.18 }} />
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full -rotate-90">
        <circle cx="50" cy="50" r="44" fill="none" stroke="currentColor" strokeWidth="1" className="text-line-strong" />
        {status === "Completed" && (
          <motion.circle
            cx="50"
            cy="50"
            r="44"
            fill="none"
            stroke={color}
            strokeWidth="2.5"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.8, ease: [0.65, 0, 0.35, 1], delay: 0.2 }}
          />
        )}
      </svg>

      {status === "In progress" && (
        <motion.svg
          viewBox="0 0 100 100"
          className="absolute inset-0 h-full w-full"
          animate={spin}
          transition={{ duration: 3.2, ease: "linear", repeat: Infinity }}
        >
          <circle
            cx="50"
            cy="50"
            r="44"
            fill="none"
            stroke={color}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray="90 190"
          />
        </motion.svg>
      )}

      {status === "Self-taught" &&
        [0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="absolute inset-0"
            initial={{ rotate: i * 120 }}
            animate={reduced ? undefined : { rotate: i * 120 + 360 }}
            transition={{ duration: 7 + i * 2, ease: "linear", repeat: Infinity }}
          >
            <span
              className="absolute left-1/2 top-[6%] h-2 w-2 -translate-x-1/2 rounded-full"
              style={{ background: color, boxShadow: `0 0 12px ${color}` }}
            />
          </motion.span>
        ))}

      <motion.span
        className="relative grid h-10 w-10 place-items-center rounded-xl border border-line bg-ink-800/80 sm:h-14 sm:w-14 lg:h-16 lg:w-16 lg:rounded-2xl"
        style={{ color }}
        initial={{ scale: 0.5, rotate: -20, opacity: 0 }}
        whileInView={{ scale: 1, rotate: 0, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ type: "spring", stiffness: 200, damping: 14, delay: 0.3 }}
      >
        <Icon size={24} />
        {status === "Completed" && (
          <motion.span
            className="absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full text-ink-950"
            style={{ background: color }}
            initial={{ scale: 0 }}
            whileInView={{ scale: 1 }}
            viewport={{ once: true }}
            transition={{ type: "spring", stiffness: 300, damping: 15, delay: 1.9 }}
          >
            <Check size={14} strokeWidth={3} />
          </motion.span>
        )}
      </motion.span>
    </div>
  );
}

/** One sticky card. Cards further down slide over it, and it shrinks back into the pile. */
function StackCard({
  item,
  index,
  total,
  progress,
}: {
  item: LearningItem;
  index: number;
  total: number;
  progress: MotionValue<number>;
}) {
  const Icon = icons[index % icons.length];
  const color = glows[index % glows.length];
  const start = index / total;
  const scale = useTransform(progress, [start, 1], [1, 1 - (total - 1 - index) * 0.045]);
  const shade = useTransform(progress, [start, 1], [0, (total - 1 - index) * 0.14]);

  return (
    <li className="sticky h-[78svh] sm:h-[72svh]" style={{ top: `calc(6.5rem + ${index * 22}px)` }}>
      <motion.article
        style={{ scale, transformOrigin: "50% 0%" }}
        initial={{ opacity: 0, y: 60 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "0px 0px -10% 0px" }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className="relative overflow-hidden rounded-[1.75rem] border border-line bg-ink-900 shadow-[0_-20px_60px_-30px_rgb(0_0_0/0.6)]"
      >
        {/* Coloured wash from one corner */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full blur-[90px]"
          style={{ background: color, opacity: 0.12 }}
        />

        <div className="relative grid gap-5 p-6 sm:p-10 lg:grid-cols-12 lg:items-center lg:gap-10 lg:p-14">
          <div className="lg:col-span-8">
            <div className="flex flex-wrap items-center gap-4">
              <span className="font-mono text-xs text-subtle">
                <span style={{ color }}>{String(index + 1).padStart(2, "0")}</span> / {String(total).padStart(2, "0")}
              </span>
              <StatusPill status={item.status} />
            </div>
            <h3 className="mt-6 text-[clamp(2rem,5vw,4rem)] font-medium leading-[0.98] tracking-[-0.045em] sm:mt-8">
              {item.title}
            </h3>
            <p className="mt-4 max-w-xl text-pretty text-[15px] leading-7 text-muted sm:mt-5 sm:text-base">{item.text}</p>
            <motion.ul
              className="mt-6 flex flex-wrap gap-2 sm:mt-8"
              aria-label={`${item.title} topics`}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.06, delayChildren: 0.4 } } }}
            >
              {item.topics.map((topic) => (
                <motion.li
                  key={topic}
                  variants={{ hidden: { opacity: 0, x: -10 }, visible: { opacity: 1, x: 0 } }}
                >
                  <Tag>{topic}</Tag>
                </motion.li>
              ))}
            </motion.ul>
          </div>

          <div className="order-first lg:order-none lg:col-span-4 lg:flex lg:justify-end">
            <Emblem status={item.status} Icon={Icon} color={color} />
          </div>
        </div>

        {/* Darkens as the card sinks into the pile */}
        <motion.div aria-hidden="true" style={{ opacity: shade }} className="pointer-events-none absolute inset-0 bg-ink-950" />
      </motion.article>
    </li>
  );
}

export default function Learning() {
  const listRef = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: listRef, offset: ["start start", "end end"] });

  return (
    <Section
      id="learning"
      index="06"
      label="Learning"
      title={
        <>
          Always <Serif>learning.</Serif>
        </>
      }
      intro="What I'm studying beyond my day-to-day work — finished courses, self-taught skills and what's in progress right now."
    >
      <ol ref={listRef} className="relative">
        {learning.map((item, i) => (
          <StackCard key={item.title} item={item} index={i} total={learning.length} progress={scrollYProgress} />
        ))}
      </ol>
    </Section>
  );
}
