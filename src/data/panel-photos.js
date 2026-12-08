import panoramaPhoto from "../assets/screening-bundles/panorama-bundle.webp";
import alphaPhoto from "../assets/screening-bundles/alpha-bundle.webp";
import empressPhoto from "../assets/screening-bundles/empress-bundle.webp";
import dialicsPhoto from "../assets/screening-bundles/dialics-bundle.webp";
import cardionPhoto from "../assets/screening-bundles/cardion-bundle.webp";
import metabolixPhoto from "../assets/screening-bundles/metabolix-bundle.webp";
import privaraPhoto from "../assets/screening-bundles/privara-bundle.webp";
import sparkPhoto from "../assets/screening-bundles/spark-bundle.webp";
import shieldPhoto from "../assets/screening-bundles/shield-bundle.webp";

// One screening-day photo per package, keyed by slug. A package without one
// gets a branded header instead.
export const PANEL_PHOTOS = {
  panorama: { src: panoramaPhoto, alt: "A BetterHealth nurse going over results on a tablet with a man at a screening day" },
  alpha: { src: alphaPhoto, alt: "A BetterHealth nurse checking a man's blood pressure at a screening day" },
  empress: { src: empressPhoto, alt: "A BetterHealth nurse talking with a woman during a blood pressure check" },
  dialics: { src: dialicsPhoto, alt: "A BetterHealth nurse doing a finger-prick blood sugar check on a woman" },
  cardion: { src: cardionPhoto, alt: "A BetterHealth nurse listening to an older man's heart with a stethoscope" },
  metabolix: { src: metabolixPhoto, alt: "A BetterHealth phlebotomist taking a blood sample from a man's arm" },
  privara: { src: privaraPhoto, alt: "A young woman talking privately with a BetterHealth nurse behind a screen" },
  spark: { src: sparkPhoto, alt: "A couple holding hands while talking with a BetterHealth nurse" },
  shield: { src: shieldPhoto, alt: "A BetterHealth nurse pricking a tired young man's finger for a malaria test" },
};
