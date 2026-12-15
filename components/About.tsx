import { Code2, Database, Rocket, Server } from "lucide-react";
import { about } from "../lib/content";
import HeroVisual from "./HeroVisual";
import { Reveal } from "./ui/Reveal";
import { Section, Serif } from "./ui/Section";

const focusIcons = [Code2, Server, Database, Rocket];

export default function About() {
  return (
    <Section
      id="about"
      index="01"
      label="About"
      title={
        <>
          Engineer by training, <Serif>builder</Serif> by habit.
        </>
      }
      intro={about.lead}
    >
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
        {/* ===== The Stack (3D) ===== */}
        <Reveal className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <HeroVisual />
          </div>
        </Reveal>

        {/* ===== Story ===== */}
        <div className="lg:col-span-7 lg:pl-6">
          <Reveal>
            {about.paragraphs.map((text, i) => (
              <p
                key={i}
                className={
                  i === 0
                    ? "text-pretty text-xl leading-relaxed tracking-tight text-fg sm:text-2xl"
                    : "mt-5 text-pretty text-base leading-7 text-muted"
                }
              >
                {text}
              </p>
            ))}
          </Reveal>

          <Reveal delay={0.1}>
            <dl className="mt-12 grid border-t border-line sm:grid-cols-2">
              {about.facts.map((fact) => (
                <div key={fact.label} className="border-b border-line py-5 sm:odd:pr-6 sm:even:border-l sm:even:pl-6">
                  <dt className="font-mono text-[11px] uppercase tracking-[0.18em] text-subtle">{fact.label}</dt>
                  <dd className="mt-2 text-[15px] text-fg">{fact.value}</dd>
                </div>
              ))}
            </dl>
          </Reveal>

          <Reveal delay={0.15} className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2">
            {about.focus.map((item, i) => {
              const Icon = focusIcons[i];
              return (
                <div key={item.title} className="bg-ink-950 p-6 transition-colors duration-300 hover:bg-ink-900">
                  <Icon size={20} className="text-accent" aria-hidden="true" />
                  <h3 className="mt-5 text-lg font-medium tracking-tight">{item.title}</h3>
                  <p className="mt-1.5 text-sm leading-6 text-muted">{item.text}</p>
                </div>
              );
            })}
          </Reveal>
        </div>
      </div>
    </Section>
  );
}
