import panoramaPhoto from "../assets/screening-bundles/panorama-bundle.webp";
import alphaPhoto from "../assets/screening-bundles/alpha-bundle.webp";
import empressPhoto from "../assets/screening-bundles/empress-bundle.webp";
import dialicsPhoto from "../assets/screening-bundles/dialics-bundle.webp";
import cardionPhoto from "../assets/screening-bundles/cardion-bundle.webp";
import metabolixPhoto from "../assets/screening-bundles/metabolix-bundle.webp";
import privaraPhoto from "../assets/screening-bundles/privara-bundle.webp";
import sparkPhoto from "../assets/screening-bundles/spark-bundle.webp";
import shieldPhoto from "../assets/screening-bundles/shield-bundle.webp";
import panoramaPhone from "../assets/screening-bundles/panorama-bundle-phone.webp";
import alphaPhone from "../assets/screening-bundles/alpha-bundle-phone.webp";
import empressPhone from "../assets/screening-bundles/empress-bundle-phone.webp";
import dialicsPhone from "../assets/screening-bundles/dialics-bundle-phone.webp";
import cardionPhone from "../assets/screening-bundles/cardion-bundle-phone.webp";
import metabolixPhone from "../assets/screening-bundles/metabolix-bundle-phone.webp";
import privaraPhone from "../assets/screening-bundles/privara-bundle-phone.webp";
import sparkPhone from "../assets/screening-bundles/spark-bundle-phone.webp";
import shieldPhone from "../assets/screening-bundles/shield-bundle-phone.webp";

// One screening-day photo per package, keyed by slug. A package without one
// gets a branded header instead. `phone` is the square middle of the photo,
// the only part a phone shows (scripts/phone-hero-crops.sh): less than half
// the download on the pages our ads open.
export const PANEL_PHOTOS = {
  panorama: { src: panoramaPhoto, phone: panoramaPhone, alt: "A BetterHealth nurse going over results on a tablet with a man at a screening day" },
  alpha: { src: alphaPhoto, phone: alphaPhone, alt: "A BetterHealth nurse checking a man's blood pressure at a screening day" },
  empress: { src: empressPhoto, phone: empressPhone, alt: "A BetterHealth nurse talking with a woman during a blood pressure check" },
  dialics: { src: dialicsPhoto, phone: dialicsPhone, alt: "A BetterHealth nurse doing a finger-prick blood sugar check on a woman" },
  cardion: { src: cardionPhoto, phone: cardionPhone, alt: "A BetterHealth nurse listening to an older man's heart with a stethoscope" },
  metabolix: { src: metabolixPhoto, phone: metabolixPhone, alt: "A BetterHealth phlebotomist taking a blood sample from a man's arm" },
  privara: { src: privaraPhoto, phone: privaraPhone, alt: "A young woman talking privately with a BetterHealth nurse behind a screen" },
  spark: { src: sparkPhoto, phone: sparkPhone, alt: "A couple holding hands while talking with a BetterHealth nurse" },
  shield: { src: shieldPhoto, phone: shieldPhone, alt: "A BetterHealth nurse pricking a tired young man's finger for a malaria test" },
};
