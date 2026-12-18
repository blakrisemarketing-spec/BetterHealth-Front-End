// Thin analytics layer shared by every conversion touchpoint on the marketing
// site. One call fans out to BOTH ad/measurement stacks:
//   - Meta Pixel  (window.fbq)  — base code lives in index.html
//   - Google      (window.dataLayer) — GTM (GTM-MS22RHNF), which loads GA4
//                 (G-1KTCH9TZLV) and forwards the events it has tags for
//
// The dataLayer pushes below only reach GA4 if a GTM tag forwards them. Until
// 2026-08-30 index.html loaded GTM-KMH4QTML, which is a *server* container:
// googletagmanager.com/gtm.js returns 403 for those, so no container ran here at
// all and every custom event was silently discarded. GTM-MS22RHNF is the web
// container that replaced it. If a custom event stops appearing in GA4, check
// that container has a tag for it before suspecting this file.
//
// FULL SPEC: BetterHealth-Africa repo, docs/ops/analytics-event-reference.md
// Maps every event to its Meta payload, dataLayer payload, GTM trigger/tag and
// GA4 custom dimension, and lists the four steps needed to add a new one.
// Adding an event here is only step one of four — a helper with no GTM tag and
// no registered GA4 custom dimension collects nothing readable.
//
// GA4 event names are used for the dataLayer push (begin_checkout,
// generate_lead) so they map 1:1 to GA4 / Google Ads conversions in the GTM UI
// with no extra transformation. Meta standard event names (InitiateCheckout,
// Lead) are used for fbq.
//
// Everything is guarded for the no-JS prerender / SSR context (no window) and
// for the case where an ad blocker has prevented the pixels from loading, so a
// missing fbq/dataLayer is a silent no-op, never a thrown error.

// Tracking is production-only. Staging (bha-devon.vercel.app) and local builds
// serve the same index.html and therefore the same GA4 / GTM / Pixel IDs, so an
// event fired anywhere else lands in the dataset the ad campaigns are optimised
// on. index.html gates the loaders; this gates the sinks, so both halves have to
// fail before anything leaks — and a new event helper added later inherits the
// guard for free rather than having to remember it.
//
// Set by the gate in index.html. Treated as false when absent, so the safe
// default survives someone rendering this module outside that document.
function trackingEnabled() {
  return typeof window !== "undefined" && window.__BH_TRACKING_ENABLED__ === true;
}

function fbq(...args) {
  if (!trackingEnabled()) return;
  if (typeof window.fbq === "function") {
    window.fbq(...args);
  }
}

function dataLayerPush(payload) {
  if (!trackingEnabled()) return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(payload);
}

/**
 * SPA page view, for Meta. The Meta base code already fires once on the
 * initial document load, so callers must only invoke this on subsequent
 * client-side route changes to avoid double-counting the first view.
 *
 * GA4 counts route changes itself (enhanced measurement, "page changes based
 * on browser history events"), so nothing is pushed for Google. A
 * page_view_spa push used to be forwarded by GTM as well, which counted every
 * route change twice in GA4.
 */
export function trackPageView() {
  fbq("track", "PageView");
}

/**
 * Booking intent — someone clicked through to the app's /join onboarding.
 * This is the strongest on-site conversion signal the marketing site can emit
 * (the actual purchase completes on app.betterhealth.africa and must be tracked
 * there, ideally via Meta CAPI + Google Enhanced Conversions).
 *
 * @param {{ contentType?: 'panel'|'test'|'tests' }} [opts]
 */
export function trackBookingIntent({ contentType } = {}) {
  // Which test or panel is NOT sent. The code is read from the booking link,
  // and codes like RETROSCREEN (HIV), HBSAG (hepatitis B), spark (fertility)
  // or empress (PCOS) name a health condition. Sending them ties that
  // condition to the browser's Meta and Google identity, for the same reasons
  // the self-declared concern is stripped below. The kind of booking (panel,
  // single test) carries no condition and is kept.
  fbq("track", "InitiateCheckout", {
    currency: "GHS",
    content_category: contentType || "lab_test",
  });
  dataLayerPush({
    event: "begin_checkout",
    currency: "GHS",
    content_type: contentType || null,
  });
}

/**
 * A package detail page was viewed. Meta needs this to optimise ad delivery
 * beyond landing-page views and to build "viewed a package, did not book"
 * retargeting audiences.
 *
 * Which package is NOT sent, for the same reason as trackBookingIntent: slugs
 * like privara (STIs) or spark (fertility) name a health condition.
 *
 * @param {{ contentType?: 'panel'|'test' }} [opts]
 */
export function trackViewContent({ contentType } = {}) {
  fbq("track", "ViewContent", {
    currency: "GHS",
    content_category: contentType || "lab_test",
  });
  dataLayerPush({ event: "view_item", currency: "GHS", content_type: contentType || null });
}

/**
 * Lead capture — a marketing-site form (waitlist, partner/doctor/nutritionist/
 * lab/foundation) submitted successfully.
 *
 * @param {{ source?: string }} [opts] source label, e.g. 'waitlist', 'partner:doctor'
 */
/**
 * The health concern a visitor selects about themselves is NOT sent to the ad
 * platforms.
 *
 * Values like "Blood sugar / diabetes" or "Trying to conceive" are a
 * self-declared health condition. Attaching them to a Meta or GA4 event ties
 * that condition to the browser's _fbp/fbc cookie and IP. Two reasons not to:
 *
 *   1. Meta's Business Tools Terms prohibit sending health-related data, and
 *      the enforcement is pixel or ad-account disablement.
 *   2. /privacy tells visitors "We do not use your health data for
 *      advertising, and we never share your health results with advertising
 *      platforms."
 *
 * It leaked from `picker_viewed` in particular, which fires when someone
 * merely scrolls the picker into view — so the condition was being reported
 * before any form was touched.
 *
 * The concern is still sent to our own API on the booking (`healthConcern`),
 * which is where it belongs. Callers may keep passing it; it is dropped here
 * so there is one place to audit rather than ten call sites.
 *
 * `variant` is kept: it identifies the ad creative, and it is already the page
 * URL the pixel sees regardless.
 */
function stripHealthConcern(meta = {}) {
  const safe = { ...meta };
  delete safe.concern;
  return safe;
}

/**
 * Tool, guide and programme slugs name a condition (`tool:diabetes-risk`,
 * `guide:hepatitis-b`, `programme:road-to-remission-2027`), so only the kind of
 * form leaves the site, for the same reasons as stripHealthConcern. The full
 * slug still reaches our own API with the lead. Waitlist and partner sources
 * carry no condition and are kept.
 */
const CONDITION_SOURCE_KINDS = new Set(["tool", "guide", "programme"]);

function adSafeLeadSource(source) {
  if (!source) return null;
  const kind = source.split(":")[0];
  return CONDITION_SOURCE_KINDS.has(kind) ? kind : source;
}

export function trackLead({ source, variant } = {}) {
  const safe = adSafeLeadSource(source);
  fbq("track", "Lead", safe ? { content_category: safe } : {});
  dataLayerPush({
    event: "generate_lead",
    lead_source: safe,
    ...(variant ? { landing_variant: String(variant).slice(0, 20) } : {}),
  });
}

/**
 * How far a visitor got through a multi-step landing page, for GA4 only.
 * Step names are positions ("step_2", "details"), never the answers: an answer
 * there would be a health detail, and a step that only some answers reach
 * would give the answer away, so outcome screens are not reported at all.
 */
export function trackLandingStep({ experiment, variant, step } = {}) {
  dataLayerPush({
    event: "landing_step",
    experiment_id: String(experiment || "").slice(0, 40),
    variant_id: String(variant || "").slice(0, 20),
    landing_step: String(step || "").slice(0, 20),
  });
}

/**
 * A landing page quiz was started or finished, for Meta retargeting audiences
 * ("finished the quiz, did not send the form").
 *
 * A caller may hold `QuizCompleted` back for an answer that is not about
 * health (the programme page sends it only for Greater Accra, Damzi 30
 * November 2026), but a health answer must never decide whether it fires, and
 * neither event carries any parameter. An event that only people who pass the
 * health question fire tells Meta how they answered it, whatever the event is
 * called: Meta's Business Tools Terms prohibit that (the penalty is losing the
 * pixel or the ad account), and /privacy says we do not use health data for
 * advertising. In Ads Manager, exclude Lead from the audience.
 *
 * @param {'started'|'completed'} stage
 */
const QUIZ_EVENTS = {
  started: { meta: "QuizStarted", ga: "quiz_start" },
  completed: { meta: "QuizCompleted", ga: "quiz_complete" },
};

export function trackQuiz(stage) {
  const names = QUIZ_EVENTS[stage];
  if (!names) return;
  fbq("trackCustom", names.meta);
  dataLayerPush({ event: names.ga });
}

/**
 * Wellness consultation booked — someone requested a call with a Wellness
 * Consultant, either by submitting the booking form or by opening the prefilled
 * WhatsApp thread.
 *
 * This is the optimisation event for the wellness-consultation paid campaign,
 * and unlike a test purchase (which completes on app.betterhealth.africa, where
 * this pixel does not run) it happens on the marketing site — so the ad
 * platforms can actually see and optimise toward it.
 *
 * `Schedule` is a Meta *standard* event on purpose: standard events can be
 * selected directly as an optimisation goal and are eligible for the custom
 * conversion built on top of them. Do not swap it for a custom event.
 *
 * Callers must fire this once per booking, on success only — never on form
 * render or on a failed submit — or the campaign will optimise toward noise.
 *
 * @param {{ channel?: 'form'|'whatsapp' }} [opts]
 *   channel — which path the person took, so we can compare form vs WhatsApp
 *
 * A `concern` may still be passed by callers and is deliberately ignored — see
 * stripHealthConcern above for why it must not reach the ad platforms.
 */
export function trackConsultationBooked({ channel } = {}) {
  fbq("track", "Schedule", {
    content_category: "wellness_consultation",
    ...(channel ? { content_name: channel } : {}),
  });
  dataLayerPush({
    event: "schedule_consultation",
    booking_channel: channel || null,
  });
}

/**
 * Steps between landing on the consultation page and booking.
 *
 * WHY THIS EXISTS
 *   The page fired `Schedule` on success and nothing else, so a day that
 *   produced 132 landing page views and zero bookings was unreadable: there was
 *   no way to tell somebody who never scrolled to the picker from somebody who
 *   chose a time and balked at handing over their number. Those two have
 *   opposite fixes, and without this we would have spent another day guessing.
 *
 * A custom event, not a standard one. Meta's standard events are a small fixed
 * vocabulary and none of them mean "reached the picker"; forcing a funnel step
 * into `Lead` or `AddToCart` would corrupt a name the campaign may later want to
 * optimise on. `trackCustom` keeps the diagnostic separate from the optimisation
 * surface — these are for reading, not for bidding.
 *
 * @param {'picker_viewed'|'day_selected'|'time_selected'|'details_started'|'submit_failed'} step
 * @param {{ variant?: string, detail?: string }} [meta]
 *   A `concern` in meta is stripped before the event is sent — see
 *   stripHealthConcern above.
 */
export function trackBookingStep(step, meta = {}) {
  const safe = stripHealthConcern(meta);
  fbq("trackCustom", "BookingStep", { step, ...safe });
  dataLayerPush({ event: "booking_step", booking_step: step, ...safe });
}

/**
 * Genuine booking intent: a specific time has been chosen and the details form
 * is now in front of them.
 *
 * Separate from trackBookingStep because `InitiateCheckout` IS a standard Meta
 * event, so it can be selected as an optimisation goal. That matters: `Schedule`
 * will stay too rare to optimise on for a long time at this budget, whereas this
 * fires for everyone who gets as far as choosing a slot, and it is the closest
 * upstream signal to a booking that we have.
 *
 * Fire once per booking attempt, on time selection only.
 */
export function trackBookingIntentConsultation({ variant } = {}) {
  fbq("track", "InitiateCheckout", {
    content_category: "wellness_consultation",
  });
  dataLayerPush({
    event: "begin_checkout",
    content_type: "wellness_consultation",
    landing_variant: variant || null,
  });
}

/**
 * Which homepage design a visitor was shown (look and hero), once per
 * session, so GA4 can split sign-ups and app-store clicks by variant. Only
 * the variant names are sent, never anything about the person.
 */
export function trackExperimentView({ experiment, variant } = {}) {
  dataLayerPush({
    event: "experiment_view",
    experiment_id: String(experiment || "").slice(0, 40),
    variant_id: String(variant || "").slice(0, 40),
  });
}

/* -------------------------------------------------------------------------
 * App clicks, contact clicks and page-optimisation events.
 *
 * GA4 only. Pushed to the dataLayer like the events above; in GTM-MS22RHNF one
 * GA4 event tag ("GA4 - site events") fires on these seven names and sends the
 * five parameters below. A new event here needs its name added to that tag's
 * trigger, or it never reaches GA4. A new parameter needs a Data Layer
 * Variable and a row in that tag.
 *
 * The parameter names are ones GA4 already reports on (method, content_type,
 * content_id, percent_scrolled) or that are already registered (lead_source),
 * so nothing has to be set up in GA4 Admin first. Custom dimensions are not
 * retroactive, so a new name would lose its data until someone registered it.
 *
 * Every value is a fixed label chosen in our code. Never send link text, a
 * link's URL, a test or panel code, or anything the visitor picked or typed.
 * Which pages may send them is decided in src/lib/site-tracking.js.
 * ---------------------------------------------------------------------- */

// GTM keeps every pushed key until it is pushed again, so a parameter one
// event leaves out would otherwise be sent with the previous event's value.
const GA4_EVENT_PARAMS = {
  method: undefined,
  content_type: undefined,
  content_id: undefined,
  percent_scrolled: undefined,
  lead_source: undefined,
};

function ga4Event(name, params) {
  dataLayerPush({ ...GA4_EVENT_PARAMS, ...params, event: name });
}

/**
 * Someone clicked through to get the app: a store listing, or the beta form
 * until the listings are public. This is the site's main call to action.
 *
 * A custom Meta event on purpose. Lead means a form was saved with us and
 * CompleteRegistration is sent by the app's server, so reusing either would
 * mix clicks with real sign-ups.
 *
 * @param {{ type: 'beta'|'store', method: 'ios'|'android'|'any', location: string }} opts
 */
export function trackGetAppClick({ type, method, location }) {
  fbq("trackCustom", "GetAppClick", { content_category: type, content_name: method });
  ga4Event("get_app_click", { method, content_type: type, content_id: location });
}

/**
 * Someone opened WhatsApp, the phone or an email to reach us. `Contact` is a
 * Meta standard event. The page group keeps partner enquiries apart from
 * everyone else's.
 *
 * @param {{ method: 'whatsapp'|'whatsapp_form'|'phone'|'email', group: string, location: string }} opts
 */
export function trackContactClick({ method, group, location }) {
  fbq("track", "Contact", { content_category: group, content_name: method });
  ga4Event("contact_click", { method, content_type: group, content_id: location });
}

/** A click on any other important link. GA4 only: for reading, not bidding. */
export function trackCtaClick({ destination, location }) {
  ga4Event("cta_click", { content_type: destination, content_id: location });
}

/** A named section stayed in the middle of the screen. GA4 only. */
export function trackSectionView({ location }) {
  ga4Event("section_view", { content_type: "section", content_id: location });
}

/** GA4's own `scroll` event only covers 90%. This adds 25, 50 and 75. */
export function trackScrollDepth({ percent, group }) {
  ga4Event("scroll_depth", { percent_scrolled: percent, content_type: group });
}

/**
 * Someone started filling in a form, or sending it failed. With generate_lead
 * this gives start -> error -> sent for each form. GA4 only, and no field
 * names or values. Same source labels as trackLead, so they line up.
 */
export function trackFormStart({ source }) {
  ga4Event("lead_form_start", { lead_source: adSafeLeadSource(source) });
}

/** @param {{ source: string, reason: 'phone'|'send' }} opts */
export function trackFormError({ source, reason }) {
  ga4Event("lead_form_error", {
    lead_source: adSafeLeadSource(source),
    content_type: reason,
  });
}
