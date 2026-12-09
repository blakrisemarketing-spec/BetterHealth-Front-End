// Copy and constants for "Request a call" on the test and package pages.
// A visitor who is not ready to book online leaves a name and WhatsApp number,
// and our team calls them. Nothing is paid here.
//
// The lead lands in the app's marketing_leads table (POST
// /api/public/marketing-leads) under LEAD_MAGNET; the app emails ops with a
// "Call request" subject for it. See the app repo's
// docs/architecture/marketing-leads.md, "Call requests from the test pages".

export const LEAD_MAGNET = "test-call-request";

// The lead source our API stores. "booking" names no condition, so
// analytics.js passes it to Meta and Google unchanged; which test it was is
// never sent to them (see trackBookingIntent for why).
export const SOURCE = "booking:call-request";

// Contact consent (Act 843 s.40). Bump the version whenever the text changes:
// the lead stores the version it was given in answers.consent.
export const CALL_CONSENT = {
  version: "test-call-v1",
  text: "BetterHealth may call me and message me on WhatsApp about booking this test.",
};

export const CALL_COPY = {
  open: "Have questions? Ask us to call you",
  title: (name) => `Ask for a call about ${name}`,
  intro: "Leave your number and our team will call you to answer your questions and book a time that suits you.",
  submit: "Call me",
  sending: "Sending...",
  payNothing: "You pay nothing now.",
  done: (first) => `Thank you${first ? `, ${first}` : ""}.`,
  doneBody: (phone) => `Our team will call you on ${phone} within one working day.`,
  whatsappNow: "Rather talk now? Message us on WhatsApp",
  whatsappText: (name) => `Hi, I'd like to ask about ${name}.`,
  errorTitle: "We could not send that just now.",
  errorBody: "Please try again. If it keeps failing, message us on WhatsApp and we will call you.",
  errorWhatsapp: "Message us on WhatsApp",
  nameMissing: "Please enter your name.",
  consentMissing: "Please tick this box so we can call you.",
  stickyCall: "Call me",
};
