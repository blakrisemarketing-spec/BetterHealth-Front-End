import { Eye, FlaskConical, Package, Stethoscope, Sun, Users } from "lucide-react";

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
