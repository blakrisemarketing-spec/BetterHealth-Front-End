import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import {
  trackContactClick,
  trackCtaClick,
  trackFormStart,
  trackGetAppClick,
  trackScrollDepth,
  trackSectionView,
} from "../lib/analytics";
import { classifyLink, describeLocation, pageGroup } from "../lib/site-tracking";

const SAMPLE_MS = 1000;
const SCROLL_STEPS = [25, 50, 75];

function onClick(e) {
  const anchor = e.target.closest?.("a[href]");
  if (!anchor) return;
  const link = classifyLink(anchor);
  if (!link) return;
  const { allowed, group, location } = describeLocation(anchor, window.location.pathname);
  if (!allowed) return;

  if (link.kind === "get_app") {
    trackGetAppClick({ type: link.type, method: link.method, location });
  } else if (link.kind === "contact") {
    trackContactClick({ method: link.method, group, location });
  } else {
    trackCtaClick({ destination: link.destination, location });
  }
}

/**
 * One place that reports clicks, form starts, scroll depth and section views,
 * so new links and forms are covered without wiring each one up. To name a
 * part of a page, add `data-track-section`. For a lead form, add
 * `data-track-form` with the same label its trackLead() call uses.
 */
export default function SiteAnalytics() {
  const { pathname } = useLocation();

  // Capture phase, so this runs before React Router changes the page.
  useEffect(() => {
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  // Each form counts once per page view.
  useEffect(() => {
    const started = new Set();
    const onFocus = (e) => {
      const source = e.target.closest?.("form[data-track-form]")?.dataset.trackForm;
      if (!source || started.has(source)) return;
      started.add(source);
      trackFormStart({ source });
    };
    document.addEventListener("focusin", onFocus);
    return () => document.removeEventListener("focusin", onFocus);
  }, [pathname]);

  // Checked once a second, not on every scroll event. That is light on cheap
  // phones, and it skips whatever someone flicks straight past.
  useEffect(() => {
    const group = pageGroup(pathname);
    if (!group) return undefined;

    const seenSections = new Set();
    const seenSteps = new Set();
    let previous = null;

    const sample = () => {
      if (document.visibilityState !== "visible") return;

      const current =
        document
          .elementFromPoint(window.innerWidth / 2, window.innerHeight / 2)
          ?.closest("[data-track-section]") || null;
      // The same section on two checks in a row means they stopped on it.
      if (current && current === previous) {
        const name = current.dataset.trackSection;
        if (!seenSections.has(name)) {
          seenSections.add(name);
          trackSectionView({ location: `${group}:${name}` });
        }
      }
      previous = current;

      // Not scrolled yet: a short page, or one still loading, already shows
      // most of its height and would look as if it had been read.
      if (window.scrollY <= 0) return;
      const height = document.documentElement.scrollHeight;
      const reached = ((window.scrollY + window.innerHeight) / height) * 100;
      for (const percent of SCROLL_STEPS) {
        if (reached >= percent && !seenSteps.has(percent)) {
          seenSteps.add(percent);
          trackScrollDepth({ percent, group });
        }
      }
    };

    const timer = setInterval(sample, SAMPLE_MS);
    return () => clearInterval(timer);
  }, [pathname]);

  return null;
}
