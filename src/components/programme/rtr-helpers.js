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
