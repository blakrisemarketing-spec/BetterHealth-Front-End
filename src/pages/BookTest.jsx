import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check } from "lucide-react";
import Seo from "../components/Seo";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import Reveal from "../components/ui/Reveal";
import BookHero from "../components/book/BookHero";
import panoramaPhoto from "../assets/screening-bundles/panorama-bundle.webp";
import alphaPhoto from "../assets/screening-bundles/alpha-bundle.webp";
import empressPhoto from "../assets/screening-bundles/empress-bundle.webp";
import dialicsPhoto from "../assets/screening-bundles/dialics-bundle.webp";
import cardionPhoto from "../assets/screening-bundles/cardion-bundle.webp";
import metabolixPhoto from "../assets/screening-bundles/metabolix-bundle.webp";
import privaraPhoto from "../assets/screening-bundles/privara-bundle.webp";
import sparkPhoto from "../assets/screening-bundles/spark-bundle.webp";
import shieldPhoto from "../assets/screening-bundles/shield-bundle.webp";
import { testPanels, singleTests } from "../data/content";
import { joinUrl } from "../lib/app-links";
import {
  usePricingCatalogue,
  withBackendPanelPrices,
  withBackendSingleTestPrices,
} from "../lib/pricing-catalogue";

const WHATSAPP_URL = "https://wa.me/233268596410";

// One screening-day photo per package, keyed by slug. A package without one
// gets a branded header instead.
const PANEL_PHOTOS = {
  panorama: { src: panoramaPhoto, alt: "A BetterHealth nurse going over results on a tablet with a man at a screening day" },
  alpha: { src: alphaPhoto, alt: "A BetterHealth nurse checking a man's blood pressure at a screening day" },
  empress: { src: empressPhoto, alt: "A BetterHealth nurse talking with a woman during a blood pressure check" },
  dialics: { src: dialicsPhoto, alt: "A BetterHealth nurse doing a finger-prick blood sugar check on a woman" },
  cardion: { src: cardionPhoto, alt: "A BetterHealth nurse listening to an older man's heart with a stethoscope" },
  metabolix: { src: metabolixPhoto, alt: "A BetterHealth phlebotomist taking a blood sample from a man's arm" },
  privara: { src: privaraPhoto, alt: "A young woman talking privately with a BetterHealth nurse behind a screen" },
  spark: { src: sparkPhoto, alt: "A couple holding hands while talking with a BetterHealth nurse" },
  shield: { src: shieldPhoto, alt: "A BetterHealth nurse pricking a tired young man's finger for a malaria test" },
};

// "all" shows every package; the rest filter by the `concerns` field on each panel.
const CONCERNS = [
  { key: "all",       label: "Show all" },
  { key: "everything", label: "Check everything" },
  { key: "general",   label: "General check-up" },
  { key: "diabetes",  label: "Blood sugar" },
  { key: "heart",     label: "Heart & cholesterol" },
  { key: "liver",     label: "Kidneys & liver" },
  { key: "fever",     label: "Feeling unwell" },
  { key: "men",       label: "Men's health" },
  { key: "women",     label: "Women's health" },
  { key: "fertility", label: "Trying to conceive" },
  { key: "sti",       label: "Sexual health" },
];


export default function BookTestPage() {
  const [concern, setConcern] = useState("all");

  // The hero can pick a concern: filter the grid and bring it into view.
  const pickConcern = (key) => {
    setConcern(key);
    document.getElementById("packages")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const backendPrices = usePricingCatalogue();
  const pricedPanels = withBackendPanelPrices(testPanels, backendPrices);
  const pricedSingleTests = withBackendSingleTestPrices(singleTests, backendPrices);

  const shownPanels =
    concern === "all" ? pricedPanels : pricedPanels.filter((p) => p.concerns.includes(concern));

  return (
    <div className="bg-base min-h-screen overflow-x-hidden">
      <Seo route="book-tests" />
      <Nav />
      <main>
        <BookHero
          concerns={CONCERNS.filter((c) => c.key !== "all")}
          onConcern={pickConcern}
        />

        {/* ── Packages: one grid, filtered by concern ── */}
        <section
          id="packages"
          data-track-section="packages"
          className="py-14 lg:py-20 px-6 bg-section-alt scroll-mt-20"
        >
          <div className="max-w-[1120px] mx-auto">
            <Reveal>
              <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-3 mb-6">
                <div>
                  <h2 className="text-[1.7rem] sm:text-[2.2rem] font-extrabold text-text-primary font-heading tracking-tight mb-2">
                    Test packages
                  </h2>
                  <p className="text-[15px] text-text-secondary">
                    What's on your mind? Pick one to narrow the list.
                  </p>
                </div>
                <p className="text-[14px] text-text-muted">
                  {shownPanels.length} of {pricedPanels.length} packages
                </p>
              </div>
            </Reveal>

            <div
              data-track-section="concern_picker"
              role="group"
              aria-label="Filter packages by health concern"
              className="flex gap-2 overflow-x-auto pb-2 mb-8 -mx-6 px-6 sm:mx-0 sm:px-0 sm:flex-wrap [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {CONCERNS.map((c) => {
                const active = concern === c.key;
                return (
                  <button
                    key={c.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setConcern(c.key)}
                    className={`shrink-0 rounded-pill px-4 py-2 text-[14px] font-semibold border transition-colors cursor-pointer ${
                      active
                        ? "bg-text-primary border-text-primary text-white"
                        : "bg-card border-border text-text-primary hover:border-text-primary/40"
                    }`}
                  >
                    {c.label}
                  </button>
                );
              })}
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-5">
              {shownPanels.map((panel) => (
                <PanelCard key={panel.slug} panel={panel} />
              ))}
            </div>
          </div>
        </section>

        {/* ── Single tests ── */}
        <section data-track-section="single_tests" className="py-14 lg:py-20 px-6">
          <div className="max-w-[1120px] mx-auto grid lg:grid-cols-[1fr_2fr] gap-8 lg:gap-14">
            <Reveal>
              <div className="lg:sticky lg:top-28">
                <h2 className="text-[1.7rem] sm:text-[2.2rem] font-extrabold text-text-primary font-heading tracking-tight mb-3">
                  Single tests
                </h2>
                <p className="text-[15px] text-text-secondary leading-relaxed mb-6 max-w-[340px]">
                  Know exactly what you need? Book one test on its own. No package needed.
                </p>
                <a
                  href={joinUrl()}
                  className="inline-flex items-center gap-2 bg-text-primary hover:bg-black text-white rounded-btn px-6 py-3 text-[14px] font-bold font-heading transition-all hover:-translate-y-0.5 no-underline"
                >
                  Book a single test <ArrowRight size={16} />
                </a>
              </div>
            </Reveal>

            <Reveal delay={0.05}>
              <ul className="grid sm:grid-cols-2 gap-x-8 list-none p-0 m-0 border-t border-border">
                {pricedSingleTests.map((test) => (
                  <li key={test.slug} className="border-b border-border">
                    <Link
                      to={`/test/${test.slug}`}
                      className="flex items-center justify-between gap-3 py-4 no-underline group"
                    >
                      <span className="min-w-0 text-[15px] text-text-primary font-medium group-hover:text-primary transition-colors">
                        {test.name}
                      </span>
                      <span className="inline-flex shrink-0 items-center gap-2 text-[14px] font-bold text-text-primary">
                        {test.price}
                        <ArrowRight size={14} className="text-text-muted group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </section>

        {/* ── How it works ── */}
        <section data-track-section="how_it_works" className="py-14 lg:py-20 px-6 bg-section-alt">
          <div className="max-w-[1120px] mx-auto">
            <Reveal>
              <h2 className="text-[1.7rem] sm:text-[2.2rem] font-extrabold text-text-primary font-heading tracking-tight mb-8">
                How it works
              </h2>
            </Reveal>
            <Reveal delay={0.05}>
              <ol className="grid sm:grid-cols-3 gap-8 list-none p-0 m-0">
                {[
                  { title: "Pick a test", desc: "Choose a package or a single test from this page." },
                  { title: "Get tested", desc: "Visit a partner lab or book home collection." },
                  { title: "See results", desc: "A doctor reviews your results, ready in 24 to 48 hours." },
                ].map((s, i) => (
                  <li key={s.title} className="border-t-2 border-text-primary pt-4">
                    <p className="text-[13px] font-bold text-text-muted mb-2">Step {i + 1}</p>
                    <p className="text-[18px] font-extrabold font-heading text-text-primary mb-1">{s.title}</p>
                    <p className="text-[15px] text-text-secondary leading-relaxed">{s.desc}</p>
                  </li>
                ))}
              </ol>
            </Reveal>
            <Reveal delay={0.1}>
              <Link
                to="/how-it-works"
                className="inline-flex items-center gap-2 mt-8 text-primary text-[14px] font-semibold no-underline hover:text-primary-dark transition-colors"
              >
                See the full process <ArrowRight size={16} />
              </Link>
            </Reveal>
          </div>
        </section>

        {/* ── Bottom CTA ── */}
        <section data-track-section="final_cta" className="py-16 lg:py-20 px-6">
          <div className="max-w-[1120px] mx-auto rounded-[28px] bg-text-primary px-6 py-12 sm:px-12 sm:py-14 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="max-w-[520px]">
              <h2 className="text-[1.6rem] sm:text-[2rem] font-extrabold text-white font-heading tracking-tight mb-2">
                Still not sure which test?
              </h2>
              <p className="text-[16px] text-white/70 leading-relaxed">
                Message us on WhatsApp and we'll help you pick. No pressure, no charge.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 shrink-0">
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 bg-white text-text-primary rounded-btn px-7 py-3.5 text-[15px] font-bold font-heading transition-all hover:-translate-y-0.5 no-underline"
              >
                Chat on WhatsApp
              </a>
              <Link
                to="/programs"
                className="inline-flex items-center justify-center gap-2 border border-white/25 text-white rounded-btn px-7 py-3.5 text-[15px] font-bold font-heading transition-all hover:bg-white/10 no-underline"
              >
                Explore health programs
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

function PanelCard({ panel }) {
  const shown = panel.tests.slice(0, 4);
  const more = panel.tests.length - shown.length;
  const photo = PANEL_PHOTOS[panel.slug];

  return (
    <Link
      to={`/book-tests/${panel.slug}`}
      className={`group flex flex-col rounded-card bg-card overflow-hidden no-underline border transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(10,10,10,0.08)] ${
        panel.popular ? "border-primary border-2" : "border-border hover:border-text-primary/20"
      }`}
    >
      <div className="relative aspect-[16/9] overflow-hidden bg-mint">
        {photo ? (
          <img
            src={photo.src}
            alt={photo.alt}
            width="1280"
            height="720"
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="w-full h-full flex items-end justify-between gap-3 p-5 bg-gradient-to-br from-mint to-cream">
            <span className="l-head text-forest text-[40px] leading-none">{panel.name}</span>
            <span className="text-[13px] font-bold text-forest/70 whitespace-nowrap">{panel.tests.length} tests</span>
          </div>
        )}
        {panel.popular && (
          <span className="absolute top-3 left-3 rounded-pill bg-primary text-white px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.06em]">
            Most popular
          </span>
        )}
      </div>

      <div className="flex flex-col flex-1 p-6">
      <div className="mb-3">
        <p className="text-[12px] font-bold text-primary uppercase tracking-[0.1em] mb-1">{panel.name}</p>
        <h3 className="text-[20px] font-extrabold text-text-primary font-heading leading-tight">
          {panel.displayName}
        </h3>
      </div>

      <p className="text-[14px] text-text-secondary leading-relaxed mb-4 line-clamp-3">{panel.why}</p>

      <ul className="list-none p-0 m-0 mb-6 flex flex-col gap-1.5">
        {shown.map((t) => (
          <li key={t} className="flex items-center gap-2 text-[14px] text-text-primary">
            <Check size={14} className="text-primary shrink-0" /> {t}
          </li>
        ))}
        {more > 0 && (
          <li className="text-[14px] text-text-muted pl-[22px]">+ {more} more</li>
        )}
      </ul>

      <div className="mt-auto flex items-center justify-between gap-3 pt-4 border-t border-border">
        <div>
          <p className="text-[20px] font-extrabold text-text-primary font-heading leading-none">{panel.price}</p>
          <p className="text-[12px] text-text-muted mt-1">{panel.tests.length} tests</p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-[14px] font-bold text-primary group-hover:text-primary-dark">
          View details
          <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
      </div>
    </Link>
  );
}
