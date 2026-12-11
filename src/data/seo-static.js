// Per-route SEO for every NON-BLOG route. Split out of seo.js so that importing
// SEO does not drag in the blog corpus: src/data/blog/index.js statically imports
// all 67 article files (~1.2MB of prose), and 23 pages that render no blog content
// were paying for it. The client-side <Seo> component reads THIS module; only the
// build-time pre-render (vite.config.js) reads seo.js, which adds the blog routes.
//
// Blog routes live in seo.js + src/data/blog/article-seo.js. The homepage ('/')
// uses index.html directly.
import { faqSections, testPanels, singleTests } from "./content.js";
import {
  getAppSchema,
  getMedicalWebPageSchema,
  getBreadcrumbSchema,
  pageUrl,
} from "../components/structured-data.js";
import { WELLNESS_CONSULTATION_SEO } from "./wellness-consultation-seo.js";
import { ROAD_TO_REMISSION_SEO } from "./road-to-remission.js";
import { GUIDES } from "./guides/index.js";
import { TOOLS } from "./tools/index.js";
import { getTestDetail } from "./test-details.js";
import { getSingleTestDetail } from "./single-test-details.js";
import { PANEL_CODES, SINGLE_TEST_CODES } from "./app-catalogue.js";
import pricingSnapshot from "./pricing-snapshot.json";
import ogCards from "./og-images.json";

export const SITE_URL = "https://www.betterhealth.africa";
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og-image.png`;

// Each page's own 1200x630 link-preview card, rendered from its built H1 by
// scripts/build-og-images.py. A route missing from og-images.json (a page added
// since the script last ran) falls back to DEFAULT_OG_IMAGE. A page that sets
// `keepImage: true` keeps its own hand-made `image`.
const OG_CARD_ROUTES = new Set(ogCards.routes);
export function ogCard(route) {
  if (!OG_CARD_ROUTES.has(route)) return null;
  return `${SITE_URL}/og/${route ? route.replaceAll("/", "--") : "home"}.jpg`;
}
// Stable lastmod for static pages so the sitemap doesn't churn every build.
// Bump when the marketing pages get a meaningful content update. Blog routes
// carry their own per-article dateModified instead, and a page can set its own
// `lastmod`. The legal pages use the date their page file last changed in git,
// which is not the date printed on the page.
export const SITE_LASTMOD = "2026-12-01";

// FAQ rich-results schema — built from the same Q&A the /faq page renders, so the
// structured data always matches the visible content (a Google requirement).
const FAQ_JSONLD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqSections
    .flatMap((s) => s.items)
    .map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
};

// Test panel schema — built from the same public prices the /book-tests page renders.
const PANEL_PRICES = testPanels
  .map((p) => Number(String(p.price).replace(/[^\d.]/g, "")))
  .filter((n) => n > 0);
const PRICING_JSONLD = {
  "@context": "https://schema.org",
  "@type": "Product",
  name: "BetterHealth Africa health tests",
  description:
    "Single health tests and focused panels with home or in-lab sample collection in Ghana.",
  brand: { "@type": "Brand", name: "BetterHealth Africa" },
  offers: {
    "@type": "AggregateOffer",
    priceCurrency: "GHS",
    lowPrice: String(Math.min(...PANEL_PRICES)),
    highPrice: String(Math.max(...PANEL_PRICES)),
    offerCount: PANEL_PRICES.length,
    url: `${SITE_URL}/book-tests`,
  },
};

const FOUNDATION_JSONLD = {
  "@context": "https://schema.org",
  "@type": "NGO",
  name: "100 Healthy Years Foundation",
  alternateName: "BetterHealth Africa Foundation",
  url: `${SITE_URL}/foundation`,
  logo: `${SITE_URL}/foundation-og.jpg`,
  description:
    "Community health screening for working-age adults across Ghana, run with partner organisations. Partners cover the lab tests; the foundation provides the doctors, logistics, results platform and health education.",
  areaServed: { "@type": "Country", name: "Ghana" },
  sameAs: [
    "https://www.facebook.com/profile.php?id=61586528918760",
    "https://www.instagram.com/betterhealth.africa",
    "https://x.com/BHealth_africa",
    "https://www.tiktok.com/@betterhealth.africa",
  ],
};

// "What We Test — BetterHealth Africa" -> "What We Test" (breadcrumb label).
const shortName = (title) => title.split(/[—|]/)[0].trim();

// Panel detail pages (/book-tests/<slug>). Without a prerendered file the
// LiteSpeed SPA fallback serves these with a 404 status, which Meta rejects as
// an ad destination. src/pages/TestDetail.jsx renders this same entry, with the
// live price swapped in (seoWithPrice below). The price here is the baked
// snapshot, which is also what the page shows first.
const PANEL_ROUTE_SEO = Object.fromEntries(
  testPanels.flatMap((base) => {
    const panel = getTestDetail(base.slug);
    if (!panel) return [];
    const route = `book-tests/${panel.slug}`;
    const url = pageUrl(route);
    const title = `${panel.displayName} (${panel.name}) | BetterHealth Africa`;
    const jsonld = [
      {
        "@context": "https://schema.org",
        "@type": "MedicalTest",
        name: `${panel.displayName} (${panel.name} Panel)`,
        description: panel.description,
        url,
        provider: {
          "@type": "MedicalOrganization",
          name: "BetterHealth Africa",
          url: SITE_URL,
        },
        usesDevice: { "@type": "MedicalDevice", name: "Laboratory analysis" },
        ...(panel.price && {
          offers: {
            "@type": "Offer",
            priceCurrency: "GHS",
            price: String(
              pricingSnapshot.panelsByCode?.[PANEL_CODES[panel.slug] || panel.slug]?.amount ??
                panel.price,
            ).replace(/[^\d.]/g, ""),
            url,
            availability: "https://schema.org/InStock",
          },
        }),
      },
      ...(panel.faqs?.length
        ? [
            {
              "@context": "https://schema.org",
              "@type": "FAQPage",
              mainEntity: panel.faqs.map((f) => ({
                "@type": "Question",
                name: f.q,
                acceptedAnswer: { "@type": "Answer", text: f.a },
              })),
            },
          ]
        : []),
      getBreadcrumbSchema([
        { name: "Home", url: pageUrl("") },
        { name: "Book Tests", url: pageUrl("book-tests") },
        { name: `${panel.displayName} (${panel.name})`, url },
      ]),
    ];
    return [[route, { title, description: panel.seoDescription || panel.description, image: DEFAULT_OG_IMAGE, jsonld }]];
  }),
);

// Single-test detail pages (/test/<slug>). Same defect as the panel pages
// above, on the other half of the catalogue: without a prerendered file the
// LiteSpeed rewrite in public/.htaccess returns a real 404 for these URLs, so
// crawlers, social scrapers and ad reviewers see a 404 even though React still
// renders the page for humans. src/pages/SingleTestDetail.jsx renders this same
// entry, with the live price swapped in (seoWithPrice below). The offer price is the baked catalogue snapshot (what the page shows on
// first paint), falling back to content.js only for a test the snapshot lacks:
// the content.js fallbacks drift, and crawlers were reading FBC at GHS 150 when
// it sells for GHS 49. The MedicalWebPage node is declared here rather than via MEDICAL_ROUTES
// because the auto-derived name would be the whole "<test>: <subtitle>" title.
const SINGLE_TEST_ROUTE_SEO = Object.fromEntries(
  singleTests.flatMap((base) => {
    const test = getSingleTestDetail(base.slug);
    if (!test) return [];
    const route = `test/${test.slug}`;
    const url = pageUrl(route);
    // The page's own description is too long for a search result, so each test
    // has a short one written for search. The schema keeps the page's.
    const title = `${test.seoTitle || `${test.name} in Ghana`} | BetterHealth Africa`;
    const jsonld = [
      getMedicalWebPageSchema({
        url,
        name: test.name,
        description: test.description,
      }),
      {
        "@context": "https://schema.org",
        "@type": "MedicalTest",
        name: test.name,
        description: test.description,
        url,
        provider: {
          "@type": "MedicalOrganization",
          name: "BetterHealth Africa",
          url: SITE_URL,
        },
        offers: {
          "@type": "Offer",
          priceCurrency: "GHS",
          price: String(
            pricingSnapshot.testsByCode?.[SINGLE_TEST_CODES[test.slug]]?.amount ?? test.price,
          ).replace(/[^\d.]/g, ""),
          url,
          availability: "https://schema.org/InStock",
        },
      },
      ...(test.faqs?.length
        ? [
            {
              "@context": "https://schema.org",
              "@type": "FAQPage",
              mainEntity: test.faqs.map((f) => ({
                "@type": "Question",
                name: f.q,
                acceptedAnswer: { "@type": "Answer", text: f.a },
              })),
            },
          ]
        : []),
      getBreadcrumbSchema([
        { name: "Home", url: pageUrl("") },
        { name: "Book Tests", url: pageUrl("book-tests") },
        { name: test.name, url },
      ]),
    ];
    return [[route, { title, description: test.seoDescription || test.description, image: DEFAULT_OG_IMAGE, jsonld }]];
  }),
);

// Routes that are primarily medical/health content get a MedicalWebPage node.
const MEDICAL_ROUTES = new Set([
  "how-it-works",
  "what-we-test",
  "stories",
  "book-tests",
  // Panel detail pages and the free health-education guides are medical
  // content too, as are the interactive calculators under /tools.
  ...testPanels.map((p) => `book-tests/${p.slug}`),
  ...GUIDES.map((g) => `guides/${g.slug}`),
  ...TOOLS.map((t) => `tools/${t.slug}`),
]);

// The homepage has no route of its own in the map below: the build writes it
// into index.html itself, and <Seo route=""> reads it in the browser.
export const HOME_SEO = {
  title: "BetterHealth Africa | AI Health App and Lab Tests in Ghana",
  description:
    "Track your calories with just a picture of your food. Book lab tests and monitor over 68 biomarkers, all in one app. Free to use. Built for Ghana.",
  // Google's review of our sign-in screen needs the homepage to say what the
  // app is for and how people sign in. Keep both in these two.
  ogTitle: "BetterHealth Africa | Your Everyday Health App, With Lab Tests Built In",
  ogDescription:
    "An everyday health app built in Ghana: log local meals, track blood pressure and blood sugar, get medicine reminders, and book lab tests with results read by qualified clinicians. Sign in with email, phone, or Google at app.betterhealth.africa.",
  image: ogCard("") || DEFAULT_OG_IMAGE,
  jsonld: [getAppSchema()],
};

// Per-route SEO before auto-derived schema is layered on. Only the page-unique
// schema (NGO/Product/FAQ/Blog) is declared here; MedicalWebPage and
// BreadcrumbList are added automatically below so every page stays consistent.
const RAW_ROUTE_SEO = {
  // Paid-campaign landing variants. `noindex` keeps four near-identical pages
  // out of the index and the sitemap (doorway-page pattern) while still getting
  // them a prerendered <head> so the ad's link preview renders.
  ...Object.fromEntries(
    Object.entries(WELLNESS_CONSULTATION_SEO).map(([slug, page]) => [
      `consultation/${slug}`,
      { ...page, image: DEFAULT_OG_IMAGE, noindex: true },
    ]),
  ),
  // Free lead-magnet guides (/guides, /guides/<slug>). Indexable evergreen
  // pages: unlike the consultation variants these are distinct pieces of
  // content, so they belong in the index and the sitemap.
  guides: {
    title: "Free Health Guides for Ghana | BetterHealth Africa",
    description:
      "Free easy to understand health guides for Ghana.",
    image: DEFAULT_OG_IMAGE,
    noindex: false,
  },
  ...Object.fromEntries(
    GUIDES.map((g) => [
      `guides/${g.slug}`,
      {
        title: `${g.title} | ${g.kind === "quiz" ? "Free Quiz" : "Free Guide"} | BetterHealth Africa`,
        description: g.description,
        image: DEFAULT_OG_IMAGE,
        noindex: false,
      },
    ]),
  ),
  // Free interactive calculators (/tools, /tools/<slug>). Indexable for the
  // same reason as the guides: each one is a distinct piece of content that
  // answers a query on its own.
  tools: {
    title: "Free Health Calculators | BetterHealth Africa",
    description:
      "Five free calculators: genotype compatibility, diabetes risk, heart age, BMI with waist, and a kidney check. No sign-up needed.",
    image: DEFAULT_OG_IMAGE,
    noindex: false,
  },
  ...Object.fromEntries(
    TOOLS.map((t) => [
      `tools/${t.slug}`,
      {
        // A tool may set `seoTitle` when its on-page name and its search-facing
        // name are not the same thing. The inheritance calculator does: the URL
        // and the <title> keep the phrase the campaign and the search demand
        // sit behind, while the page itself carries the wider name.
        title: t.seoTitle || `${t.title} | Free Tool | BetterHealth Africa`,
        description: t.description,
        image: DEFAULT_OG_IMAGE,
        noindex: false,
      },
    ]),
  ),
  foundation: {
    title: "100 Healthy Years Foundation | A BetterHealth Africa NGO",
    description:
      "Offer free community health screening at your events, church or community. You cover the lab tests. We handle logistics, organisation and health education.",
    image: `${SITE_URL}/foundation-og.jpg`,
    keepImage: true,
    imageAlt:
      "A volunteer runs a health screening for a smiling community member in Ghana.",
    jsonld: [FOUNDATION_JSONLD],
  },
  "how-it-works": {
    title: "How Lab Testing Works | BetterHealth Africa",
    description:
      "Choose a lab test in Ghana, visit a partner lab or book home collection where available, and get doctor-reviewed results, usually in 24 to 48 hours.",
    image: DEFAULT_OG_IMAGE,
  },
  "what-we-test": {
    title: "What Our Lab Tests Check | BetterHealth Africa",
    description:
      "See what we test: blood sugar, heart risk, liver, kidneys, hormones, fertility, nutrition, blood health, urine, stool and 60+ health markers",
    image: DEFAULT_OG_IMAGE,
  },
  stories: {
    title: "Member Stories | BetterHealth Africa",
    description:
      "Anonymised BetterHealth stories showing how Ghanaians used lab tests, doctor-reviewed results, and clear explanations to move from health worry to clarity.",
    image: DEFAULT_OG_IMAGE,
  },
  about: {
    title: "About BetterHealth Africa | Our Story and Team",
    description:
      "Meet the founder, team and medical advisers behind BetterHealth Africa, the everyday health app made in Ghana, with lab tests built in.",
    image: DEFAULT_OG_IMAGE,
  },
  "book-tests": {
    title: "Book Lab Tests in Ghana | BetterHealth Africa",
    description:
      "Book a single lab test or one of our health check packages at affordable prices. You can visit a partner lab or choose home collection where available.",
    image: DEFAULT_OG_IMAGE,
    jsonld: [PRICING_JSONLD],
  },
  // /book-tests/<slug> for all nine panels (Campaign 1 ad destinations).
  ...PANEL_ROUTE_SEO,
  // /test/<slug> for every single test in content.js#singleTests.
  ...SINGLE_TEST_ROUTE_SEO,
  // The paid 90-day programme. Indexable: it is the one page for this offer,
  // not one of several ad variants.
  "road-to-remission": {
    ...ROAD_TO_REMISSION_SEO,
    image: DEFAULT_OG_IMAGE,
  },
  programs: {
    title: "Diabetes & Hypertension Programs | BetterHealth Africa",
    description:
      "Programs for managing diabetes, hypertension, kidney, heart, liver, fertility and PCOS. Join the waitlist.",
    image: DEFAULT_OG_IMAGE,
  },
  faq: {
    title: "FAQ | App, Lab Tests and Results | BetterHealth Africa",
    description:
      "Answers to common questions about BetterHealth Africa: the app, how lab testing works, what we test, pricing, sample collection, and your results.",
    image: DEFAULT_OG_IMAGE,
    jsonld: [FAQ_JSONLD],
  },
  contact: {
    title: "Contact BetterHealth Africa | WhatsApp, Phone and Email",
    description:
      "Contact BetterHealth Africa for booking help, results questions, partnerships, privacy requests, or support by WhatsApp, email, or phone.",
    image: DEFAULT_OG_IMAGE,
  },
  blog: {
    title: "Health Articles for Ghana | BetterHealth Africa Blog",
    description:
      "Plain-language health education for Ghanaians: result explainers, screening guides, and what early detection can catch before symptoms appear.",
    image: DEFAULT_OG_IMAGE,
  },
  careers: {
    title: "Careers at BetterHealth Africa",
    description:
      "Join the small team behind BetterHealth Africa, the everyday health app made in Ghana, with lab tests built in.",
    image: DEFAULT_OG_IMAGE,
  },
  "download-app": {
    title: "BetterHealth Africa | Free AI Health App",
    description:
      "An AI powered health app built for Ghana. Log your meals with a photo, track blood pressure and blood sugar, get medicine reminders and book lab tests and more. Download the app.",
    image: DEFAULT_OG_IMAGE,
    jsonld: [getAppSchema()],
  },
  "for-labs": {
    title: "For Labs | Free Lab Management Software | BetterHealth Africa",
    description:
      "Free lab management software for labs in Ghana. Running a HeFRA compliant lab made easy.",
    image: DEFAULT_OG_IMAGE,
  },
  "for-doctors": {
    title: "For Doctors | Partner with BetterHealth Africa",
    description:
      "Remote patient monitoring made easy. Track your patients' compliance from the comfort of their homes.",
    image: DEFAULT_OG_IMAGE,
  },
  "for-nutritionists": {
    title: "For Nutritionists & Dieticians | Partner with BetterHealth Africa",
    description:
      "Remote nutritional coaching made easy. Run one-on-one or group diet challenges and track what your clients eat daily.",
    image: DEFAULT_OG_IMAGE,
  },
  // A form, not something to find in search. `noindex` gives it its own head
  // and link preview instead of the homepage's.
  waitlist: {
    title: "Join the Program Waitlist | BetterHealth Africa",
    description:
      "Join the BetterHealth condition program waitlist and tell us which program you want first: diabetes, hypertension, kidney, heart, liver, fertility, or PCOS.",
    image: DEFAULT_OG_IMAGE,
    noindex: true,
  },
  privacy: {
    title: "Privacy Policy | BetterHealth Africa",
    description:
      "How BetterHealth Africa collects, uses, and protects your personal and health data. Written in plain language, no legal jargon.",
    image: DEFAULT_OG_IMAGE,
    lastmod: "2026-08-04",
  },
  terms: {
    title: "Terms of Service | BetterHealth Africa",
    description:
      "Read BetterHealth Africa's Terms of Service. Understand your rights, our service commitments, and how we operate.",
    image: DEFAULT_OG_IMAGE,
    lastmod: "2026-07-12",
  },
};

// Layer auto-derived schema onto every static route: a MedicalWebPage node for
// medical-content routes, and a BreadcrumbList for all of them. Declaring these
// once here (rather than per route above) keeps them consistent and means a new
// page only has to provide its unique schema.
export const STATIC_ROUTE_SEO = Object.fromEntries(
  Object.entries(RAW_ROUTE_SEO).map(([route, page]) => {
    const jsonld = Array.isArray(page.jsonld)
      ? [...page.jsonld]
      : page.jsonld
      ? [page.jsonld]
      : [];

    if (
      MEDICAL_ROUTES.has(route) &&
      !jsonld.some((b) => b["@type"] === "MedicalWebPage")
    ) {
      jsonld.unshift(
        getMedicalWebPageSchema({
          url: pageUrl(route),
          name: shortName(page.title),
          description: page.description,
        })
      );
    }

    if (!jsonld.some((b) => b["@type"] === "BreadcrumbList")) {
      jsonld.push(
        getBreadcrumbSchema([
          { name: "Home", url: pageUrl("") },
          { name: shortName(page.title), url: pageUrl(route) },
        ])
      );
    }

    const card = page.keepImage ? null : ogCard(route);
    const image = card ? { image: card, imageAlt: page.title } : {};
    return [route, { ...page, ...image, lastmod: page.lastmod || SITE_LASTMOD, jsonld }];
  })
);

// A test page's entry with the price the visitor is being shown. The pages
// refresh prices from the app, so theirs can be newer than the baked one.
export function seoWithPrice(route, price) {
  const page = STATIC_ROUTE_SEO[route];
  const amount = Number(String(price || "").replace(/[^\d.]/g, ""));
  if (!page || !amount) return page;
  return {
    ...page,
    jsonld: page.jsonld.map((block) =>
      block["@type"] === "MedicalTest" && block.offers
        ? { ...block, offers: { ...block.offers, price: String(amount) } }
        : block,
    ),
  };
}
