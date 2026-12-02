import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronDown } from "lucide-react";
import logo from "../../assets/logo.png";

// Small shared pieces of the Road to Remission page.

/**
 * Logo only. Paid traffic gets one exit, the form, so there are no links and
 * the logo is not a way home.
 */
export function Masthead({ note, dark = false, noteClass = "" }) {
  return (
    <header className="relative z-10 mx-auto flex w-full max-w-[1180px] items-center justify-between gap-3 px-5 pt-1.5 sm:px-8 sm:pt-5">
      <img
        src={logo}
        alt="BetterHealth Africa"
        width="160"
        height="40"
        className={`h-9 w-auto object-contain sm:h-10 ${dark ? "brightness-0 invert" : ""}`}
      />
      {note && (
        <span className={`text-[12.5px] font-semibold tracking-wide ${dark ? "text-white/75" : "text-[#5D6A65]"} ${noteClass}`}>
          {note}
        </span>
      )}
    </header>
  );
}

/**
 * A bottom bar on phones once the visitor has scrolled past the first form and
 * before they reach the last one, so the call is always one tap away.
 */
export function StickyAsk({ watch = [], label = "Ask for a call", sub, onClick, className = "" }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const nodes = watch.map((sel) => document.querySelector(sel)).filter(Boolean);
    if (!nodes.length || typeof IntersectionObserver === "undefined") return;
    const visible = new Map();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => visible.set(e.target, e.isIntersecting));
        const anyVisible = [...visible.values()].some(Boolean);
        setShow(!anyVisible && window.scrollY > 300);
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    nodes.forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, [watch]);

  return (
    <div
      aria-hidden={!show}
      className={`fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(12px,env(safe-area-inset-bottom))] pt-2 transition-transform duration-300 md:hidden ${
        show ? "translate-y-0" : "pointer-events-none translate-y-[120%]"
      }`}
    >
      <button
        type="button"
        tabIndex={show ? 0 : -1}
        onClick={onClick}
        className={`flex w-full items-center justify-between gap-3 rounded-full px-5 py-3.5 text-left shadow-[0_12px_30px_-10px_rgba(0,0,0,0.45)] ${className}`}
      >
        <span className="flex flex-col">
          <span className="text-[15px] font-bold leading-tight">{label}</span>
          {sub && <span className="text-[12px] leading-tight opacity-75">{sub}</span>}
        </span>
        <ArrowRight size={20} />
      </button>
    </div>
  );
}

export function FaqList({ items, className = "", qClass = "", aClass = "", lineClass = "border-black/10", ...rest }) {
  return (
    <div {...rest} className={className}>
      {items.map((f) => (
        <details key={f.q} className={`group border-b py-4 ${lineClass}`}>
          <summary className={`flex cursor-pointer list-none items-center justify-between gap-4 ${qClass}`}>
            {f.q}
            <ChevronDown size={18} className="shrink-0 opacity-60 transition-transform group-open:rotate-180" />
          </summary>
          <p className={`mt-2.5 ${aClass}`}>{f.a}</p>
        </details>
      ))}
    </div>
  );
}

export function MiniFooter({ dark = false }) {
  const tone = dark ? "text-white/55" : "text-[#7A8581]";
  return (
    <footer className={`mx-auto flex max-w-[1180px] flex-wrap items-center justify-between gap-3 px-5 py-8 text-[12.5px] sm:px-8 ${tone}`}>
      <span>© {new Date().getFullYear()} BetterHealth Africa · Accra, Ghana</span>
      <span className="flex gap-4">
        <Link to="/privacy" className={`${tone} no-underline hover:underline`}>Privacy</Link>
        <Link to="/terms" className={`${tone} no-underline hover:underline`}>Terms</Link>
      </span>
    </footer>
  );
}
