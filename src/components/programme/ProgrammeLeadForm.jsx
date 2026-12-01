import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, Loader2, MessageCircle } from "lucide-react";
import { submitLead } from "../../lib/leads";
import { trackLead } from "../../lib/analytics";
import PhoneField from "../ui/PhoneField";
import {
  composeE164,
  defaultPhoneValue,
  formatE164ForDisplay,
  validatePhone,
} from "../../lib/phone";
import { openWhatsApp } from "./rtr-helpers";
import {
  CONTACT_CONSENT,
  LEAD_MAGNET,
  PROGRAMME_NAME,
  SESSIONS_LABEL,
} from "../../data/road-to-remission";

// The lead source our own API sees. analytics.js reduces it to "programme"
// before anything reaches Meta or Google, so the programme's name never ties
// a health condition to a browser.
const SOURCE = `programme:${LEAD_MAGNET}`;

/**
 * The programme's lead form: a name and a WhatsApp number for Janet or Anita
 * to call. Nothing is paid here. On success it fires the ad platforms' Lead
 * event once and swaps itself for a thank-you card.
 *
 * Kept to two fields on purpose (the research behind the landing test: every
 * extra field costs leads). Who it is for and the condition are asked on the
 * call, or by the quiz, which hands its answers in as `answers`.
 *
 * Contact consent is required, not optional: Act 843 s.40 needs it before
 * anyone calls about the programme. The ticked wording's version travels in
 * `answers.consent`, and nothing a visitor chose reaches our API before it is
 * ticked.
 *
 * @param {{
 *   variant: string,                 landing design, saved with the lead
 *   answers?: Record<string,string>, the quiz's answers (values from FIT_CHECK)
 *   title?: string|null,
 *   ctaLabel?: string,
 *   idPrefix?: string,
 *   className?: string,              the card's own look
 *   onDone?: () => void,             called once the lead is saved
 * }} props
 */
export default function ProgrammeLeadForm({
  variant,
  answers: given = {},
  title = `Ask for a call about ${PROGRAMME_NAME}`,
  ctaLabel = "Ask for a call",
  idPrefix = "rtr",
  className = "rounded-[22px] border border-black/5 bg-white p-5 shadow-[0_18px_50px_-20px_rgba(20,40,30,0.35)] sm:p-7",
  onDone,
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState(() => defaultPhoneValue());
  const [session, setSession] = useState(false);
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState("idle"); // idle | loading | error | done
  const [errors, setErrors] = useState({});
  const firedRef = useRef(false);
  const doneRef = useRef(null);

  // The thank-you card is far shorter than the form, so without this the page
  // keeps its scroll offset and a phone reader lands below it.
  useEffect(() => {
    if (status === "done") doneRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [status]);

  const loading = status === "loading";

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    const next = {};
    if (!name.trim()) next.name = "Please enter your name.";
    const check = validatePhone(phone);
    if (!check.ok) next.phone = check.message;
    if (!consent) next.consent = "Please tick this box so we can call you.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setStatus("loading");
    try {
      await submitLead({
        leadMagnet: LEAD_MAGNET,
        fullName: name.trim(),
        whatsapp: composeE164(phone),
        healthInterest: given.condition || undefined,
        answers: {
          ...given,
          variant,
          infoSession: session ? "yes" : "no",
          consent: CONTACT_CONSENT.version,
        },
        source: SOURCE,
        consentGiven: true,
      });
      if (!firedRef.current) {
        firedRef.current = true;
        trackLead({ source: SOURCE, variant });
      }
      setStatus("done");
      onDone?.();
    } catch {
      setStatus("error");
    }
  };

  if (status === "done") {
    const first = name.trim().split(/\s+/)[0];
    return (
      <div ref={doneRef} className={className} role="status">
        <div className="mb-4 flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E1EEE7]">
            <CheckCircle2 size={22} className="text-[#1F5C48]" />
          </span>
          <div>
            <p className="text-[18px] font-bold leading-snug text-[#1E2A27]">
              Thank you{first ? `, ${first}` : ""}.
            </p>
            <p className="text-[15px] leading-relaxed text-[#4A5753]">
              A member of our team will call you on {formatE164ForDisplay(phone)} within a day.
              {session ? " We will send the information session link on WhatsApp too." : ""}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => openWhatsApp(`Hi, I'd like to talk about ${PROGRAMME_NAME}.`)}
          className="inline-flex cursor-pointer items-center gap-2 border-none bg-transparent p-0 text-left font-bold text-[#1F5C48] hover:underline"
        >
          <MessageCircle size={16} /> Rather talk now? Message us on WhatsApp
        </button>
      </div>
    );
  }

  const inputClass = `w-full rounded-xl border border-[#DCD8CC] bg-[#FBFAF6] px-4 py-3.5 text-[16px] text-[#1E2A27] placeholder:text-[#9AA39F] transition-all focus:border-[#1F5C48] focus:outline-none focus:ring-2 focus:ring-[#1F5C48]/30 ${
    loading ? "opacity-60" : ""
  }`;
  const labelClass = "mb-1.5 block text-[13px] font-semibold text-[#1E2A27]";
  const errorClass = "mt-1.5 text-[12.5px] font-semibold text-[#C0392B]";
  const boxClass = "mt-0.5 h-5 w-5 shrink-0 accent-[#1F5C48]";

  return (
    <div>
      <form onSubmit={handleSubmit} noValidate className={`flex flex-col gap-4 ${className}`}>
        {title && <p className="text-[19px] font-bold leading-snug text-[#1E2A27]">{title}</p>}

        <div>
          <label className={labelClass} htmlFor={`${idPrefix}-name`}>Your name</label>
          <input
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
          fieldClass="px-4 py-3.5 text-[16px]"
          value={phone}
          onChange={(next) => {
            setErrors((x) => ({ ...x, phone: undefined }));
            setPhone(next);
          }}
          error={errors.phone}
          hint={composeE164(phone) ? `We'll call ${formatE164ForDisplay(phone)}` : undefined}
          disabled={loading}
          required
        />

        <label className="flex cursor-pointer items-start gap-3 text-[14.5px] leading-snug text-[#4A5753]">
          <input
            type="checkbox"
            checked={session}
            onChange={(e) => setSession(e.target.checked)}
            disabled={loading}
            className={boxClass}
          />
          <span>{SESSIONS_LABEL}</span>
        </label>

        <div>
          <label className="flex cursor-pointer items-start gap-3 text-[14.5px] leading-snug text-[#1E2A27]">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => {
                setErrors((x) => ({ ...x, consent: undefined }));
                setConsent(e.target.checked);
              }}
              disabled={loading}
              aria-invalid={Boolean(errors.consent)}
              className={boxClass}
            />
            <span>{CONTACT_CONSENT.text}</span>
          </label>
          {errors.consent && <p className={errorClass}>{errors.consent}</p>}
        </div>

        <button
          type="submit"
          disabled={loading}
          className={`flex min-h-[54px] w-full items-center justify-center gap-2 rounded-full bg-[#1F5C48] px-8 py-4 text-[16px] font-bold text-white transition-all hover:bg-[#17483A] ${
            loading ? "cursor-not-allowed opacity-80" : "cursor-pointer"
          }`}
        >
          {loading ? (
            <>
              <Loader2 size={18} className="animate-spin" /> Sending...
            </>
          ) : (
            <>
              {ctaLabel} <ArrowRight size={18} />
            </>
          )}
        </button>

        <p className="text-[12px] leading-relaxed text-[#7A8581]">
          You pay nothing now. We will call you to provide more details on how to register for the programme.{" "}
          <Link to="/privacy" className="font-semibold text-[#1F5C48]">Privacy policy</Link>
        </p>
      </form>

      {status === "error" && (
        <div role="alert" className="mt-3 rounded-2xl border border-[#E8E2D3] bg-white p-4 text-[14px] leading-relaxed text-[#1E2A27]">
          <p className="mb-1 font-semibold">We could not send that just now.</p>
          <p className="mb-3 text-[#4A5753]">
            Please try again. If it keeps failing, message us on WhatsApp and we will call you.
          </p>
          <button
            type="button"
            onClick={() => openWhatsApp(`Hi, I'd like a call about ${PROGRAMME_NAME}.`)}
            className="inline-flex cursor-pointer items-center gap-2 border-none bg-transparent p-0 text-left font-bold text-[#1F5C48] hover:underline"
          >
            <MessageCircle size={16} /> Message us on WhatsApp
          </button>
        </div>
      )}
    </div>
  );
}
