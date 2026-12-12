import { useEffect, useRef, useState } from "react";

const OFFSETS = {
  up: "translateY(40px)",
  down: "translateY(-40px)",
  left: "translateX(40px)",
  right: "translateX(-40px)",
  none: "none",
};

const EASE = "cubic-bezier(0.16, 1, 0.3, 1)";

/**
 * Fades its children in the first time they scroll into view.
 *
 * Plain CSS and one IntersectionObserver rather than framer-motion: this is on
 * almost every page, and pulling in the 44 KB animation library for a fade put
 * it in front of the package pages our ads open, on mobile data. Same look as
 * the framer version it replaced (offset, easing, 60px margin, once only).
 *
 * `duration` defaults to the site-wide 0.7s. Long paid-campaign pages pass
 * something shorter: a reader flicking down a 12,000px landing page can outrun a
 * 0.7s fade and meet a screen of blank cream, which on a page bought by the
 * click is a bounce rather than a missed animation.
 */
export default function Reveal({ children, delay = 0, direction = "up", className = "", duration = 0.7 }) {
  const ref = useRef(null);
  // Without IntersectionObserver (very old browsers, the build's pre-render)
  // the content simply shows.
  const [shown, setShown] = useState(() => typeof IntersectionObserver === "undefined");

  useEffect(() => {
    const el = ref.current;
    if (!el || shown) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShown(true);
          observer.disconnect();
        }
      },
      { rootMargin: "-60px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [shown]);

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: shown ? 1 : 0,
        transform: shown ? "none" : OFFSETS[direction] || OFFSETS.up,
        transition: `opacity ${duration}s ${EASE} ${delay}s, transform ${duration}s ${EASE} ${delay}s`,
      }}
    >
      {children}
    </div>
  );
}
