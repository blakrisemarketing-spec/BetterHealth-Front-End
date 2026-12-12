import { useParams, Link } from "react-router-dom";
import { ArrowRight, ArrowLeft, Check, Clock, Droplets, FlaskConical, ChevronDown, ChevronUp, LineChart, TrendingUp, HeartPulse } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import Seo from "../components/Seo";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import Reveal from "../components/ui/Reveal";
import GradientOrb from "../components/ui/GradientOrb";
import { getTestDetail } from "../data/test-details";
import { testPanels, singleTests } from "../data/content";
import { joinUrl } from "../lib/app-links";
import { trackViewContent } from "../lib/analytics";
import CallRequest from "../components/booking/CallRequest";
import { CALL_COPY } from "../data/call-request";
import { panelCode } from "../data/app-catalogue";
import { PANEL_PHOTOS } from "../data/panel-photos";
import {
  BAKED_PRICES,
  panelPrice,
  usePricingCatalogue,
  withBackendPanelPrice,
  withBackendPanelPrices,
  withBackendSingleTestPrice,
} from "../lib/pricing-catalogue";

// Core vitals captured at every BetterHealth visit, on top of the panel's lab
// tests. Shared across all panels, so they live here rather than per-panel.
const VITALS = ["Blood Pressure", "Weight", "Height", "Waist Circumference", "BMI"];

// How results live on in the app after the visit — grounds the "track over
// time" story in what the dashboard actually does.
const TRACKING = [
  {
    icon: LineChart,
    title: "One clear dashboard",
    desc: "Your results are organised by body system and colour-coded, with every marker explained in plain language.",
  },
  {
    icon: TrendingUp,
    title: "Trends over time",
    desc: "Watch how your markers move from one screening to the next, so you catch a worrying trend early and see your progress.",
  },
  {
    icon: HeartPulse,
    title: "Alerts that reach you",
    desc: "Get an SMS and in-app alert the moment your results are ready, and a priority flag if anything falls into a critical range.",
  },
];

function FaqItem({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-border last:border-b-0">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between py-4 px-1 text-left cursor-pointer bg-transparent"
      >
        <span className="text-[15px] font-semibold text-text-primary pr-4">{q}</span>
        {open ? <ChevronUp size={18} className="text-text-muted shrink-0" /> : <ChevronDown size={18} className="text-text-muted shrink-0" />}
      </button>
      {/* Hidden, not removed, so search engines can read the answer. */}
      <p hidden={!open} className="text-[14px] text-text-secondary leading-relaxed pb-4 px-1">{a}</p>
    </div>
  );
}

export default function TestDetailPage() {
  const { slug } = useParams();
  const backendPrices = usePricingCatalogue();
  const panel = withBackendPanelPrice(getTestDetail(slug), backendPrices);
  const found = Boolean(panel);

  // Once per package page, for ad optimisation and retargeting.
  useEffect(() => {
    if (found) trackViewContent({ contentType: "panel" });
  }, [slug, found]);

  // On phones, keep a Book button in reach once the hero button scrolls away.
  const heroCtaRef = useRef(null);
  const [showStickyCta, setShowStickyCta] = useState(false);
  // "Request a call" can be opened from the hero, the closing band or the
  // phone's sticky bar; all three open the one form in the hero card.
  const [callOpen, setCallOpen] = useState(false);
  const openCall = () => {
    setCallOpen(true);
    heroCtaRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };
  useEffect(() => {
    const el = heroCtaRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return undefined;
    const io = new IntersectionObserver(([entry]) => {
      setShowStickyCta(!entry.isIntersecting && entry.boundingClientRect.top < 0);
    });
    io.observe(el);
    return () => io.disconnect();
  }, [slug, found]);

  if (!panel) {
    return (
      <div className="bg-base min-h-screen overflow-x-hidden">
        <Nav />
        <main className="pt-[120px] pb-20 px-6 text-center">
          <h1 className="text-[2rem] font-extrabold text-text-primary font-heading mb-4">Test not found</h1>
          <p className="text-text-secondary mb-6">We couldn't find that test panel. It may have moved, or the link might be off.</p>
          <Link to="/book-tests" className="text-primary font-bold no-underline hover:text-primary-dark">
            &larr; Back to all tests
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  const relatedPanels = withBackendPanelPrices(
    testPanels
      .filter((p) => p.slug !== panel.slug && p.concerns.some((c) => panel.concerns.includes(c)))
      .slice(0, 2),
    backendPrices,
  );

  const relatedSingleTest = withBackendSingleTestPrice(
    singleTests.find((t) => t.concerns.some((c) => panel.concerns.includes(c))),
    backendPrices,
  );

  const route = `book-tests/${panel.slug}`;
  const photo = PANEL_PHOTOS[panel.slug];
  // The pre-rendered HTML already carries the SEO tags with the baked price, so
  // <Seo> only needs the price when the live catalogue has changed it.
  const bakedPrice = panelPrice(BAKED_PRICES, panel.slug, getTestDetail(slug)?.price);

  return (
    <div className="bg-base min-h-screen overflow-x-hidden pb-[84px] sm:pb-0">
      {/* The price can be fresher than the one baked at build time. */}
      <Seo route={route} price={panel.price !== bakedPrice ? panel.price : undefined} />
      <Nav />
      <main>

        {/* ── Hero: the package's photo, matching its card on /book-tests ──
            data-prerender-hero: the build copies this section into the page's
            HTML as it is, so a phone shows the photo, name and price before
            the scripts arrive (vite.config.js). Keep it free of animations
            that start hidden. */}
        <section data-prerender-hero className="px-2 sm:px-3 pt-[84px] sm:pt-[96px] pb-10 lg:pb-14">
          <div className="relative">
            <div className="relative overflow-hidden rounded-[28px] sm:rounded-[36px] bg-forest">
              {photo && (
                <picture>
                  {/* Below sm the box is about square, so a phone only ever
                      shows the middle of the photo: send just that part. */}
                  <source media="(max-width: 639px)" srcSet={photo.phone} />
                  <img
                    src={photo.src}
                    alt={photo.alt}
                    width="1280"
                    height="720"
                    loading="eager"
                    fetchPriority="high"
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                </picture>
              )}
              <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/10" />
              <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-black/45 via-transparent to-transparent" />

              <div className="relative max-w-[1180px] mx-auto px-5 sm:px-10 pt-6 sm:pt-8 pb-16 lg:pb-12 min-h-[400px] sm:min-h-[460px] lg:min-h-[580px] flex flex-col">
                <Link
                  to="/book-tests"
                  className="self-start inline-flex items-center gap-1.5 rounded-pill bg-white/15 backdrop-blur px-3.5 py-2 text-[13px] text-white font-semibold no-underline hover:bg-white/25 transition-colors"
                >
                  <ArrowLeft size={14} /> All tests
                </Link>
                <div className="mt-auto lg:pr-[440px]">
                  <p className="text-[13px] sm:text-[14px] font-bold text-[#7FD3A8] uppercase tracking-[0.14em] mb-2">
                    {panel.name}
                  </p>
                  <h1 className="l-head text-white leading-[0.98] text-[40px] sm:text-[56px] lg:text-[72px]">
                    {panel.displayName}
                  </h1>
                </div>
              </div>
            </div>

                <div className="relative z-10 mx-3 sm:mx-6 -mt-10 lg:m-0 lg:absolute lg:right-10 lg:bottom-10 lg:w-[400px] rounded-[24px] bg-card border border-border lg:border-0 p-5 sm:p-6 shadow-[0_24px_60px_rgba(0,0,0,0.18)]">
                  <p className="text-[15px] leading-relaxed text-text-secondary mb-4">{panel.description}</p>
                  <div className="flex flex-wrap gap-x-5 gap-y-2 mb-5 text-[13px] text-text-secondary">
                    <span className="inline-flex items-center gap-1.5">
                      <Droplets size={15} className="text-primary" /> {panel.sampleType}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock size={15} className="text-primary" /> {panel.turnaround}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <FlaskConical size={15} className="text-primary" /> {panel.tests.length} tests
                    </span>
                  </div>
                  <div ref={heroCtaRef} className="pt-4 border-t border-border">
                    <div className="flex items-baseline justify-between gap-3 mb-3">
                      <span className="whitespace-nowrap text-[30px] font-extrabold text-text-primary font-heading leading-none">{panel.price}</span>
                      <span className="text-[12px] text-text-muted text-right">Exact total shown before you pay</span>
                    </div>
                    <a
                      href={joinUrl({ panel: panelCode(panel.slug) })}
                      className="flex w-full items-center justify-center gap-2 bg-primary hover:bg-primary-dark text-white rounded-btn px-6 py-3.5 text-[15px] font-bold font-heading transition-colors no-underline"
                    >
                      Book {panel.name} <ArrowRight size={16} />
                    </a>
                    <CallRequest
                      product={{ kind: "panel", code: panelCode(panel.slug), name: panel.displayName }}
                      idPrefix="call-hero"
                      open={callOpen}
                      onOpenChange={setCallOpen}
                    />
                  </div>
                </div>
          </div>
        </section>

        {/* ── Who should take this test ── */}
        <section className="py-12 px-6 bg-section-alt border-t border-border">
          <div className="max-w-[720px] mx-auto">
            <Reveal>
              <h2 className="text-[1.3rem] sm:text-[1.5rem] font-extrabold text-text-primary font-heading tracking-tight mb-5">
                Who should take this test?
              </h2>
            </Reveal>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {panel.whoShouldTest.map((item, i) => (
                <Reveal key={i} delay={i * 0.05}>
                  <div className="flex items-start gap-3 bg-card border border-border rounded-card p-4">
                    <Check size={16} className="text-primary shrink-0 mt-0.5" />
                    <span className="text-[14px] text-text-primary">{item}</span>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ── What's included — each test explained ── */}
        <section className="py-12 lg:py-16 px-6 bg-base border-t border-border">
          <div className="max-w-[720px] mx-auto">
            <Reveal>
              <h2 className="text-[1.3rem] sm:text-[1.5rem] font-extrabold text-text-primary font-heading tracking-tight mb-2">
                What's included
              </h2>
              <p className="text-[15px] text-text-secondary mb-6">
                Every test in this panel, explained in plain language.
              </p>
            </Reveal>
            <div className="flex flex-col gap-4">
              {panel.testDetails.map((test, i) => (
                <Reveal key={i} delay={i * 0.04}>
                  <div className="rounded-card border border-border bg-card p-5">
                    <h3 className="text-[16px] font-extrabold text-text-primary font-heading mb-1.5">
                      {test.name}
                    </h3>
                    <p className="text-[13px] text-text-muted mb-2">
                      <span className="font-semibold">Measures:</span> {test.measures}
                    </p>
                    <p className="text-[14px] text-text-secondary leading-relaxed">
                      {test.why}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ── Included with every test: core vitals ── */}
        <section className="py-10 px-6 bg-base border-t border-border">
          <div className="max-w-[720px] mx-auto">
            <Reveal>
              <h2 className="text-[1.3rem] sm:text-[1.5rem] font-extrabold text-text-primary font-heading tracking-tight mb-2">
                Included with every test
              </h2>
              <p className="text-[15px] text-text-secondary mb-6">
                Every visit also captures your core vitals at no extra cost, so your lab results are read in the full context of your body.
              </p>
            </Reveal>
            <Reveal delay={0.05}>
              <div className="flex flex-wrap gap-2.5">
                {VITALS.map((v) => (
                  <span
                    key={v}
                    className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-text-primary bg-card rounded-pill px-4 py-2 border border-border"
                  >
                    <Check size={14} className="text-primary shrink-0" />
                    {v}
                  </span>
                ))}
              </div>
            </Reveal>
          </div>
        </section>

        {/* ── Preparation ── */}
        <section className="py-10 px-6 bg-section-alt border-t border-border">
          <div className="max-w-[720px] mx-auto">
            <Reveal>
              <h2 className="text-[1.3rem] sm:text-[1.5rem] font-extrabold text-text-primary font-heading tracking-tight mb-3">
                How to prepare
              </h2>
              <p className="text-[15px] text-text-secondary leading-relaxed">
                {panel.preparation}
              </p>
            </Reveal>
          </div>
        </section>

        {/* ── How it works ── */}
        <section className="py-12 px-6 bg-base border-t border-border">
          <div className="max-w-[720px] mx-auto">
            <Reveal>
              <h2 className="text-[1.3rem] sm:text-[1.5rem] font-extrabold text-text-primary font-heading tracking-tight mb-6">
                How it works
              </h2>
            </Reveal>
            <Reveal delay={0.05}>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  { num: "1", title: "Book online", desc: "Sign up and select this panel. Choose a partner lab near you or book home sample collection." },
                  { num: "2", title: "Get tested", desc: `A quick ${panel.sampleType.toLowerCase()} sample. It takes about 15 minutes, at a lab or at home.` },
                  { num: "3", title: "See results", desc: `Doctor-reviewed results in ${panel.turnaround}, with every marker explained in plain language.` },
                ].map((s) => (
                  <div key={s.num} className="flex gap-3 items-start bg-card border border-border rounded-card p-4">
                    <span className="w-7 h-7 rounded-full bg-primary flex items-center justify-center shrink-0 text-white text-[12px] font-bold">
                      {s.num}
                    </span>
                    <div>
                      <p className="text-[14px] font-bold text-text-primary mb-0.5">{s.title}</p>
                      <p className="text-[13px] text-text-secondary leading-snug">{s.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </section>

        {/* ── Track your results in the app ── */}
        <section className="py-12 px-6 bg-section-alt border-t border-border">
          <div className="max-w-[720px] mx-auto">
            <Reveal>
              <span className="inline-block text-[12px] font-bold text-primary uppercase tracking-[0.12em] mb-2">
                After your test
              </span>
              <h2 className="text-[1.3rem] sm:text-[1.5rem] font-extrabold text-text-primary font-heading tracking-tight mb-2">
                Track your results in the app
              </h2>
              <p className="text-[15px] text-text-secondary leading-relaxed mb-6 max-w-[560px]">
                Your results don't just arrive once and disappear. They live in your BetterHealth dashboard, so you can follow your health over time, not just today.
              </p>
            </Reveal>
            <Reveal delay={0.05}>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {TRACKING.map((t) => (
                  <div key={t.title} className="bg-card border border-border rounded-card p-5">
                    <t.icon size={22} className="text-primary mb-3" />
                    <p className="text-[15px] font-bold text-text-primary font-heading mb-1.5">{t.title}</p>
                    <p className="text-[13px] text-text-secondary leading-snug">{t.desc}</p>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </section>

        {/* ── FAQs ── */}
        {panel.faqs?.length > 0 && (
          <section className="py-12 px-6 bg-section-alt border-t border-border">
            <div className="max-w-[720px] mx-auto">
              <Reveal>
                <h2 className="text-[1.3rem] sm:text-[1.5rem] font-extrabold text-text-primary font-heading tracking-tight mb-6">
                  Common questions about {panel.name}
                </h2>
              </Reveal>
              <Reveal delay={0.05}>
                <div className="bg-card border border-border rounded-card px-5">
                  {panel.faqs.map((faq, i) => (
                    <FaqItem key={i} q={faq.q} a={faq.a} />
                  ))}
                </div>
              </Reveal>
            </div>
          </section>
        )}

        {/* ── CTA ── */}
        <section className="py-14 px-6 bg-primary relative overflow-hidden border-t border-border">
          <GradientOrb color="green" size="500px" className="top-[-20%] right-[-10%] opacity-30" />
          <div className="max-w-[520px] mx-auto text-center relative z-10">
            <Reveal>
              <h2 className="text-[1.5rem] sm:text-[2rem] font-extrabold text-white font-heading tracking-tight mb-3">
                Ready to book {panel.name}?
              </h2>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="text-[15px] text-white/80 leading-relaxed mb-6">
                {panel.price} · {panel.tests.length} tests · Results in {panel.turnaround}
              </p>
            </Reveal>
            <Reveal delay={0.2}>
              <a
                href={joinUrl({ panel: panelCode(panel.slug) })}
                className="inline-flex items-center justify-center gap-2 bg-white text-primary rounded-btn px-8 py-3.5 text-[15px] font-bold font-heading transition-all hover:-translate-y-0.5 hover:shadow-lg no-underline"
              >
                Book {panel.name} <ArrowRight size={16} />
              </a>
              <button
                type="button"
                onClick={openCall}
                className="mt-4 block w-full cursor-pointer border-none bg-transparent p-0 text-[14.5px] font-semibold text-white/90 underline underline-offset-4 hover:text-white"
              >
                {CALL_COPY.open}
              </button>
            </Reveal>
          </div>
        </section>

        {/* ── Related ── */}
        {(relatedPanels.length > 0 || relatedSingleTest) && (
          <section className="py-12 px-6 bg-base border-t border-border">
            <div className="max-w-[720px] mx-auto">
              <Reveal>
                <h2 className="text-[1.3rem] sm:text-[1.5rem] font-extrabold text-text-primary font-heading tracking-tight mb-6">
                  You might also consider
                </h2>
              </Reveal>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {relatedPanels.map((p, i) => (
                  <Reveal key={p.slug} delay={i * 0.05}>
                    <Link
                      to={`/book-tests/${p.slug}`}
                      className="rounded-card border border-border bg-card p-4 hover:border-primary/30 transition-all no-underline block h-full"
                    >
                      <span className="inline-block text-[10px] font-bold text-primary uppercase tracking-[0.1em] mb-2">{p.name}</span>
                      <h3 className="text-[16px] font-extrabold text-text-primary font-heading mb-1">{p.displayName}</h3>
                      <p className="text-[12px] text-text-muted mb-2">{p.tests.length} tests</p>
                      <span className="text-[13px] text-primary font-semibold inline-flex items-center gap-1">
                        Learn more <ArrowRight size={12} />
                      </span>
                    </Link>
                  </Reveal>
                ))}
                {relatedSingleTest && (
                  <Reveal delay={relatedPanels.length * 0.05}>
                    <Link
                      to={`/test/${relatedSingleTest.slug}`}
                      className="rounded-card border border-border bg-card p-4 hover:border-primary/30 transition-all no-underline block h-full"
                    >
                      <span className="inline-block text-[10px] font-bold text-primary uppercase tracking-[0.1em] mb-2">Single test</span>
                      <h3 className="text-[16px] font-extrabold text-text-primary font-heading mb-1">{relatedSingleTest.name}</h3>
                      <p className="text-[12px] text-text-muted mb-2">Individual test</p>
                      <span className="text-[13px] text-primary font-semibold inline-flex items-center gap-1">
                        Learn more <ArrowRight size={12} />
                      </span>
                    </Link>
                  </Reveal>
                )}
              </div>
            </div>
          </section>
        )}
      </main>
      <Footer />

      {/* Mobile booking bar: most ad traffic is on phones. */}
      <div
        aria-hidden={!showStickyCta}
        className={`sm:hidden fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 backdrop-blur px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))] flex items-center justify-between gap-3 transition-transform duration-300 ${
          showStickyCta ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <div className="min-w-0">
          <p className="text-[12px] text-text-muted leading-tight truncate">{panel.displayName}</p>
          <p className="text-[18px] font-extrabold text-text-primary font-heading leading-tight">{panel.price}</p>
        </div>
        <div className="shrink-0 flex items-center gap-2">
          <button
            type="button"
            onClick={openCall}
            tabIndex={showStickyCta ? 0 : -1}
            className="cursor-pointer inline-flex items-center rounded-btn border border-border bg-transparent px-3.5 py-3 text-[14px] font-semibold text-text-primary"
          >
            {CALL_COPY.stickyCall}
          </button>
          <a
            href={joinUrl({ panel: panelCode(panel.slug) })}
            tabIndex={showStickyCta ? 0 : -1}
            className="inline-flex items-center gap-2 bg-primary hover:bg-primary-dark text-white rounded-btn px-5 py-3 text-[15px] font-bold font-heading no-underline"
          >
            Book now <ArrowRight size={16} />
          </a>
        </div>
      </div>
    </div>
  );
}
