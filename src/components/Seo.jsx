import { useLayoutEffect } from "react";
import { Helmet } from "react-helmet-async";
import { HOME_SEO, STATIC_ROUTE_SEO, DEFAULT_OG_IMAGE } from "../data/seo-static";
import { pageUrl } from "./structured-data.js";

/**
 * Single source of per-route SEO. Reads the same data the build-time pre-render
 * in vite.config.js uses, so the client-side <head> and the static pre-rendered
 * HTML never drift apart. Every page renders exactly one of these.
 *
 * Usage: <Seo route="book-tests" />, or <Seo route="" /> for the homepage.
 * Pages with no public URL of their own (404, deleteme) pass `seo` and no
 * route, and get no canonical.
 */
export default function Seo({ route, seo }) {
  // Blog pages pass `seo` directly: their entries are built from the article
  // registry, which must not be reachable from the other pages' bundles.
  const page = seo || (route === "" ? HOME_SEO : STATIC_ROUTE_SEO[route]);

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
  const image = page.image || DEFAULT_OG_IMAGE;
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
