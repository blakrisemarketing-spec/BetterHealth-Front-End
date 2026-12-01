// Works out what may be reported about a click, section or scroll.
// src/components/SiteAnalytics.jsx listens; src/lib/analytics.js sends.
//
// Clicks inside a page, sections and scroll depth are reported only on the
// pages listed in pageGroup(). That is an allowlist because some pages change
// with a visitor's health answers (tools, guides, the consultation page,
// condition programmes). A button that only appears for some answers gives the
// answer away when it is clicked, even if the event carries no details. A new
// page reports nothing until it is added here, so check that before adding it.
//
// The nav and footer are the same for everyone, so clicks there count on every
// page.

import { APP_BETA_URL } from "../data/app";

const PAGE_GROUPS = {
  "/": "home",
  "/download-app": "download_app",
  "/book-tests": "book_tests",
  "/waitlist": "waitlist",
  "/foundation": "foundation",
  "/for-doctors": "partners",
  "/for-nutritionists": "partners",
  "/for-labs": "partners",
  "/how-it-works": "info",
  "/what-we-test": "info",
  "/about": "info",
  "/faq": "info",
  "/contact": "info",
  "/stories": "info",
};

function cleanPath(pathname) {
  return pathname.replace(/\/+$/, "") || "/";
}

/** The page's group, or null when nothing inside the page may be reported. */
export function pageGroup(pathname) {
  const path = cleanPath(pathname);
  if (Object.hasOwn(PAGE_GROUPS, path)) return PAGE_GROUPS[path];
  // One label for all of them: which test it is names a condition.
  if (/^\/(book-tests|test)\/[^/]+$/.test(path)) return "test_detail";
  return null;
}

/** Where on the page something is, e.g. "home:hero" or "other:nav". */
export function describeLocation(el, pathname) {
  const group = pageGroup(pathname);
  const area = el.closest("[data-track-area]")?.dataset.trackArea;
  const section = el.closest("[data-track-section]")?.dataset.trackSection;
  return {
    allowed: Boolean(group || area),
    group: group || "other",
    location: `${group || "other"}:${area || section || "page"}`,
  };
}

function internalDestination(pathname) {
  const path = cleanPath(pathname);
  if (["/book-tests", "/book", "/pricing"].includes(path)) return "book_tests";
  if (/^\/(book-tests|book|test)\//.test(path)) return "test_detail";
  if (path === "/download-app") return "download_app";
  if (path === "/waitlist") return "waitlist";
  if (path === "/programs") return "programs";
  if (path === "/foundation") return "foundation";
  if (path.startsWith("/consultation")) return "consultation";
  if (path.startsWith("/for-")) return "partners";
  return null;
}

/**
 * What a link is for, as fixed labels, or null if it isn't worth reporting.
 *
 * @returns {null
 *   | { kind: 'get_app', type: 'beta'|'store', method: string }
 *   | { kind: 'contact', method: string }
 *   | { kind: 'cta', destination: string }}
 */
export function classifyLink(anchor) {
  const href = anchor.getAttribute("href") || "";
  if (!href || href.startsWith("#")) return null;

  if (href === APP_BETA_URL) {
    const store = anchor.dataset.trackStore;
    return {
      kind: "get_app",
      type: "beta",
      method: store === "ios" || store === "android" ? store : "any",
    };
  }

  let url;
  try {
    url = new URL(href, window.location.origin);
  } catch {
    return null;
  }

  if (url.protocol === "tel:") return { kind: "contact", method: "phone" };
  if (url.protocol === "mailto:") return { kind: "contact", method: "email" };

  switch (url.hostname) {
    case "apps.apple.com":
      return { kind: "get_app", type: "store", method: "ios" };
    case "play.google.com":
      return { kind: "get_app", type: "store", method: "android" };
    case "wa.me":
      // wa.me/?text=… shares something with a friend. Only wa.me/<us> is contact.
      return url.pathname === "/" ? null : { kind: "contact", method: "whatsapp" };
    case "app.betterhealth.africa":
      return {
        kind: "cta",
        destination: url.pathname.startsWith("/join") ? "app_join" : "app_sign_in",
      };
    default:
  }

  if (url.origin !== window.location.origin) return null;
  const destination = internalDestination(url.pathname);
  return destination ? { kind: "cta", destination } : null;
}
