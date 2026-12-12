import { lazy, Suspense, useEffect, useLayoutEffect, useRef } from "react";
import { BrowserRouter, Routes, Route, useLocation, useParams, Navigate } from "react-router-dom";
import { captureReferralFromUrl } from "./lib/partner-signup";
import { captureAttributionFromUrl } from "./lib/attribution";
import { trackPageView, trackBookingIntent } from "./lib/analytics";
import { appReady } from "./lib/app-ready";
import ScrollToTop from "./components/ScrollToTop";
import SiteAnalytics from "./components/SiteAnalytics";
import RouteErrorBoundary from "./components/RouteErrorBoundary";

const Home = lazy(() => import("./pages/Home"));
const HowItWorksPage = lazy(() => import("./pages/HowItWorks"));
const WhatWeTestPage = lazy(() => import("./pages/WhatWeTest"));
const StoriesPage = lazy(() => import("./pages/Stories"));
const AboutPage = lazy(() => import("./pages/About"));
const ProgramsPage = lazy(() => import("./pages/Programs"));
const BookTestPage = lazy(() => import("./pages/BookTest"));
const TestDetailPage = lazy(() => import("./pages/TestDetail"));
const SingleTestDetailPage = lazy(() => import("./pages/SingleTestDetail"));
const FAQPage = lazy(() => import("./pages/FAQ"));
const ContactPage = lazy(() => import("./pages/Contact"));
const PrivacyPage = lazy(() => import("./pages/Privacy"));
const TermsPage = lazy(() => import("./pages/Terms"));
const BlogPage = lazy(() => import("./pages/Blog"));
const BlogPostPage = lazy(() => import("./pages/BlogPost"));
const CareersPage = lazy(() => import("./pages/Careers"));
const DownloadAppPage = lazy(() => import("./pages/DownloadApp"));
const WaitlistPage = lazy(() => import("./pages/Waitlist"));
const ForLabsPage = lazy(() => import("./pages/ForLabs"));
const ForDoctorsPage = lazy(() => import("./pages/ForDoctors"));
const ForNutritionistsPage = lazy(() => import("./pages/ForNutritionists"));
const FoundationPage = lazy(() => import("./pages/Foundation"));
const WellnessConsultationPage = lazy(() => import("./pages/WellnessConsultation"));
const RoadToRemissionPage = lazy(() => import("./pages/RoadToRemission"));
const GuidesPage = lazy(() => import("./pages/Guides"));
const GuidePage = lazy(() => import("./pages/Guide"));
const ToolsPage = lazy(() => import("./pages/Tools"));
const ToolPage = lazy(() => import("./pages/Tool"));
const DeleteMePage = lazy(() => import("./pages/DeleteMe"));
const ReferralRedirectPage = lazy(() => import("./pages/ReferralRedirect"));
const NotFoundPage = lazy(() => import("./pages/NotFound"));

function LoadingSpinner() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-base">
      <div className="w-8 h-8 border-3 border-primary/30 border-t-primary rounded-full animate-spin" />
    </div>
  );
}

/**
 * Silently captures campaign attribution from the URL on every navigation and
 * stores it in sessionStorage, so it survives in-site navigation away from the
 * landing link and is still attached when a form is submitted several pages
 * later. Neither survives closing the tab.
 *
 * Two stores, because they are consumed by different code paths:
 *   `?ref=<code>`      → read by submitPartnerSignup() for partner forms.
 *   utm_* / fbclid     → read by captureAttribution() for consultation bookings
 *                        and lead-magnet signups.
 *
 * This must run on navigation rather than at submit time. Ads land people on a
 * page carrying utm params, they browse, and they submit from a clean URL — so
 * reading the query string at submit would record no source at all, and a row
 * written without one can never be traced back to the ad that bought it.
 */
function AttributionCapture() {
  const location = useLocation();
  useEffect(() => {
    captureReferralFromUrl(location.search);
    captureAttributionFromUrl(location.search);
  }, [location.search]);
  return null;
}

/**
 * Fires a Meta Pixel + GA4 page view on every client-side route change. The
 * initial document load is already counted by the base pixel/GTM snippets in
 * index.html, so the first render is skipped here to avoid double-counting.
 */
function RouteAnalytics() {
  const location = useLocation();
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    trackPageView(location.pathname + location.search);
  }, [location.pathname, location.search]);
  return null;
}

/**
 * A single delegated click listener that catches every click-out to the app's
 * /join onboarding (the site's primary conversion) and fires a booking-intent
 * event — so we don't have to wire onClick into each scattered CTA, and future
 * CTAs are covered automatically. Only the kind of booking (panel or test) is
 * read from the outbound URL; which one is never sent (see trackBookingIntent).
 */
function BookingClickTracker() {
  useEffect(() => {
    const onClick = (e) => {
      const anchor = e.target.closest?.("a[href]");
      if (!anchor) return;
      const href = anchor.getAttribute("href") || "";
      if (!href.includes("app.betterhealth.africa") || !href.includes("/join")) return;
      try {
        const params = new URL(href, window.location.origin).searchParams;
        const contentType = params.has("panel")
          ? "panel"
          : params.has("tests")
            ? "tests"
            : params.has("test")
              ? "test"
              : undefined;
        trackBookingIntent({ contentType });
      } catch {
        trackBookingIntent();
      }
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);
  return null;
}

// Commits together with the routed page, never with the Suspense spinner, so
// its layout effect means the real page is in the DOM (src/lib/app-ready.js).
function AppReady() {
  useLayoutEffect(() => appReady(), []);
  return null;
}

function RoutedErrorBoundary({ children }) {
  const { pathname } = useLocation();
  return <RouteErrorBoundary resetKey={pathname}>{children}</RouteErrorBoundary>;
}

function RedirectWithSearch({ to }) {
  const location = useLocation();
  return <Navigate to={`${to}${location.search}`} replace />;
}

function LegacyBookDetailRedirect() {
  const { slug } = useParams();
  const location = useLocation();
  return <Navigate to={`/book-tests/${slug}${location.search}`} replace />;
}

// /wellness-consultation/<variant> -> /consultation/<variant>, renamed 2026-09-09.
// Only fires on in-app navigation; a direct hit is 301'd by .htaccess first.
function LegacyConsultationRedirect() {
  const { variant } = useParams();
  const location = useLocation();
  return <Navigate to={`/consultation/${variant}${location.search}`} replace />;
}

// Everything inside the router, so the build can render the same pages with a
// static one (src/entry-prerender.jsx).
export function AppRoutes() {
  return (
    <>
      <ScrollToTop />
      <AttributionCapture />
      <RouteAnalytics />
      <BookingClickTracker />
      <SiteAnalytics />
      <RoutedErrorBoundary>
      <Suspense fallback={<LoadingSpinner />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/how-it-works" element={<HowItWorksPage />} />
          <Route path="/what-we-test" element={<WhatWeTestPage />} />
          <Route path="/stories" element={<StoriesPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/pricing" element={<RedirectWithSearch to="/book-tests" />} />
          <Route path="/programs" element={<ProgramsPage />} />
          <Route path="/road-to-remission" element={<RoadToRemissionPage />} />
          <Route path="/book-tests" element={<BookTestPage />} />
          <Route path="/book-tests/:slug" element={<TestDetailPage />} />
          <Route path="/book" element={<RedirectWithSearch to="/book-tests" />} />
          <Route path="/book/:slug" element={<LegacyBookDetailRedirect />} />
          <Route path="/test/:slug" element={<SingleTestDetailPage />} />
          <Route path="/faq" element={<FAQPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/blog" element={<BlogPage />} />
          <Route path="/blog/:slug" element={<BlogPostPage />} />
          <Route path="/careers" element={<CareersPage />} />
          <Route path="/download-app" element={<DownloadAppPage />} />
          <Route path="/for-labs" element={<ForLabsPage />} />
          <Route path="/for-doctors" element={<ForDoctorsPage />} />
          <Route path="/for-nutritionists" element={<ForNutritionistsPage />} />
          <Route path="/foundation" element={<FoundationPage />} />
          <Route path="/waitlist" element={<WaitlistPage />} />
          {/* Paid-campaign landing variants (A/B/C/D by audience). The bare path
              redirects to whichever cell is currently winning, keeping the
              search string so the utm params and click ids survive the hop.

              Renamed from /wellness-consultation on 2026-09-09 — the old path
              was long enough to be truncated in an ad's displayed URL. The old
              paths 301 in public/.htaccess; the <Route>s below are only ever
              reached by in-app navigation, which never hits the server. */}
          <Route
            path="/consultation"
            element={<RedirectWithSearch to="/consultation/wellness" />}
          />
          <Route path="/consultation/:variant" element={<WellnessConsultationPage />} />
          {/* Legacy paths, for in-app navigation only. Direct hits and crawlers
              are 301'd by .htaccess long before React loads. */}
          <Route
            path="/wellness-consultation"
            element={<RedirectWithSearch to="/consultation/wellness" />}
          />
          <Route
            path="/wellness-consultation/:variant"
            element={<LegacyConsultationRedirect />}
          />
          {/* Free lead-magnet guides for the Meta lead-gen campaign. */}
          <Route path="/guides" element={<GuidesPage />} />
          <Route path="/guides/:slug" element={<GuidePage />} />
          {/* Free interactive calculators. Same lead-capture mechanic as the
              guides, but the payoff is a number worked out from the visitor's
              own answers rather than a PDF. */}
          <Route path="/tools" element={<ToolsPage />} />
          <Route path="/tools/:slug" element={<ToolPage />} />
          <Route path="/deleteme" element={<DeleteMePage />} />
          <Route path="/ref/:code" element={<ReferralRedirectPage />} />
          <Route path="/ref/:code/:partnerType" element={<ReferralRedirectPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
        <AppReady />
      </Suspense>
      </RoutedErrorBoundary>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
