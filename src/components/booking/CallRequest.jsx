import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, Loader2, MessageCircle, Phone } from "lucide-react";
import { submitLead } from "../../lib/leads";
import { trackFormStart, trackLead } from "../../lib/analytics";
import { whatsappUrl } from "../../lib/whatsapp";
import PhoneField from "../ui/PhoneField";
import {
  composeE164,
  defaultPhoneValue,
  formatE164ForDisplay,
  validatePhone,
} from "../../lib/phone";
import { CALL_CONSENT, CALL_COPY, LEAD_MAGNET, SOURCE } from "../../data/call-request";

/**
 * "Request a call" for one test or package: a link that opens a two-field form
 * in place (no modal), for visitors who will not pay a brand they have just
 * met. On success it saves a lead for our team to call, fires the ad
 * platforms' Lead event once, and swaps itself for a thank-you card.
 *
 * `open` / `onOpenChange` let the page open it from elsewhere (the phone's
 * sticky booking bar).
 *
 * @param {{
 *   product: { kind: 'panel'|'test', code: string, name: string },
 *   idPrefix?: string,
 *   open?: boolean,
 *   onOpenChange?: (open: boolean) => void,
 * }} props
 */
export default function CallRequest({ product, idPrefix = "call", open: openProp, onOpenChange }) {
  const [openLocal, setOpenLocal] = useState(false);
  const open = openProp ?? openLocal;
  const setOpen = (v) => (onOpenChange ? onOpenChange(v) : setOpenLocal(v));

  const [name, setName] = useState("");
  const [phone, setPhone] = useState(() => defaultPhoneValue());
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState("idle"); // idle | loading | error | done
  const [errors, setErrors] = useState({});
  const firedRef = useRef(false);
  const startedRef = useRef(false);
  const nameRef = useRef(null);
  const doneRef = useRef(null);

  useEffect(() => {
    if (open && status === "idle") nameRef.current?.focus({ preventScroll: true });
  }, [open, status]);

  useEffect(() => {
    if (status === "done") doneRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [status]);

  const loading = status === "loading";

  const started = () => {
    if (startedRef.current) return;
    startedRef.current = true;
    trackFormStart({ source: SOURCE });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    const next = {};
    if (!name.trim()) next.name = CALL_COPY.nameMissing;
    const check = validatePhone(phone);
    if (!check.ok) next.phone = check.message;
    if (!consent) next.consent = CALL_COPY.consentMissing;
    setErrors(next);
    if (Object.keys(next).length) return;

    setStatus("loading");
    try {
      await submitLead({
        leadMagnet: LEAD_MAGNET,
        fullName: name.trim(),
        whatsapp: composeE164(phone),
        // Our own database only: the code scores the lead as "something we
        // sell". It never goes to Meta or Google.
        healthInterest: String(product.code).toLowerCase(),
        answers: {
          productKind: product.kind,
          productName: product.name,
          consent: CALL_CONSENT.version,
        },
        source: SOURCE,
        consentGiven: true,
      });
      if (!firedRef.current) {
        firedRef.current = true;
        trackLead({ source: SOURCE });
      }
      setStatus("done");
    } catch {
      setStatus("error");
    }
  };

  if (status === "done") {
    const first = name.trim().split(/\s+/)[0];
    return (
      <div ref={doneRef} role="status" className="mt-3 rounded-[16px] border border-border bg-section-alt p-4">
        <div className="flex items-start gap-3">
          <CheckCircle2 size={22} className="mt-0.5 shrink-0 text-primary" />
          <div>
            <p className="text-[16px] font-bold text-text-primary">{CALL_COPY.done(first)}</p>
            <p className="text-[14px] leading-relaxed text-text-secondary">
              {CALL_COPY.doneBody(formatE164ForDisplay(phone))}
            </p>
            <a
              href={whatsappUrl(CALL_COPY.whatsappText(product.name))}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1.5 text-[14px] font-semibold text-primary no-underline hover:underline"
            >
              <MessageCircle size={15} /> {CALL_COPY.whatsappNow}
            </a>
          </div>
        </div>
      </div>
    );
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-expanded={false}
        className="mt-3 flex w-full cursor-pointer items-center justify-center gap-2 rounded-btn border border-border bg-transparent px-6 py-3 text-[14.5px] font-semibold text-text-primary transition-colors hover:border-primary/40 hover:text-primary"
      >
        <Phone size={16} /> {CALL_COPY.open}
      </button>
    );
  }

  const inputClass =
    "w-full rounded-xl border border-border bg-base px-4 py-3 text-[16px] text-text-primary placeholder:text-text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25";
  const labelClass = "mb-1.5 block text-[13px] font-semibold text-text-primary";
  const errorClass = "mt-1.5 text-[12.5px] font-semibold text-[#C0392B]";

  return (
    <div className="mt-3">
      <form
        onSubmit={handleSubmit}
        onFocus={started}
        noValidate
        className="flex flex-col gap-3.5 rounded-[16px] border border-border bg-section-alt p-4 text-left"
      >
        <div>
          <p className="text-[16px] font-bold leading-snug text-text-primary">{CALL_COPY.title(product.name)}</p>
          <p className="mt-1 text-[13.5px] leading-relaxed text-text-secondary">{CALL_COPY.intro}</p>
        </div>

        <div>
          <label className={labelClass} htmlFor={`${idPrefix}-name`}>Your name</label>
          <input
            ref={nameRef}
            id={`${idPrefix}-name`}
            type="text"
            autoComplete="name"
            placeholder="Ama Mensah"
            value={name}
            onChange={(e) => {
              setErrors((x) => ({ ...x, name: undefined }));
              setName(e.target.value);
            }}
            disabled={loading}
            aria-invalid={Boolean(errors.name)}
            className={inputClass}
          />
          {errors.name && <p className={errorClass}>{errors.name}</p>}
        </div>

        <PhoneField
          id={`${idPrefix}-whatsapp`}
          label="WhatsApp number"
          fieldClass="px-4 py-3 text-[16px]"
          value={phone}
          onChange={(next) => {
            setErrors((x) => ({ ...x, phone: undefined }));
            setPhone(next);
          }}
          error={errors.phone}
          disabled={loading}
          required
        />

        <div>
          <label className="flex cursor-pointer items-start gap-3 text-[14px] leading-snug text-text-primary">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => {
                setErrors((x) => ({ ...x, consent: undefined }));
                setConsent(e.target.checked);
              }}
              disabled={loading}
              aria-invalid={Boolean(errors.consent)}
              className="mt-0.5 h-5 w-5 shrink-0 accent-primary"
            />
            <span>{CALL_CONSENT.text}</span>
          </label>
          {errors.consent && <p className={errorClass}>{errors.consent}</p>}
        </div>

        <button
          type="submit"
          disabled={loading}
          className={`flex min-h-[50px] w-full items-center justify-center gap-2 rounded-btn bg-primary px-6 py-3 text-[15px] font-bold font-heading text-white transition-colors hover:bg-primary-dark ${
            loading ? "cursor-not-allowed opacity-80" : "cursor-pointer"
          }`}
        >
          {loading ? (
            <>
              <Loader2 size={17} className="animate-spin" /> {CALL_COPY.sending}
            </>
          ) : (
            <>
              {CALL_COPY.submit} <ArrowRight size={17} />
            </>
          )}
        </button>

        <p className="text-[12px] leading-relaxed text-text-muted">
          {CALL_COPY.payNothing}{" "}
          <Link to="/privacy" className="font-semibold text-primary">Privacy policy</Link>
        </p>
      </form>

      {status === "error" && (
        <div role="alert" className="mt-3 rounded-[16px] border border-border bg-card p-4 text-[14px] leading-relaxed text-text-primary">
          <p className="mb-1 font-semibold">{CALL_COPY.errorTitle}</p>
          <p className="mb-2 text-text-secondary">{CALL_COPY.errorBody}</p>
          <a
            href={whatsappUrl(CALL_COPY.whatsappText(product.name))}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-semibold text-primary no-underline hover:underline"
          >
            <MessageCircle size={15} /> {CALL_COPY.errorWhatsapp}
          </a>
        </div>
      )}
    </div>
  );
}
