import { useState } from "react";
import { Link } from "react-router-dom";
import { MessageCircle, Mail, Phone, Camera, ArrowRight, Clock, CheckCircle2 } from "lucide-react";
import Seo from "../components/Seo";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import PagePhoto from "../components/ui/PagePhoto";
import Reveal from "../components/ui/Reveal";
import GradientOrb from "../components/ui/GradientOrb";
import PhoneField from "../components/ui/PhoneField";
import { composeE164, defaultPhoneValue, validatePhone } from "../lib/phone";
import { whatsappUrl } from "../lib/whatsapp";
import { trackContactClick } from "../lib/analytics";

const CHANNELS = [
  {
    icon: MessageCircle,
    label: "WhatsApp (fastest response)",
    body: "Send us a message on WhatsApp and you will hear back quickly. We usually reply within one to two hours during business hours. Good for general questions, account help, and booking support.",
    details: [
      { key: "Number", val: "+233 268 596 410" },
      { key: "Hours", val: "Mon-Sat, 7:00 AM - 8:00 PM GMT" },
      { key: "Avg. response", val: "Under 2 hours" },
    ],
    cta: "Chat on WhatsApp",
    href: "https://wa.me/message/MJ3HXLS2NDQEJ1",
    primary: true,
    color: "from-green-400 to-emerald-500",
  },
  {
    icon: Mail,
    label: "Email",
    body: "For detailed enquiries, partnership requests, media enquiries, or anything that needs a thorough response.",
    details: [
      { key: "General", val: "hello@betterhealth.africa" },
      { key: "Support", val: "support@betterhealth.africa" },
      { key: "Partnerships", val: "partners@betterhealth.africa" },
      { key: "Media", val: "press@betterhealth.africa" },
      { key: "Privacy", val: "privacy@betterhealth.africa" },
    ],
    cta: "Send an Email",
    href: "mailto:hello@betterhealth.africa",
    primary: false,
    color: "from-blue-400 to-cyan-500",
  },
  {
    icon: Phone,
    label: "Phone",
    body: "Prefer to talk to a person? Call us during business hours. If we miss you, we will call you back within 4 hours.",
    details: [
      { key: "Number", val: "+233 268 596 410" },
      { key: "Hours", val: "Mon-Fri, 8:00 AM - 6:00 PM GMT" },
    ],
    cta: "Call Us",
    href: "tel:+233268596410",
    primary: false,
    color: "from-violet-400 to-purple-500",
  },
  {
    icon: Camera,
    label: "Follow Us",
    body: "Health tips, product updates, and community stories. DMs are open on all platforms.",
    details: [
      { key: "Facebook", val: "@betterhealth.africa" },
      { key: "Instagram", val: "@betterhealth.africa" },
      { key: "Twitter / X", val: "@BetterHealth Africa" },
      { key: "LinkedIn", val: "BetterHealth Africa" },
      { key: "TikTok", val: "@betterhealth.africa" },
    ],
    cta: null,
    href: null,
    primary: false,
    color: "from-pink-400 to-rose-500",
  },
];

const SUBJECT_OPTIONS = [
  "General enquiry",
  "I need help with my account",
  "I have a question about my results",
  "I am interested in a condition program",
  "I would like to book a collection",
  "Partnership or business enquiry",
  "Media or press enquiry",
  "Feedback or suggestion",
  "I would like to report an issue",
  "Other",
];

const ENQUIRY_TYPES = [
  {
    title: "Corporate & Group Screening",
    body: "Interested in BetterHealth for your team or organisation? We offer custom group testing options for teams of 10+.",
    email: "partners@betterhealth.africa",
  },
  {
    title: "Healthcare Providers & Clinics",
    body: "Are you a doctor, clinic, or hospital that wants to partner with BetterHealth? We would love to talk about how we can work together.",
    email: "partners@betterhealth.africa",
  },
  {
    title: "Media & Press",
    body: "For media enquiries, interview requests, or press-related questions.",
    email: "press@betterhealth.africa",
  },
  {
    title: "Data Privacy & Account Deletion",
    body: "For privacy-related requests including data export or account deletion. Response within 30 days per our privacy policy.",
    email: "privacy@betterhealth.africa",
  },
];

const RESPONSE_TIMES = [
  { channel: "WhatsApp", time: "Within 2 hours (business hours)" },
  { channel: "Email", time: "Within 24 hours" },
  { channel: "Phone", time: "Immediate or callback within 4 hours" },
  { channel: "Contact form", time: "Within 24 hours" },
  { channel: "Social media DMs", time: "Within 24 hours" },
];

function ContactForm() {
  const [submitted, setSubmitted] = useState(false);
  const [whatsAppUrl, setWhatsAppUrl] = useState("");
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  // Optional here, unlike the booking and lead forms — so an empty field is
  // allowed through, and only a half-typed one is stopped.
  const [phone, setPhone] = useState(() => defaultPhoneValue());
  const [phoneError, setPhoneError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    const e164 = composeE164(phone);
    if (e164) {
      const check = validatePhone(phone);
      if (!check.ok) {
        setPhoneError(check.message);
        return;
      }
    }
    setPhoneError("");

    const text = `Hi BetterHealth Africa! 👋\n\nName: ${form.name}\nEmail: ${form.email}${e164 ? `\nPhone: ${e164}` : ""}\nSubject: ${form.subject}\n\nMessage:\n${form.message}`;
    // This opens a prefilled WhatsApp draft; it does not send anything, so the
    // confirmation copy below asks the visitor to press send. The link must use
    // the number, not the wa.me/message short link, which drops ?text=.
    const url = whatsappUrl(text);
    setWhatsAppUrl(url);
    window.open(url, "_blank");
    trackContactClick({ method: "whatsapp_form", group: "info", location: "info:contact_form" });
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="bg-green-50 border border-green-200 rounded-card p-8 text-center">
        <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 size={24} className="text-green-600" />
        </div>
        <h3 className="text-[18px] font-bold text-text-primary font-heading mb-2">Almost there — press send in WhatsApp</h3>
        <p className="text-[14px] text-text-secondary leading-relaxed">
          We have opened WhatsApp with your message ready. Press send there and we will
          reply within 24 hours.{" "}
          {/* A button, not a link: GA4 records the full address of every outbound
              link clicked, and this one contains what the visitor typed. */}
          <button
            type="button"
            onClick={() => window.open(whatsAppUrl, "_blank", "noopener,noreferrer")}
            className="text-primary font-semibold underline-offset-2 hover:underline bg-transparent border-none p-0 cursor-pointer text-[14px]"
          >
            WhatsApp did not open? Tap here
          </button>
          , or message us directly at{" "}
          <a href={whatsappUrl()} rel="noopener noreferrer" className="text-primary font-semibold underline-offset-2 hover:underline no-underline">
            +233 268 596 410
          </a>
          .
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white border border-border rounded-card p-4 sm:p-8 shadow-sm flex flex-col gap-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor="contact-name" className="block text-[13px] font-semibold text-text-primary mb-1.5">Full Name *</label>
          <input
            id="contact-name"
            name="name"
            required
            type="text"
            placeholder="Your full name"
            value={form.name}
            onChange={e => setForm({ ...form, name: e.target.value })}
            className="w-full border border-border rounded-btn px-4 py-3 text-[14px] text-text-primary bg-section-alt focus:outline-none focus:ring-2 focus:ring-teal-600 transition-all"
          />
        </div>
        <div>
          <label htmlFor="contact-email" className="block text-[13px] font-semibold text-text-primary mb-1.5">Email *</label>
          <input
            id="contact-email"
            name="email"
            required
            type="email"
            placeholder="your@email.com"
            value={form.email}
            onChange={e => setForm({ ...form, email: e.target.value })}
            className="w-full border border-border rounded-btn px-4 py-3 text-[14px] text-text-primary bg-section-alt focus:outline-none focus:ring-2 focus:ring-teal-600 transition-all"
          />
        </div>
      </div>
      <PhoneField
        id="contact-phone"
        label="Phone (optional)"
        fieldClass="px-4 py-3 text-[14px]"
        value={phone}
        onChange={(next) => {
          setPhoneError("");
          setPhone(next);
        }}
        error={phoneError}
      />
      <div>
        <label htmlFor="contact-subject" className="block text-[13px] font-semibold text-text-primary mb-1.5">Subject *</label>
        <select
          id="contact-subject"
          name="subject"
          required
          value={form.subject}
          onChange={e => setForm({ ...form, subject: e.target.value })}
          className="w-full border border-border rounded-btn px-4 py-3 text-[14px] text-text-primary bg-section-alt focus:outline-none focus:ring-2 focus:ring-teal-600 transition-all appearance-none"
        >
          <option value="">Select a topic</option>
          {SUBJECT_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="contact-message" className="block text-[13px] font-semibold text-text-primary mb-1.5">Message *</label>
        <textarea
          id="contact-message"
          name="message"
          required
          rows={5}
          placeholder="Tell us how we can help..."
          value={form.message}
          onChange={e => setForm({ ...form, message: e.target.value })}
          className="w-full border border-border rounded-btn px-4 py-3 text-[14px] text-text-primary bg-section-alt focus:outline-none focus:ring-2 focus:ring-teal-600 transition-all resize-none"
        />
      </div>
      <button
        type="submit"
        className="self-start inline-flex items-center gap-2 bg-primary hover:bg-primary-dark text-white rounded-btn px-7 py-3.5 text-sm font-bold font-heading transition-all hover:-translate-y-0.5"
      >
        Send Message <ArrowRight size={15} />
      </button>
    </form>
  );
}

export default function ContactPage() {
  return (
    <div className="bg-base min-h-screen overflow-x-hidden">
      <Seo route="contact" />
      <Nav />
      <main>

      {/* Hero */}
      <section className="flex items-center pt-[120px] pb-10 px-6 bg-base relative overflow-hidden">
        <GradientOrb color="green" size="560px" className="top-[-10%] right-[-8%]" />
        <GradientOrb color="blue" size="340px" className="bottom-[-10%] left-[-5%]" />
        <div className="max-w-[680px] mx-auto text-center relative z-10">
          <Reveal>
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-pill bg-primary-bg border border-primary/25 text-primary text-xs font-bold font-heading tracking-wider uppercase mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse-dot" />
              Get in Touch
            </span>
          </Reveal>
          <Reveal delay={0.1}>
            <h1 className="text-[1.8rem] sm:text-[2.6rem] md:text-[3.2rem] font-extrabold font-heading leading-[1.15] text-text-primary mb-4">
              We are here when{" "}
              <span className="text-primary tracking-normal pb-2 inline-block">
                you need us.
              </span>
            </h1>
          </Reveal>
          <Reveal delay={0.2}>
            <p className="text-lg text-text-secondary font-body max-w-[540px] mx-auto">
              Maybe you have a question about your results, need help with your account, or want to learn more about BetterHealth. Whatever it is, we would love to hear from you. We answer most messages within 24 hours.
            </p>
          </Reveal>
        </div>
      </section>
      <PagePhoto src="/photos/page-contact.webp" alt="A BetterHealth support team member smiling on a call" className="pb-6" />

      {/* Channel Cards */}
      <section className="py-16 px-6 bg-section-alt">
        <div className="max-w-[1100px] mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {CHANNELS.map((ch, i) => {
              const Icon = ch.icon;
              return (
                <Reveal key={i} delay={i * 0.07}>
                  <div className={`relative flex flex-col bg-white border rounded-card p-4 sm:p-6 h-full transition-all duration-300 hover:-translate-y-1 ${ch.primary ? "border-primary shadow-[0_0_0_2px_theme(colors.primary),0_8px_24px_rgba(107,142,127,0.12)]" : "border-border hover:shadow-card hover:border-primary/20"}`}>
                    {ch.primary && (
                      <span className="absolute -top-3 left-5 bg-primary text-white text-[10px] font-extrabold tracking-[0.12em] px-3 py-0.5 rounded-pill font-heading">
                        FASTEST
                      </span>
                    )}
                    <div className="w-10 h-10 rounded-card bg-primary/10 flex items-center justify-center mb-4">
                      {/* bg-primary/10 over white is ~#F0F3F2; a white glyph on it
                          is ~1.05:1, so these four tiles rendered empty. */}
                      <Icon size={18} className="text-primary" />
                    </div>
                    <h3 className="text-[15px] font-bold text-text-primary font-heading mb-2">{ch.label}</h3>
                    <p className="text-[13px] text-text-secondary leading-relaxed mb-4 flex-1">{ch.body}</p>
                    <div className="flex flex-col gap-1.5 mb-4">
                      {ch.details.map((d, di) => (
                        <div key={di} className="flex gap-1.5 text-[12px]">
                          <span className="text-text-muted shrink-0">{d.key}:</span>
                          <span className="text-text-secondary font-medium min-w-0 [overflow-wrap:anywhere]">{d.val}</span>
                        </div>
                      ))}
                    </div>
                    {ch.cta && ch.href && (
                      <a
                        href={ch.href}
                        rel="noopener noreferrer"
                        className={`inline-flex items-center gap-1.5 text-[13px] font-bold rounded-btn px-4 py-3 min-h-[44px] transition-all hover:-translate-y-0.5 no-underline justify-center ${ch.primary ? "bg-primary hover:bg-primary-dark text-white" : "bg-section-alt hover:bg-primary-bg text-primary border border-border hover:border-primary/30"}`}
                      >
                        {ch.cta} <ArrowRight size={13} />
                      </a>
                    )}
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Contact Form */}
      <section className="py-20 px-6 bg-base">
        <div className="max-w-[760px] mx-auto">
          <Reveal>
            <h2 className="text-[1.8rem] font-extrabold text-text-primary font-heading tracking-tight mb-2">Send us a message</h2>
            <p className="text-[14px] text-text-muted mb-8">Prefer a form? Fill this in and we will reply within 24 hours.</p>
          </Reveal>
          <Reveal delay={0.1}>
            <ContactForm />
          </Reveal>
        </div>
      </section>

      {/* Specific Enquiry Types */}
      <section className="py-16 px-6 bg-section-alt">
        <div className="max-w-[1000px] mx-auto">
          <Reveal>
            <h2 className="text-[1.6rem] font-extrabold text-text-primary font-heading mb-6">Specific enquiries</h2>
          </Reveal>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {ENQUIRY_TYPES.map((e, i) => (
              <Reveal key={i} delay={i * 0.06}>
                <div className="bg-white border border-border rounded-card p-5 hover:border-primary/25 hover:shadow-sm transition-all">
                  <h3 className="text-[15px] font-bold text-text-primary font-heading mb-1.5">{e.title}</h3>
                  <p className="text-[13px] text-text-secondary leading-relaxed mb-2">{e.body}</p>
                  <a href={`mailto:${e.email}`} className="text-[13px] text-primary font-semibold hover:underline underline-offset-2 no-underline">
                    {e.email}
                  </a>
                </div>
              </Reveal>
            ))}
            {/* Careers card */}
            <Reveal delay={0.24}>
              <div className="bg-white border border-border rounded-card p-5 hover:border-primary/25 hover:shadow-sm transition-all">
                <h3 className="text-[15px] font-bold text-text-primary font-heading mb-1.5">Careers</h3>
                <p className="text-[13px] text-text-secondary leading-relaxed mb-2">
                  Want to help us build better healthcare across Africa?
                </p>
                <div className="flex flex-col gap-1">
                  <Link to="/careers" className="text-[13px] text-primary font-semibold hover:underline underline-offset-2 no-underline">
                    See open positions →
                  </Link>
                  <a href="mailto:careers@betterhealth.africa" className="text-[13px] text-text-muted hover:text-primary transition-colors no-underline">
                    careers@betterhealth.africa
                  </a>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Response time table */}
      <section className="py-16 px-6 bg-base">
        <div className="max-w-[700px] mx-auto">
          <Reveal>
            <div className="flex items-center gap-2 mb-5">
              <Clock size={18} className="text-primary" />
              <h2 className="text-[17px] font-bold text-text-primary font-heading">Response Time Commitments</h2>
            </div>
            <div className="rounded-card border border-border overflow-hidden">
              {RESPONSE_TIMES.map((r, i) => (
                <div key={i} className={`flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-4 px-4 sm:px-5 py-3 sm:py-3.5 text-[14px] border-b border-border/50 last:border-0 ${i % 2 === 0 ? "bg-white" : "bg-section-alt/60"}`}>
                  <span className="font-semibold text-text-primary">{r.channel}</span>
                  <span className="text-text-secondary text-[13px] sm:text-[14px]">{r.time}</span>
                </div>
              ))}
            </div>
            <p className="text-[12px] text-text-muted mt-3 leading-relaxed">
              We read every message. If something is urgent, especially if it relates to a critical health result, please WhatsApp or call us directly rather than using email or the contact form.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Digital-first note */}
      <Reveal>
        <section className="py-10 px-6 bg-section-alt border-y border-border">
          <div className="max-w-[700px] mx-auto text-center">
            <p className="text-[14px] text-text-secondary leading-relaxed">
              <span className="font-semibold text-text-primary">BetterHealth Africa works online.</span> We do not have a walk-in office, but you can reach our team on WhatsApp, email, and phone throughout business hours.
            </p>
          </div>
        </section>
      </Reveal>

      {/* Bottom CTA */}
      <section className="py-20 lg:py-[100px] px-6 bg-primary relative overflow-hidden">
        <GradientOrb color="green" size="500px" className="top-[-20%] right-[-10%] opacity-30" />
        <div className="max-w-[560px] mx-auto text-center relative z-10">
          <Reveal>
            <h2 className="text-[1.7rem] sm:text-[2.2rem] md:text-[2.6rem] font-extrabold text-white font-heading tracking-tight mb-4">
              Ready to book your first test?
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="text-[16px] text-white/80 font-body mb-8">
              You do not need to contact us to begin. Choose the test that matches your concern and book online.
            </p>
          </Reveal>
          <Reveal delay={0.2}>
            <Link
              to="/book-tests"
              className="inline-flex items-center gap-2 bg-white text-primary rounded-btn px-8 py-4 text-base font-bold font-heading transition-all hover:-translate-y-0.5 hover:shadow-lg no-underline"
            >
              Book a test <ArrowRight size={18} />
            </Link>
          </Reveal>
        </div>
      </section>

      </main>
      <Footer />
    </div>
  );
}
