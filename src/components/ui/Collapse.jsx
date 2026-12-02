import { motion } from "framer-motion";

const OPEN = { height: "auto", opacity: 1 };
const CLOSED = { height: 0, opacity: 0 };

/**
 * A panel that slides open. Its content stays in the page while it is shut, so
 * search engines can read it, but `inert` keeps it away from the tab order and
 * screen readers.
 */
export default function Collapse({ open, duration = 0.4, children }) {
  return (
    <motion.div
      inert={!open}
      initial={false}
      animate={open ? OPEN : CLOSED}
      transition={{ duration, ease: [0.16, 1, 0.3, 1] }}
      className="overflow-hidden"
    >
      {children}
    </motion.div>
  );
}
