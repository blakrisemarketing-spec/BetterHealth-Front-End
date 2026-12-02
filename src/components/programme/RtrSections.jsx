import { useId, useState } from "react";
import { ArrowRight, Check, Minus, Plus, X } from "lucide-react";
import { FaqList, Masthead } from "./rtr-shared";
import { DISPLAY, ICONS, rise } from "./rtr-helpers";
import {
  BIG_ASK,
  CALL_TOPICS,
  FACTS,
  FAQ,
  HEADLINE,
  INCLUDED,
  NOT_INCLUDED,
  NOT_THIS_COHORT,
  PHASES,
  PRICE,
  PROGRAMME_NAME,
  RULES,
  SATURDAYS,
  WEEK_RHYTHM,
  WHO,
} from "../../data/road-to-remission";

// The shared parts of the page: the photo hero, then the 13 weeks, what is
// included, who it is for, the price and the questions. RtrDesignB puts the
// quiz in the card and passes in the buttons.

/**
 * The photo band with the headline, and a cream sheet with rounded top
 * corners carrying the white card. The card is the design's own ask: a form
 * (a), the questions (b), or one button that opens the form (c).
 *
 * The photo is pinned to the screen (position: fixed) and the page scrolls
 * over it, so the cream sheet rises across a still picture. clip-path on the
 * band, not overflow, is what confines a fixed child to it, and it works on
 * iOS Safari, where background-attachment: fixed does not. Nothing above the
 * photo may carry a transform or filter, or fixed stops meaning the screen.
 *
 * On phones the spacing and font sizes follow Damzi's mockup (30 November
 * 2026). The photo is 119.6% of the screen's width, which shows
 * all six people, fading into the green below. The band and the headline are
 * sized in vw so they scale with the photo: the faces stay clear and the text
 * sits across the shirts. The headline's size is part of that: any bigger and
 * it takes three lines and covers the faces. Only the programme name and the
 * headline go over the photo, besides the logo. The card is only as tall as its
 * content, with the next section's heading under it.
 *
 * The band must stay shorter than the photo (79.7vw), or plain green shows in
 * the sheet's corners.
 *
 * From 640px up the photo covers the screen, cropped high: the faces sit in a
 * band 14% to 32% down it.
 */
export function RtrHero({ cardRef, cardId, children }) {
  return (
    <div>
      <section className="relative isolate flex h-[calc(75vw+12px)] flex-col justify-between bg-[#1F5C48] pb-[76px] text-white [clip-path:inset(0)] sm:block sm:h-auto sm:pb-44">
        <img
          src="/photos/rtr-hero.webp"
          alt=""
          width="1536"
          height="1024"
          fetchPriority="high"
          className="fixed -left-[9.8%] top-0 -z-20 h-auto w-[119.6%] max-w-none [mask-image:linear-gradient(to_bottom,#000_75%,transparent)] sm:inset-0 sm:h-screen sm:w-full sm:object-cover sm:object-[50%_20%] sm:[mask-image:none]"
        />
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-gradient-to-b from-[#0F2E25]/35 via-[#0F2E25]/25 to-[#123B2F] sm:from-[#0F2E25]/60 sm:via-[#0F2E25]/50 sm:to-[#1F5C48]/90"
        />
        <Masthead dark note={`${FACTS.seats} · ${FACTS.where} · ${FACTS.starts}`} noteClass="hidden sm:inline" />
        <div className="mx-auto w-full max-w-[820px] px-4 text-center sm:mt-16 sm:px-8">
          <p className="rtr-load mb-0.5 text-[12.5px] font-semibold text-[#E9CE97] [text-shadow:0_1px_10px_rgba(0,0,0,0.5)] sm:mb-4 sm:font-bold sm:uppercase sm:tracking-[0.18em]">
            {PROGRAMME_NAME}
          </p>
          <h1 style={{ ...DISPLAY, "--rise-delay": "90ms" }} className="rtr-load text-[clamp(1.25rem,6.4vw,2.5rem)] font-bold leading-[1.06] tracking-[-0.02em] [text-shadow:0_2px_24px_rgba(0,0,0,0.4)] [text-wrap:balance] sm:text-[3.5rem]">
            {HEADLINE}
          </h1>
        </div>
      </section>
      <div className="relative z-10 -mt-3 flow-root rounded-t-[12px] bg-[#F3EFE4] sm:-mt-16 sm:rounded-t-[48px]">
        <section className="mx-auto -mt-[29px] max-w-[640px] px-5 sm:-mt-16 sm:px-6">
          <div
            ref={cardRef}
            id={cardId}
            style={{ "--rise-delay": "180ms" }}
            className="rtr-load scroll-mt-4 rounded-[12px] bg-white px-4 pb-5 pt-[22px] shadow-[0_30px_80px_-30px_rgba(15,46,37,0.45)] sm:rounded-[28px] sm:p-8"
          >
            {children}
          </div>
        </section>
      </div>
    </div>
  );
}

function Heading({ kicker, title, sub }) {
  return (
    <div {...rise()} className="mb-8 max-w-[680px]">
      {kicker && <p className="mb-2 text-[12.5px] font-bold uppercase tracking-[0.16em] text-[#8A5A0A]">{kicker}</p>}
      <h2 style={DISPLAY} className="text-[1.6rem] font-bold leading-[1.1] tracking-tight sm:text-[2.5rem] sm:leading-tight">
        {title}
      </h2>
      {sub && <p className="mt-3 text-[16px] leading-relaxed text-[#4A5753]">{sub}</p>}
    </div>
  );
}

/** A section-closing button: each design decides what it does. */
function AskButton({ label, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      {...rise()}
      className="mt-10 inline-flex min-h-[54px] cursor-pointer items-center gap-2 rounded-full border-none bg-[#1F5C48] px-7 text-[16px] font-bold text-white transition-colors hover:bg-[#17483A]"
    >
      {label} <ArrowRight size={18} />
    </button>
  );
}

/**
 * One row that opens in place. A plain button, not <details>, so the panel
 * can slide open (grid rows 0fr to 1fr) and stays out of the tab order and
 * screen readers while shut (inert).
 */
function FoldRow({ lead, eyebrow, title, open, onToggle, index = 0, children }) {
  const id = useId();
  return (
    <li {...rise(index)} className="border-t border-[#1E2A27]/12 last:border-b">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={onToggle}
        className="group grid w-full cursor-pointer grid-cols-[auto_1fr_auto] items-center gap-4 border-none bg-transparent py-5 text-left text-[#1E2A27] sm:gap-6 sm:py-6"
      >
        <span
          style={DISPLAY}
          className={`w-10 text-[2.2rem] font-bold leading-none transition-colors duration-300 sm:w-14 sm:text-[2.8rem] ${open ? "text-[#1F5C48]" : "text-[#D4A24E]"}`}
        >
          {lead}
        </span>
        <span className="min-w-0">
          {eyebrow && <span className="block text-[12px] font-bold uppercase tracking-[0.14em] text-[#7A8581]">{eyebrow}</span>}
          <span style={DISPLAY} className="mt-0.5 block text-[1.2rem] font-bold leading-tight sm:text-[1.45rem]">{title}</span>
        </span>
        <span
          aria-hidden
          className={`flex h-10 w-10 items-center justify-center rounded-full border-2 transition-all duration-300 ${
            open
              ? "rotate-45 border-[#1F5C48] bg-[#1F5C48] text-white"
              : "border-[#1E2A27]/15 text-[#1F5C48] group-hover:border-[#1F5C48]"
          }`}
        >
          <Plus size={18} strokeWidth={2.5} />
        </span>
      </button>
      <div
        id={id}
        role="region"
        inert={!open}
        className={`grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
      >
        <div className="overflow-hidden">
          <div className="pb-6 pl-14 pr-2 sm:pl-20 sm:pr-14">{children}</div>
        </div>
      </div>
    </li>
  );
}

/** A FoldRow that looks after its own open state. */
function Fold(props) {
  const [open, setOpen] = useState(false);
  return <FoldRow {...props} open={open} onToggle={() => setOpen((o) => !o)} />;
}

/**
 * What the price covers, as the same folding rows as the 13 weeks, each with
 * its own photo: beside the list from 1024px up (it follows the row opened
 * last), inside the open row below that. Rows open on their own, so opening
 * one never moves the row under the visitor's thumb. A photo is only
 * requested once its row has been opened, to keep the page light on 3G.
 */
function Included() {
  const [open, setOpen] = useState([0]);
  const [seen, setSeen] = useState([0]);
  const [shown, setShown] = useState(0);
  const toggle = (i) => {
    const opening = !open.includes(i);
    setOpen((o) => (opening ? [...o, i] : o.filter((x) => x !== i)));
    if (!opening) return;
    setSeen((v) => (v.includes(i) ? v : [...v, i]));
    setShown(i);
  };
  return (
    <div className="lg:grid lg:grid-cols-[0.82fr_1fr] lg:items-start lg:gap-16">
      <div aria-hidden {...rise()} className="sticky top-8 hidden aspect-[5/6] overflow-hidden rounded-[28px] bg-[#E1EEE7] lg:block">
        {INCLUDED.map(
          (g, i) =>
            seen.includes(i) && (
              <img
                key={g.title}
                src={g.photo}
                alt=""
                loading="lazy"
                style={{ objectPosition: g.focus }}
                className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 motion-reduce:transition-none ${i === shown ? "opacity-100" : "opacity-0"}`}
              />
            ),
        )}
      </div>
      <ul className="list-none p-0">
        {INCLUDED.map((g, i) => {
          const Icon = ICONS[g.icon];
          return (
            <FoldRow
              key={g.title}
              index={i}
              lead={<Icon aria-hidden strokeWidth={1.75} className="h-8 w-8 sm:h-10 sm:w-10" />}
              title={g.title}
              open={open.includes(i)}
              onToggle={() => toggle(i)}
            >
              {seen.includes(i) && (
                <img
                  src={g.photo}
                  alt=""
                  loading="lazy"
                  width="1200"
                  height="800"
                  style={{ objectPosition: g.focus }}
                  className="-ml-14 mb-5 aspect-[3/2] h-auto w-[calc(100%+4rem)] max-w-none rounded-[16px] object-cover sm:ml-0 sm:w-full lg:hidden"
                />
              )}
              <ul className="space-y-2.5">
                {g.items.map((it) => (
                  <li key={it} className="flex gap-2 text-[15px] leading-relaxed text-[#33413D]">
                    <Check size={16} strokeWidth={2.5} className="mt-1 shrink-0 text-[#1F5C48]" />
                    {it}
                  </li>
                ))}
              </ul>
            </FoldRow>
          );
        })}
      </ul>
    </div>
  );
}

/**
 * The large call to action: one photo, one line, one button. From 1024px up
 * the photo fills the right two thirds and fades into the green on its left,
 * so the words never sit on anyone. Below that the words go under the photo,
 * on the green it fades into.
 */
function BigAsk({ ask }) {
  return (
    <section id="rtr-join" className="relative isolate overflow-hidden bg-[#143D31] text-white lg:flex lg:min-h-[700px] lg:items-center">
      <div className="relative aspect-[4/5] sm:aspect-[3/2] lg:absolute lg:inset-y-0 lg:right-0 lg:-z-10 lg:aspect-auto lg:w-[68%]">
        <img
          src="/photos/rtr-join.webp"
          alt={BIG_ASK.photoAlt}
          loading="lazy"
          width="1536"
          height="1024"
          className="absolute inset-0 h-full w-full object-cover object-[68%_50%] lg:object-right"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-b from-transparent from-45% to-[#143D31] to-85% sm:from-60% sm:to-100% lg:bg-gradient-to-r lg:from-[#143D31] lg:from-0% lg:to-transparent lg:to-45%"
        />
      </div>
      <div className="relative mx-auto -mt-32 w-full max-w-[1120px] px-5 pb-16 sm:-mt-14 sm:px-8 lg:mt-0 lg:py-24">
        <div {...rise()} className="lg:max-w-[430px]">
          <h2 style={DISPLAY} className="text-[2.5rem] font-bold leading-[1.05] tracking-[-0.02em] [text-wrap:balance] lg:text-[4rem]">
            {BIG_ASK.heading}
          </h2>
          <p className="mt-4 whitespace-pre-line text-pretty text-[16.5px] leading-relaxed text-white/85 lg:mt-6 lg:text-[18px]">{BIG_ASK.body}</p>
          <button
            type="button"
            onClick={ask.onClick}
            className="mt-7 flex min-h-[58px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border-none bg-[#D4A24E] px-9 text-[17px] font-bold text-[#143D31] transition-colors hover:bg-[#E0B25F] sm:w-auto lg:mt-9"
          >
            {ask.label} <ArrowRight size={19} />
          </button>
          <p className="mt-4 text-center text-[14px] font-semibold text-white/75 sm:text-left">
            {FACTS.seats} · {FACTS.region}
          </p>
        </div>
      </div>
    </section>
  );
}

/**
 * Everything under the hero. `ask` is the design's section button
 * ({ label, onClick }); `close` is the design's own last ask.
 */
export function RtrBody({ ask, close }) {
  return (
    <>
      {/* The 13 weeks */}
      <section className="mx-auto max-w-[1120px] px-5 pt-[58px] sm:px-8 sm:pt-24">
        <Heading
          kicker="The 90 Days · 18 January to 17 April"
          title="Give us 90 days and we will start you on the road to remission"
          sub="Our tried and tested, science-backed method gives you the tools to take back control of your blood sugar and blood pressure. Remission is the goal we work towards with you, during the 90 days and after them."
        />
        <ol className="list-none p-0">
          {PHASES.map((p, i) => (
            <Fold key={p.name} index={i} lead={i} eyebrow={`${p.label} · ${p.dates}`} title={p.name}>
              <ul className="grid gap-x-8 gap-y-2.5 md:grid-cols-2">
                {p.points.map((pt) => (
                  <li key={pt} className="flex gap-2 text-[15px] leading-snug text-[#33413D]">
                    <Check size={16} strokeWidth={2.5} className="mt-0.5 shrink-0 text-[#1F5C48]" />
                    {pt}
                  </li>
                ))}
              </ul>
            </Fold>
          ))}
        </ol>

        <div {...rise()} className="mt-10 rounded-[22px] bg-[#143D31] p-6 text-[#F7F4EC] sm:p-8">
          <p style={DISPLAY} className="text-[1.35rem] font-bold">Daily Activities</p>
          <p className="mb-5 mt-1 text-[15px] text-white/70">These are things you will do daily during the 90 Days Programme</p>
          <dl className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {WEEK_RHYTHM.map((w) => (
              <div key={w.when}>
                <dt className="text-[13px] font-bold uppercase tracking-[0.12em] text-[#E9CE97]">{w.when}</dt>
                <dd className="mt-1.5 text-[15px] leading-relaxed text-white/85">{w.what}</dd>
              </div>
            ))}
          </dl>
        </div>

        <ul className="mt-10 list-none p-0">
        <Fold lead={CALL_TOPICS.length} eyebrow="Every Tuesday · online" title="All 13 Tuesday expert sessions">
          <ol className="divide-y divide-black/[0.06]">
            {CALL_TOPICS.map((c, i) => (
              <li key={c.date} className="grid grid-cols-[64px_1fr] gap-3 py-3 text-[14.5px] sm:grid-cols-[80px_1fr_200px]">
                <span className="font-bold text-[#1F5C48]">Week {i + 1}<span className="block text-[12px] font-semibold text-[#7A8581]">{c.date}</span></span>
                <span className="leading-snug">{c.topic}</span>
                <span className="col-start-2 text-[13px] text-[#7A8581] sm:col-start-3">{c.guest}</span>
              </li>
            ))}
          </ol>
        </Fold>
        <Fold index={1} lead={SATURDAYS.length} eyebrow="Saturday mornings · Accra" title="Saturday activities in Accra">
          <ul className="divide-y divide-black/[0.06]">
            {SATURDAYS.map((d) => (
              <li key={d.date} className="grid grid-cols-[64px_1fr] gap-3 py-3 text-[14.5px] sm:grid-cols-[80px_1fr]">
                <span className="font-bold text-[#1F5C48]">{d.date}</span>
                <span className="leading-snug">{d.what}</span>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-[13px] text-[#7A8581]">Every session runs 6:30 to 8:30 am. You pay the venue fees.</p>
        </Fold>
        </ul>
        {ask && <AskButton {...ask} />}
      </section>

      {/* What is included */}
      <section className="mt-20 bg-white sm:mt-24">
        <div className="mx-auto max-w-[1120px] px-5 py-20 sm:px-8 sm:py-24">
          <Heading kicker="What you get" title={`What your ${PRICE.single} investment covers`} />
          <Included />

          <div {...rise()} className="mt-12 grid gap-5 rounded-[28px] bg-[#F3EFE4] p-6 sm:p-10 lg:mt-16 lg:grid-cols-[0.82fr_1fr] lg:gap-16">
            <p style={DISPLAY} className="text-[1.35rem] font-bold leading-tight sm:text-[1.6rem]">Not included in the price</p>
            <ul className="space-y-4">
              {NOT_INCLUDED.map((n) => (
                <li key={n} className="flex gap-3 text-[15px] leading-relaxed text-[#4A5753]">
                  <Minus size={18} strokeWidth={2.5} className="mt-[3px] shrink-0 text-[#8A5A0A]" />
                  {n}
                </li>
              ))}
            </ul>
          </div>
          {ask && <AskButton {...ask} />}
        </div>
      </section>

      {/* Who it is for */}
      <section className="mx-auto max-w-[1120px] px-5 py-20 sm:px-8 sm:py-24">
        <Heading title="Who can join the January cohort" />
        <div {...rise()} className="overflow-hidden rounded-[28px] lg:grid lg:grid-cols-[1.25fr_1fr]">
          <ul className="list-none bg-[#143D31] px-6 py-3 text-[#F7F4EC] sm:px-10 sm:py-6">
            {WHO.map((w, i) => (
              <li key={w} {...rise(i + 1)} className="flex items-center gap-5 border-b border-white/15 py-6 last:border-b-0 sm:gap-7 sm:py-8">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#D4A24E] text-[#143D31] sm:h-14 sm:w-14">
                  <Check aria-hidden strokeWidth={3} className="h-5 w-5 sm:h-6 sm:w-6" />
                </span>
                <span style={DISPLAY} className="text-[1.08rem] font-semibold leading-snug sm:text-[1.3rem]">
                  {/* Non-breaking hyphen: "Pre-" alone at a line end reads as a typo. */}
                  {w.replace(/-/g, "\u2011")}
                </span>
              </li>
            ))}
          </ul>
          <div className="bg-white px-6 py-9 sm:px-10 sm:py-12 lg:flex lg:flex-col lg:justify-center">
            <p className="text-[16px] font-bold leading-relaxed sm:text-[17px]">This cohort is not for you yet if any of these apply, because they need closer medical care than a group can give:</p>
            <ul className="mt-5 list-none space-y-4 p-0">
              {NOT_THIS_COHORT.map((n) => (
                <li key={n} className="flex items-center gap-4 text-[16px] leading-snug text-[#33413D] sm:text-[17px]">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-[#1E2A27]/15 text-[#8A5A0A]">
                    <X aria-hidden size={15} strokeWidth={3} />
                  </span>
                  {n}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* What members agree to */}
      <section className="bg-[#E1EEE7]">
        <div className="mx-auto max-w-[1120px] flex flex-col gap-10 px-5 py-20 sm:px-8 sm:py-24 lg:grid lg:grid-cols-[1fr_0.82fr] lg:items-stretch lg:gap-16">
          <div>
            <Heading title="Our 8 house rules" sub="You agree to these when you sign up." />
            <ol className="list-none p-0">
              {RULES.map((r, i) => (
                <li key={r} {...rise(i)} className="grid grid-cols-[2.5rem_1fr] items-center gap-4 border-t border-[#1F5C48]/15 py-4 last:border-b sm:grid-cols-[3.5rem_1fr] sm:gap-6">
                  <span style={DISPLAY} className="text-[2.2rem] font-bold leading-none text-[#1F5C48] sm:text-[2.8rem]">{i + 1}</span>
                  <span className="text-[16px] font-medium leading-snug sm:text-[17px]">{r}</span>
                </li>
              ))}
            </ol>
          </div>
          <picture {...rise()} className="order-first block lg:order-none">
            <source media="(min-width: 1024px)" srcSet="/photos/rtr-plate-tall.webp" />
            <img
              src="/photos/rtr-plate.webp"
              alt=""
              loading="lazy"
              width="1200"
              height="800"
              className="aspect-[3/2] h-auto w-full rounded-[28px] object-cover lg:aspect-auto lg:h-full"
            />
          </picture>
        </div>
      </section>

      <BigAsk ask={ask} />

      <section className="mx-auto max-w-[760px] px-5 py-20 sm:px-8 sm:py-24">
        <Heading title="Frequently asked questions" />
        <FaqList {...rise()} items={FAQ} qClass="text-[16.5px] font-bold" aClass="text-[15px] leading-relaxed text-[#4A5753]" />
      </section>

      {close}
    </>
  );
}
