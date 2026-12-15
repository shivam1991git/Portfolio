"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, Copy, Mail, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { profile } from "../lib/content";
import { ease } from "../lib/motion";
import { lockScroll } from "../lib/scroll";

/* =====================================================================
   Contact questionnaire
   One question at a time with a "1 of 5" progress bar. Picking a choice
   with the mouse moves straight on; keyboard users go on with Enter.
   There is no backend, so the last step writes everything into an email
   (mailto:) for the visitor to send, with a copy button as a fallback.
   ===================================================================== */

type Currency = "INR" | "USD" | "GBP";

const BUDGETS: Record<Currency, string[]> = {
  INR: ["Under ₹50,000", "₹50,000 – ₹2 lakh", "₹2 – ₹5 lakh", "₹5 lakh or more"],
  USD: ["Under $1,000", "$1,000 – $3,000", "$3,000 – $8,000", "$8,000 or more"],
  GBP: ["Under £800", "£800 – £2,500", "£2,500 – £6,500", "£6,500 or more"],
};

const QUESTIONS = [
  {
    name: "need",
    legend: "What brings you here?",
    options: ["Full-time role", "Freelance project", "Contract / part-time", "Collaboration"],
  },
  { name: "budget", legend: "What's the budget or salary range?", options: [] as string[] },
  {
    name: "timeline",
    legend: "When would you like to start?",
    options: ["Right away", "Within a month", "In 1–3 months", "Just exploring"],
  },
  {
    name: "client",
    legend: "Who is this for?",
    options: ["Startup", "Established company", "Agency", "Personal project"],
  },
] as const;

const STEPS = QUESTIONS.length + 1;

type Answers = { need: string; budget: string; timeline: string; client: string; name: string; email: string; details: string };
const empty: Answers = { need: "", budget: "", timeline: "", client: "", name: "", email: "", details: "" };

function defaultCurrency(): Currency {
  try {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    if (/Calcutta|Kolkata/.test(zone)) return "INR";
    if (/^Europe\/(London|Belfast|Guernsey|Jersey|Isle_of_Man)/.test(zone)) return "GBP";
  } catch {
    /* fall through */
  }
  return "USD";
}

export default function ContactWizard({ open, onClose }: { open: boolean; onClose: () => void }) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const viaMouse = useRef(false);
  const [step, setStep] = useState(1);
  const [answers, setAnswers] = useState<Answers>(empty);
  const [currency, setCurrency] = useState<Currency>("USD");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [copied, setCopied] = useState(false);

  // fresh form, lock the page, trap focus, close on Escape
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    /* eslint-disable react-hooks/set-state-in-effect -- reset each time the dialog opens */
    setStep(1);
    setAnswers(empty);
    setError("");
    setSent(false);
    setCurrency(defaultCurrency());
    /* eslint-enable react-hooks/set-state-in-effect */
    lockScroll(true);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key !== "Tab" || !dialogRef.current) return;
      const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), input:not([disabled]), textarea, a[href], [tabindex]:not([tabindex="-1"])'
      );
      const visible = Array.from(focusable).filter((el) => el.offsetParent !== null);
      const first = visible[0];
      const last = visible[visible.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      lockScroll(false);
      previous?.focus?.();
    };
  }, [open, onClose]);

  // move focus onto each new question
  useEffect(() => {
    if (!open) return;
    const id = requestAnimationFrame(() => {
      const root = dialogRef.current;
      const target =
        root?.querySelector<HTMLElement>("[data-step] input:checked") ??
        root?.querySelector<HTMLElement>("[data-step] input, [data-step] textarea") ??
        root?.querySelector<HTMLElement>("[data-sent]");
      target?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(id);
  }, [open, step, sent]);

  const set = (key: keyof Answers, value: string) => {
    setAnswers((a) => ({ ...a, [key]: value }));
    setError("");
  };

  const check = (): boolean => {
    if (step <= QUESTIONS.length) {
      const q = QUESTIONS[step - 1];
      if (!answers[q.name]) {
        setError("Pick the option closest to what you need.");
        return false;
      }
      return true;
    }
    if (!answers.name.trim()) return setError("Please add your name."), false;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(answers.email.trim())) return setError("Check your email address."), false;
    if (answers.details.trim().length < 20) return setError("Tell me a little more (a sentence or two)."), false;
    return true;
  };

  const message = () =>
    [
      `Hi ${profile.firstName},`,
      "",
      answers.details.trim(),
      "",
      "— Quick details —",
      `Looking for: ${answers.need}`,
      `Budget / range: ${answers.budget}`,
      `Start: ${answers.timeline}`,
      `For: ${answers.client}`,
      "",
      `${answers.name.trim()}`,
      `${answers.email.trim()}`,
    ].join("\n");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!check()) return;
    if (step < STEPS) return setStep((s) => s + 1);
    const subject = `${answers.need} — ${answers.name.trim()}`;
    window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message())}`;
    setSent(true);
  };

  const choose = (key: keyof Answers, value: string) => {
    set(key, value);
    // a mouse/touch choice moves straight on; arrow keys only move between choices
    if (viaMouse.current) window.setTimeout(() => setStep((s) => Math.min(STEPS, s + 1)), 200);
  };

  const copyMessage = async () => {
    try {
      await navigator.clipboard.writeText(`To: ${profile.email}\n\n${message()}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked — the mailto link is still there */
    }
  };

  const q = step <= QUESTIONS.length ? QUESTIONS[step - 1] : null;
  const options = q?.name === "budget" ? [...BUDGETS[currency], "Let's discuss"] : q?.options ?? [];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[80] flex items-end justify-center p-3 sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />

          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            initial={{ y: 40, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 30, opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.45, ease }}
            onPointerDown={() => (viaMouse.current = true)}
            onKeyDown={() => (viaMouse.current = false)}
            className="relative max-h-[92svh] w-full max-w-xl overflow-y-auto rounded-2xl border border-line-strong bg-ink-900 shadow-2xl shadow-black/50"
            data-lenis-prevent
          >
            {/* progress */}
            <div className="h-[3px] bg-line">
              <motion.div
                className="h-full bg-accent"
                animate={{ width: `${((sent ? STEPS : step) / STEPS) * 100}%` }}
                transition={{ duration: 0.5, ease }}
              />
            </div>

            <div className="flex items-center justify-between px-6 pt-5 font-mono text-[11px] uppercase tracking-[0.18em] text-subtle sm:px-8">
              <span aria-live="polite">{sent ? "Done" : `${step} of ${STEPS}`}</span>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="-mr-2 grid h-10 w-10 place-items-center rounded-full text-muted transition-colors hover:bg-tint/[0.06] hover:text-fg"
              >
                <X size={18} />
              </button>
            </div>

            <div className="px-6 pb-7 pt-2 sm:px-8 sm:pb-8">
              <h2 id={titleId} className="text-2xl font-medium tracking-[-0.03em] sm:text-3xl">
                {sent ? "Almost there." : "Tell me what you need."}
              </h2>

              {sent ? (
                <div data-sent tabIndex={-1} className="mt-5 outline-none">
                  <p className="text-[15px] leading-7 text-muted">
                    Your email app should have opened with everything filled in — just hit send. If nothing opened, copy
                    the message and send it to <span className="text-fg">{profile.email}</span>.
                  </p>
                  <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                    <button
                      type="button"
                      onClick={copyMessage}
                      className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-line-strong px-5 text-sm font-medium transition-colors hover:bg-tint/[0.04]"
                    >
                      {copied ? <Check size={16} className="text-accent" /> : <Copy size={16} />}
                      {copied ? "Copied" : "Copy message"}
                    </button>
                    <button
                      type="button"
                      onClick={onClose}
                      className="inline-flex h-12 items-center justify-center rounded-full bg-accent px-6 text-sm font-medium text-ink-950 transition-colors hover:bg-accent-strong"
                    >
                      Close
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={submit} noValidate className="mt-6">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={step}
                      data-step
                      initial={{ opacity: 0, x: 24 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -24 }}
                      transition={{ duration: 0.3, ease }}
                    >
                      {q ? (
                        <fieldset>
                          <legend className="text-[15px] text-muted">{q.legend}</legend>

                          {q.name === "budget" && (
                            <div role="group" aria-label="Currency" className="mt-4 inline-flex rounded-full border border-line p-1">
                              {(Object.keys(BUDGETS) as Currency[]).map((c) => (
                                <button
                                  key={c}
                                  type="button"
                                  aria-pressed={currency === c}
                                  onClick={() => {
                                    setCurrency(c);
                                    set("budget", "");
                                  }}
                                  className={`rounded-full px-3.5 py-1.5 font-mono text-xs transition-colors ${
                                    currency === c ? "bg-tint/[0.08] text-fg" : "text-muted hover:text-fg"
                                  }`}
                                >
                                  {c}
                                </button>
                              ))}
                            </div>
                          )}

                          <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                            {options.map((opt) => {
                              const checked = answers[q.name] === opt;
                              return (
                                <label
                                  key={opt}
                                  className={`flex min-h-14 cursor-pointer items-center justify-between gap-3 rounded-xl border px-4 py-3 text-[15px] transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent ${
                                    checked ? "border-accent/70 bg-accent/10 text-fg" : "border-line text-muted hover:border-line-strong hover:text-fg"
                                  }`}
                                >
                                  <input
                                    type="radio"
                                    name={q.name}
                                    value={opt}
                                    checked={checked}
                                    onChange={() => choose(q.name, opt)}
                                    className="sr-only"
                                  />
                                  {opt}
                                  <span
                                    aria-hidden="true"
                                    className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border ${
                                      checked ? "border-accent bg-accent text-ink-950" : "border-line-strong"
                                    }`}
                                  >
                                    {checked && <Check size={12} strokeWidth={3} />}
                                  </span>
                                </label>
                              );
                            })}
                          </div>
                        </fieldset>
                      ) : (
                        <fieldset className="space-y-4">
                          <legend className="text-[15px] text-muted">Last step: how do I reach you?</legend>
                          {(
                            [
                              ["name", "Your name", "text", "name"],
                              ["email", "Email", "email", "email"],
                            ] as const
                          ).map(([key, label, type, auto]) => (
                            <label key={key} className="block">
                              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-subtle">{label}</span>
                              <input
                                type={type}
                                autoComplete={auto}
                                value={answers[key]}
                                onChange={(e) => set(key, e.target.value)}
                                className="mt-2 h-12 w-full rounded-xl border border-line bg-ink-950/50 px-4 text-[15px] text-fg outline-none transition-colors placeholder:text-subtle focus:border-accent/70"
                              />
                            </label>
                          ))}
                          <label className="block">
                            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-subtle">
                              About the role or project
                            </span>
                            <textarea
                              rows={4}
                              value={answers.details}
                              onChange={(e) => set("details", e.target.value)}
                              placeholder="A few lines on what you're building and where I'd fit in."
                              className="mt-2 w-full resize-y rounded-xl border border-line bg-ink-950/50 px-4 py-3 text-[15px] leading-6 text-fg outline-none transition-colors placeholder:text-subtle focus:border-accent/70"
                            />
                          </label>
                        </fieldset>
                      )}
                    </motion.div>
                  </AnimatePresence>

                  <p role="alert" className="mt-4 min-h-5 text-sm text-accent">
                    {error}
                  </p>

                  <div className="mt-3 flex items-center justify-between gap-3">
                    {step > 1 ? (
                      <button
                        type="button"
                        onClick={() => {
                          setError("");
                          setStep((s) => s - 1);
                        }}
                        className="inline-flex h-12 items-center gap-2 rounded-full px-4 text-sm text-muted transition-colors hover:text-fg"
                      >
                        <ArrowLeft size={16} aria-hidden="true" />
                        Back
                      </button>
                    ) : (
                      <span />
                    )}
                    <button
                      type="submit"
                      className="group inline-flex h-12 items-center gap-2 rounded-full bg-accent px-6 text-sm font-medium text-ink-950 transition-colors hover:bg-accent-strong"
                    >
                      {step === STEPS ? (
                        <>
                          <Mail size={16} aria-hidden="true" />
                          Write the email
                        </>
                      ) : (
                        <>
                          Next
                          <ArrowRight size={16} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
