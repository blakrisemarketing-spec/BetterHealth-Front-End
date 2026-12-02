import { Eye, FlaskConical, Package, Stethoscope, Sun, Users } from "lucide-react";
import { whatsappUrl } from "../../lib/whatsapp";

// Non-component helpers for the Road to Remission page (kept apart
// from rtr-shared.jsx so fast refresh keeps working there).

export const ICONS = {
  flask: FlaskConical,
  box: Package,
  eye: Eye,
  stethoscope: Stethoscope,
  users: Users,
  sun: Sun,
};

/** Quicksand for headings, as on the rest of the site. */
export const DISPLAY = { fontFamily: "Quicksand, Inter, sans-serif" };

/**
 * Opens WhatsApp with a prefilled message. Always use a button with this here,
 * never an <a href>: GA4 logs the full address of outbound links, and some of
 * this page's messages only appear after certain answers, so the address would
 * give the answer away.
 */
export function openWhatsApp(text) {
  window.open(whatsappUrl(text), "_blank", "noopener,noreferrer");
}

/**
 * Props that make an element fade up as it scrolls into view (see useRise in
 * RtrDesignB). `i` staggers a list: each item starts 60ms after the one above,
 * up to the fifth, so even a long list has finished within 0.75 seconds.
 */
export function rise(i = 0) {
  return { "data-rise": "", style: { "--rise-delay": `${Math.min(i, 4) * 60}ms` } };
}
