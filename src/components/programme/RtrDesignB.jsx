import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, MessageCircle } from "lucide-react";
import ProgrammeLeadForm from "./ProgrammeLeadForm";
import RtrCloseBand from "./RtrCloseBand";
import { RtrBody, RtrHero } from "./RtrSections";
import { StickyAsk } from "./rtr-shared";
import { DISPLAY, openWhatsApp } from "./rtr-helpers";
import { trackLandingStep, trackQuiz } from "../../lib/analytics";
import { FACTS, FIT_CHECK, PRICE } from "../../data/road-to-remission";

// The page visitors get, chosen by Damzi over designs a and c (30 November
// 2026, both deleted): "Is it right for you?" Five short questions, then the form. Small yeses
// before the big one, and the callers start with the answers in hand.
//
// No answer leaves the browser until the visitor ticks consent on the form:
// the answers live in state and ride along with the lead. Meta and GA4 are
// told that the quiz was started and, for people in Greater Accra, finished.
// The health and commitment questions never decide what is sent (see
// trackQuiz). Someone who says one of the not-this-cohort conditions applies,
// or who is not ready to commit, is sent to WhatsApp, not asked for a lead.

// Saved with each lead and sent to GA4 with each step.
const EXPERIMENT = "rtr_landing_v1";
const VARIANT = "b";

const Q = FIT_CHECK.questions;
// The bottom bar on phones hides while one of these shows its own button.
const WATCH = ["#rtr-b-check", "#rtr-join"];

/**
 * Fades each [data-rise] element up as it nears the screen (see `rise`).
 *
 * The root only gets the class that hides them once an observer is watching,
 * and before the first paint, so without IntersectionObserver, or with reduced
 * motion turned on, everything simply shows. The reveal starts 40px before an
 * element reaches the screen and lasts half a second, so a reader flicking
 * down this long page does not meet blank cream.
 */
function useRise(rootRef) {
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.classList.add("rtr-in");
          io.unobserve(e.target);
        });
      },
      { rootMargin: "0px 0px 40px 0px" },
    );
    root.querySelectorAll("[data-rise]").forEach((n) => io.observe(n));
    root.classList.add("rtr-rising");
    return () => {
      io.disconnect();
      root.classList.remove("rtr-rising");
    };
  }, [rootRef]);
}

function outcomeOf(answers) {
  if (answers.notThisCohort === "yes") return "notThisCohort";
  if (answers.inAccra === "no") return "outsideAccra";
  if (answers.committed === "no") return "notReady";
  return "fits";
}

/** The wording of a question, option or outcome: `relative`'s when someone else is joining. */
function worded(item, forRelative) {
  return forRelative ? { ...item, ...item.relative } : item;
}

/** The picked values of a `multi` question after one option is tapped. */
function toggled(picked, option, options) {
  if (picked.includes(option.value)) return picked.filter((v) => v !== option.value);
  if (option.only) return [option.value];
  return options
    .filter((o) => !o.only && (o === option || picked.includes(o.value)))
    .map((o) => o.value);
}

export default function RtrDesignB() {
  // -1 is the opening screen, 0 to Q.length - 1 the questions, Q.length the outcome.
  const [step, setStep] = useState(-1);
  const [answers, setAnswers] = useState({});
  const [sent, setSent] = useState(false);
  const cardRef = useRef(null);
  const advanceTimer = useRef(null);
  const reported = useRef({});
  const rootRef = useRef(null);
  useRise(rootRef);

  useEffect(() => () => clearTimeout(advanceTimer.current), []);

  const forRelative = answers.forWhom === "relative";
  const question = step >= 0 && step < Q.length ? worded(Q[step], forRelative) : null;
  const outcome = step >= Q.length ? outcomeOf(answers) : null;
  const result = outcome ? worded(FIT_CHECK[outcome], forRelative) : null;

  // Once per page load each, so changing an answer does not count twice.
  // Completed depends on where the person joining lives and on nothing else: do not use
  // `outcome` here, it carries the health question's answer (see trackQuiz).
  const inAccra = answers.inAccra === "yes";
  useEffect(() => {
    if (step < 0) return;
    const stage = step < Q.length ? "started" : "completed";
    if (reported.current[stage] || (stage === "completed" && !inAccra)) return;
    reported.current[stage] = true;
    trackQuiz(stage);
  }, [step, inAccra]);

  // Report position only, never the answer, and never the outcome screens
  // that only some answers reach (see trackLandingStep).
  useEffect(() => {
    if (step < 0) return;
    if (step < Q.length) {
      trackLandingStep({ experiment: EXPERIMENT, variant: VARIANT, step: `step_${step + 1}` });
    }
  }, [step]);

  useEffect(() => {
    if (step >= 0) cardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [step]);

  const choose = (key, value) => {
    setAnswers((a) => {
      // The other answers were about someone else, so they are asked again.
      const otherPerson = key === "forWhom" && (value === "relative") !== (a.forWhom === "relative");
      return otherPerson ? { forWhom: value } : { ...a, [key]: value };
    });
    clearTimeout(advanceTimer.current);
    // A beat so the tick is seen before the next question slides in.
    advanceTimer.current = setTimeout(() => setStep((s) => s + 1), 260);
  };
  // A multi question waits for its Continue button.
  const toggle = (q, option) => {
    setAnswers((a) => ({ ...a, [q.key]: toggled(a[q.key] ?? [], option, q.options) }));
  };

  const start = () => setStep(0);
  // From a button further down: bring the card back into view, starting the
  // questions if they have not begun (the scroll effect only runs on a step change).
  const begin = () => {
    if (step === -1) setStep(0);
    else cardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const formAnswers = {
    forWhom: answers.forWhom,
    condition: answers.condition?.join(", "),
    inAccra: answers.inAccra,
    committed: answers.committed,
  };

  return (
    <div ref={rootRef} className="min-h-screen overflow-x-clip bg-[#F3EFE4] font-[Inter,sans-serif] text-[#1E2A27]">
      <style>{`
        @keyframes rtrB-in { from { transform: translateX(18px) } to { transform: none } }
        .rtrB-in { animation: rtrB-in .38s cubic-bezier(.2,.7,.2,1) both }
        @keyframes rtr-up { from { opacity: 0; transform: translateY(18px) } to { opacity: 1; transform: none } }
        .rtr-load { animation: rtr-up .6s cubic-bezier(.16,1,.3,1) var(--rise-delay, 0ms) both }
        .rtr-rising [data-rise] { transition: opacity .5s cubic-bezier(.16,1,.3,1) var(--rise-delay, 0ms), transform .5s cubic-bezier(.16,1,.3,1) var(--rise-delay, 0ms) }
        .rtr-rising [data-rise]:not(.rtr-in) { opacity: 0; transform: translateY(18px) }
        @media (prefers-reduced-motion: reduce) { .rtrB-in, .rtr-load { animation: none } }
      `}</style>

      <RtrHero cardRef={cardRef} cardId="rtr-b-check">
          {step === -1 && (
            <div className="rtrB-in text-center">
              {/* One line on every phone: 18px, a little less only under 346px wide. */}
              <h2 style={DISPLAY} className="text-[clamp(1rem,5.2vw,1.125rem)] font-bold leading-tight [text-wrap:balance] sm:text-[1.9rem]">{FIT_CHECK.headline}</h2>
              <p className="mx-auto mb-[22px] mt-1 max-w-[420px] whitespace-pre-line text-[14px] leading-snug text-[#5D6A65] sm:mb-7 sm:mt-2.5 sm:text-[15px] sm:leading-relaxed [text-wrap:balance]">
                {/* Non-breaking hyphens: "Pre-" alone at a line end reads as a typo. */}
                {FIT_CHECK.lede.replace(/-/g, "\u2011")}
              </p>
              {/* Label over value on phones, where "Duration: 13 weeks" would wrap mid-phrase; one line from 640px up. */}
              <div className="mb-3.5 grid grid-cols-3 gap-2.5 sm:mb-7 sm:gap-2">
                {[
                  ["Duration", FACTS.length],
                  ["Invest", PRICE.single],
                  ["Starts", FACTS.starts.replace(/^Starts /, "")],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-[10px] bg-[#F3EFE4] py-2 text-center leading-tight sm:rounded-2xl sm:px-2 sm:py-3">
                    <span className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-[#7A8581] sm:inline sm:text-[13.5px] sm:normal-case sm:tracking-normal sm:text-[#1E2A27]">
                      {label}<span className="hidden sm:inline">: </span>
                    </span>
                    <span className="mt-0.5 block whitespace-nowrap text-[13px] font-bold sm:mt-0 sm:inline sm:text-[13.5px] sm:font-semibold">{value}</span>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={start}
                className="flex min-h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#1F5C48] text-[14px] font-bold text-white transition-colors hover:bg-[#17483A] sm:min-h-[58px] sm:text-[17px]"
              >
                {FIT_CHECK.start} <ArrowRight size={19} />
              </button>
              {/* Phones only: from 640px up the line beside the logo says this. */}
              <p className="mt-3 text-[13px] font-semibold leading-none text-[#5D6A65] sm:hidden">
                {FACTS.seats} · {FACTS.region}
              </p>
            </div>
          )}

          {question && (
            <div key={step} className="rtrB-in">
              <div className="mb-6 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setStep((s) => s - 1)}
                  aria-label="Back"
                  className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-black/10 bg-white text-[#1E2A27] hover:bg-[#F3EFE4]"
                >
                  <ArrowLeft size={18} />
                </button>
                <div className="flex flex-1 gap-1.5" aria-label={`Question ${step + 1} of ${Q.length}`}>
                  {Q.map((_, i) => (
                    <span key={i} className={`h-1.5 flex-1 rounded-full ${i <= step ? "bg-[#1F5C48]" : "bg-[#E4DFD2]"}`} />
                  ))}
                </div>
                <span className="text-[12.5px] font-semibold text-[#7A8581]">{step + 1}/{Q.length}</span>
              </div>

              <h2 style={DISPLAY} className="text-[1.6rem] font-bold leading-tight sm:text-[1.9rem]">
                {question.q}
              </h2>
              {question.hint && <p className="mt-1.5 text-[14.5px] text-[#5D6A65]">{question.hint}</p>}
              {question.list && (
                <ul className="mt-3 space-y-1.5 rounded-2xl bg-[#F3EFE4] px-4 py-3 text-[14.5px] text-[#4A5753]">
                  {question.list.map((l) => (
                    <li key={l}>· {l}</li>
                  ))}
                </ul>
              )}

              <div className="mt-5 flex flex-col gap-2.5" role={question.multi ? "group" : "radiogroup"} aria-label={question.q}>
                {question.options.map((o) => {
                  const { key, multi } = question;
                  const on = multi ? Boolean(answers[key]?.includes(o.value)) : answers[key] === o.value;
                  return (
                    <button
                      key={o.value}
                      type="button"
                      role={multi ? "checkbox" : "radio"}
                      aria-checked={on}
                      onClick={() => (multi ? toggle(question, o) : choose(key, o.value))}
                      className={`flex min-h-[56px] w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border-2 px-5 text-left text-[16px] font-semibold transition-colors ${
                        on
                          ? "border-[#1F5C48] bg-[#E1EEE7] text-[#143D31]"
                          : "border-[#E4DFD2] bg-white text-[#1E2A27] hover:border-[#1F5C48]/50"
                      }`}
                    >
                      {worded(o, forRelative).label}
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center border-2 ${multi ? "rounded-md" : "rounded-full"} ${
                          on ? "border-[#1F5C48] bg-[#1F5C48] text-white" : "border-[#CFC8B8]"
                        }`}
                      >
                        {on && <Check size={14} strokeWidth={3} />}
                      </span>
                    </button>
                  );
                })}
              </div>

              {question.multi && (
                <button
                  type="button"
                  disabled={!answers[question.key]?.length}
                  onClick={() => setStep((s) => s + 1)}
                  className="mt-5 flex min-h-[56px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border-none bg-[#1F5C48] text-[16px] font-bold text-white transition-colors hover:bg-[#17483A] disabled:cursor-not-allowed disabled:bg-[#E4DFD2] disabled:text-[#5D6A65]"
                >
                  {FIT_CHECK.next} <ArrowRight size={18} />
                </button>
              )}
            </div>
          )}

          {result && (
            <div className="rtrB-in">
              {!sent && (
              <>
              <button
                type="button"
                onClick={() => setStep(Q.length - 1)}
                className="mb-4 inline-flex cursor-pointer items-center gap-1.5 border-none bg-transparent p-0 text-[13.5px] font-semibold text-[#5D6A65] hover:text-[#1E2A27]"
              >
                <ArrowLeft size={15} /> Change an answer
              </button>
              <h2 style={DISPLAY} className="text-[1.7rem] font-bold leading-tight sm:text-[2rem]">
                {result.title}
              </h2>
              <p className="mt-2 text-[15.5px] leading-relaxed text-[#4A5753]">{result.body}</p>
              </>
              )}

              {result.whatsapp ? (
                <button
                  type="button"
                  onClick={() => openWhatsApp(result.whatsapp)}
                  className="mt-6 flex min-h-[56px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border-none bg-[#1F5C48] text-[16px] font-bold text-white hover:bg-[#17483A]"
                >
                  <MessageCircle size={18} /> Message us on WhatsApp
                </button>
              ) : (
                <div className={sent ? "" : "mt-6"}>
                  <ProgrammeLeadForm
                    onDone={() => setSent(true)}
                    variant={VARIANT}
                    idPrefix="rtr-b"
                    title={null}
                    answers={formAnswers}
                    ctaLabel={outcome === "fits" ? "Request a call" : "Keep me posted"}
                    className=""
                  />
                </div>
              )}
            </div>
          )}
      </RtrHero>

      <RtrBody
        ask={step === -1 ? { label: FIT_CHECK.start, onClick: begin } : { label: "Back to your answers", onClick: begin }}
        close={
          <RtrCloseBand>
            <button
              type="button"
              onClick={begin}
              className="flex min-h-[58px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border-none bg-[#D4A24E] text-[17px] font-bold text-[#143D31] hover:bg-[#E0B25F]"
            >
              {step === -1 ? FIT_CHECK.start : "Back to your answers"} <ArrowRight size={19} />
            </button>
          </RtrCloseBand>
        }
      />

      <StickyAsk
        watch={WATCH}
        label={step === -1 ? FIT_CHECK.start : "Back to your answers"}
        onClick={begin}
        sub={`${FACTS.seats} · ${PRICE.single}`}
        className="bg-[#D4A24E] text-[#143D31]"
      />
    </div>
  );
}
