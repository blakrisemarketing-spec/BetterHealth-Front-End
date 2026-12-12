import { ArrowRight } from "lucide-react";
import Reveal from "../ui/Reveal";

// The concerns most people start from. The full list is on the filter below.
const HERO_CONCERNS = ["everything", "diabetes", "heart", "women", "men", "fertility"];

/* The photo fills the first screen, with a short headline over it and the
   concern picker built in: a tap filters the packages below. */
export default function BookHero({ concerns, onConcern }) {
  const chips = HERO_CONCERNS.map((key) => concerns.find((c) => c.key === key)).filter(Boolean);

  return (
    <section data-track-section="hero" className="px-2 sm:px-3 pt-[84px] sm:pt-[96px]">
      <div className="relative overflow-hidden rounded-[28px] sm:rounded-[36px] min-h-[580px] sm:h-[calc(100svh-104px)] sm:max-h-[800px] flex items-end">
        <picture>
          {/* A phone shows only a strip 70% of the way across the photo
              (scripts/phone-hero-crops.sh): a third of the download. */}
          <source media="(max-width: 639px)" srcSet="/photos/page-book-phone.webp" />
          <img
            src="/photos/page-book.webp"
            alt="A BetterHealth phlebotomist taking a blood sample from a woman at her office desk"
            width="1536"
            height="1024"
            loading="eager"
            fetchPriority="high"
            className="absolute inset-0 w-full h-full object-cover object-[70%_center] sm:object-center"
          />
        </picture>
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-black/50 via-black/5 to-transparent" />

        <div className="relative w-full max-w-[1180px] mx-auto px-5 sm:px-10 pt-[260px] sm:pt-0 pb-8 sm:pb-12">
          <Reveal>
            <h1 className="l-head text-white leading-[0.96] text-[48px] sm:text-[72px] lg:text-[88px] mb-7 sm:mb-9">
              Find the
              <br />
              <span className="text-[#7FD3A8]">right test.</span>
            </h1>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="flex flex-wrap gap-2 max-w-[760px]">
              {chips.map((c) => (
                <button
                  key={c.key}
                  type="button"
                  onClick={() => onConcern(c.key)}
                  className="rounded-pill bg-white text-text-primary px-4 py-2.5 text-[14px] sm:text-[15px] font-semibold border-none cursor-pointer hover:bg-mint transition-colors"
                >
                  {c.label}
                </button>
              ))}
              <a
                href="#packages"
                className="inline-flex items-center gap-1.5 rounded-pill border border-white/40 px-4 py-2.5 text-[14px] sm:text-[15px] font-semibold text-white no-underline hover:bg-white/10 transition-colors"
              >
                All tests <ArrowRight size={15} />
              </a>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
