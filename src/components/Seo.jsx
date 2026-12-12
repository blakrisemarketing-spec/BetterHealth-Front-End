import { useEffect, useLayoutEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { pageUrl } from "./structured-data.js";

// The site-wide SEO table (src/data/seo-static.js) holds every page's entry, and
// building it pulls in the free tools, the programme copy and the whole test
// catalogue: about 110 KB gzipped, more than React. Imported up front, every
// page waited for it before showing anything, which on a phone on mobile data
// put the hero 8-9 s out. The pre-rendered HTML already carries the right tags
// for the page a visitor lands on (vite.config.js), so the table is only
// fetched once they move to another page, or when a test page's live price
// differs from the baked one (its caller then passes `price`). Most ad visitors
// read one page and leave, and on mobile data the table is ~75 KB they never use.
let table = null;
const loadTable = () =>
  import("../data/seo-static").then((module) => (table = module));

const landingPath = typeof window === "undefined" ? null : window.location.pathname;
const trimSlash = (path) => path.replace(/\/+$/, "") || "/";
const isLandingPage = (route) =>
  route !== undefined && landingPath !== null && trimSlash(landingPath) === trimSlash(`/${route}`);

/**
 * Single source of per-route SEO. Reads the same data the build-time pre-render
 * in vite.config.js uses, so the client-side <head> and the static pre-rendered
 * HTML never drift apart. Every page renders exactly one of these.
 *
 * Usage: <Seo route="book-tests" />, or <Seo route="" /> for the homepage.
 * Test pages pass `price` so the MedicalTest offer carries the price the visitor
 * is shown. Pages with no public URL of their own (404, deleteme) pass `seo` and
 * no route, and get no canonical.
 */
export default function Seo({ route, seo, price }) {
  const [data, setData] = useState(table);
  // Nothing to change on the page the visitor landed on unless the price moved.
  const needed = !(isLandingPage(route) && !price);

  useEffect(() => {
    if (data || !needed) return;
    let live = true;
    // A failed load leaves the pre-rendered tags in place, which are right for
    // the page the visitor landed on.
    loadTable()
      .then((module) => live && setData(module))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [data, needed]);

  // Blog pages pass `seo` directly: their entries are built from the article
  // registry, which must not be reachable from the other pages' bundles.
  const page = !data
    ? null
    : seo ||
      (route === ""
        ? data.HOME_SEO
        : price
          ? data.seoWithPrice(route, price)
          : data.STATIC_ROUTE_SEO[route]);

  // React appends its own tags and never adopts the ones already in the HTML,
  // so without this every page ends up with two descriptions, two canonicals
  // and two copies of its JSON-LD (Google reports a duplicate FAQPage as an
  // error). Layout effects run after React has inserted its tags, so the page
  // is never without them.
  useLayoutEffect(() => {
    if (!page) return;
    document.head.querySelectorAll("[data-static-seo]").forEach((el) => el.remove());
  }, [page]);

  if (!page) return null;

  const url = route === undefined ? null : pageUrl(route);
  const image = page.image || data.DEFAULT_OG_IMAGE;
  const ogTitle = page.ogTitle || page.title;
  const ogDescription = page.ogDescription || page.description;
  const jsonld = page.jsonld
    ? Array.isArray(page.jsonld)
      ? page.jsonld
      : [page.jsonld]
    : [];

  return (
    <Helmet>
      <title>{page.title}</title>
      <meta name="description" content={page.description} />
      {/* Paid-ad landing variants opt out of the index: several near-identical
          pages targeting one intent is the classic doorway-page pattern, and
          they'd compete with each other. They still need full OG tags so the
          ad's link preview renders. */}
      {page.noindex && <meta name="robots" content="noindex, follow" />}
      {url && <link rel="canonical" href={url} />}
      <meta property="og:type" content={page.ogType || "website"} />
      {url && <meta property="og:url" content={url} />}
      <meta property="og:title" content={ogTitle} />
      <meta property="og:description" content={ogDescription} />
      <meta property="og:image" content={image} />
      <meta property="og:image:alt" content={page.imageAlt || page.title} />
      <meta property="og:site_name" content="BetterHealth Africa" />
      <meta property="twitter:card" content="summary_large_image" />
      <meta property="twitter:title" content={ogTitle} />
      <meta property="twitter:description" content={ogDescription} />
      <meta property="twitter:image" content={image} />
      {jsonld.map((data, i) => (
        <script key={i} type="application/ld+json">
          {JSON.stringify(data)}
        </script>
      ))}
    </Helmet>
  );
}
