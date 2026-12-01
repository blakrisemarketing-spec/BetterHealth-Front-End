// Copy and facts for the Road to Remission 2027 landing page
// (/road-to-remission).
// Every figure here comes from the programme plan and the marketing plan Damzi
// approved in November 2026: price, couples package, deposit, dates and what a
// member gets. Change a number here only when the plan changes, because the
// callers quote the same numbers on the phone.
//
// Wording rules (Public Health Act 2012 s.114, and the plan's own list): no
// "cure", "defeat", "reverse" or "come off your medicines", no promise that
// anyone is in remission by day 90, "includes a glucometer", never "free
// glucometer", and no money-back promise tied to results.
//
// No asset imports: src/data/seo-static.js pulls the SEO strings from here in
// a plain Node context at build time.

export const PROGRAMME_NAME = "Road to Remission 2027";

/** The lead_magnet slug the leads land under on the admin Leads page. */
export const LEAD_MAGNET = "road-to-remission-2027";

/**
 * The contact consent the form asks for. Act 843 s.40 needs prior consent
 * before anyone calls or messages a lead about the programme. Its version is
 * sent with every lead in `answers.consent`, so a later change of wording
 * stays traceable lead by lead. Bump the version whenever the text changes.
 */
export const CONTACT_CONSENT = {
  version: "rtr2027-contact-v2",
  text: "BetterHealth may call me and message me on WhatsApp about Road to Remission 2027.",
};

export const SEATS = 40;

export const PRICE = {
  single: "GHS 2,750",
  // 2,750 over 13 weeks is 211.5; "about" because it is rounded.
  perWeek: "about GHS 212 a week",
  couple: "GHS 5,000",
  deposit: "GHS 1,000",
  coupleDeposit: "GHS 2,000",
  balanceBy: "13 January",
  referral: "GHS 100",
};

export const FACTS = {
  seats: `${SEATS} slots only`,
  where: "Accra",
  region: "Greater Accra",
  starts: "Starts 18 January",
  length: "13 weeks",
};

/** The headline (Damzi, 28 November 2026). */
export const HEADLINE = "90 days to better blood sugar & pressure";

/**
 * The 13 weeks, from the plan's "Three phases" table. Day 1 is Monday 18 January.
 * The page names each phase by what you do in it (council review, 28 November
 * 2026); the plan's own names are kept in `planName` for the callers.
 */
export const PHASES = [
  {
    label: "Week 0",
    dates: "4 to 17 January",
    planName: "Set up",
    name: "Your health check and onboarding box",
    points: [
      "Do your pre-programme Complete Health Check with a BetterHealth Partner lab",
      "Receive your 90-Day meal plan",
      "Set up the BetterHealth app on your phone",
      "Receive your onboarding box, delivered to your address",
    ],
  },
  {
    label: "Weeks 1 to 4",
    dates: "18 January to 14 February",
    planName: "Reset",
    name: "Food as medicine",
    points: [
      "Learn how to eat the right foods for your health",
      "Sweet tooth? No problem. Discover healthy tasty treats for diabetics",
      "No oil no problem. How to cook tasty meals with less oil and salt",
      "Cut the carb: Healthy and tasty carb alternatives to your favourite meals.",
    ],
  },
  {
    label: "Weeks 5 to 8",
    dates: "15 February to 14 March",
    planName: "Build",
    name: "Wonder Fibre",
    points: [
      "Learn how to add fibre to your everyday meals",
      "Double Trouble: Fibre & Protein combinations for weight loss",
      "Night Out? How to stay healthy eating out.",
      "Reducing inflammation and detoxification",
    ],
  },
  {
    label: "Weeks 9 to 13",
    dates: "15 March to 17 April",
    planName: "Lock in",
    name: "Habits for a healthy life",
    points: [
      "Falling in love again",
      "Muscle Memory: Why you need more muscles",
      "Mobility and core strength",
      "It's always Day 1. Life after the 90 Days.",
    ],
  },
];

/** The "Daily Activities" box under the 13 weeks. */
export const WEEK_RHYTHM = [
  { when: "Every day", what: "Take a picture of your plate using the BetterHealth App" },
  { when: "Every morning", what: "Record your fasting sugar level in the BetterHealth App. We read your meals and blood readings every weekday." },
  { when: "Tuesdays, 7:30 pm", what: "Our weekly online expert sessions." },
  { when: "Saturdays, 6:30 am", what: "Two hours of activity in Accra, starting with your weight and blood pressure readings." },
];

/** The 13 Tuesday calls, from the plan. */
export const CALL_TOPICS = [
  { date: "19 Jan", topic: "Know your numbers: how blood sugar and blood pressure work, and what to do if a reading is too high or too low", guest: "Doctor" },
  { date: "26 Jan", topic: "Spike check: which meals push your sugar up", guest: "Dietitian" },
  { date: "2 Feb", topic: "Shake the salt: stock cubes, salt and your blood pressure", guest: "Dietitian" },
  { date: "9 Feb", topic: "Your medicines: why doses change, and how to fast safely in Ramadan and Lent", guest: "Doctor or pharmacist" },
  { date: "16 Feb", topic: "Wonder Fibre: psyllium, and swaps for rice, banku and fufu", guest: "Dietitian" },
  { date: "23 Feb", topic: "Walk it off: walking after meals and strength training at home", guest: "Physiotherapist or trainer" },
  { date: "2 Mar", topic: "Eating out: chop bars, funerals, church and office parties", guest: "Coach and a member" },
  { date: "9 Mar", topic: "Sleep, stress and your sugar", guest: "Psychologist" },
  { date: "16 Mar", topic: "Protect your feet, eyes and kidneys", guest: "Doctor or optometrist" },
  { date: "23 Mar", topic: "Easter, parties and the family table", guest: "Dietitian" },
  { date: "30 Mar", topic: "One pot for everyone: cooking for the family without cooking twice (live demo)", guest: "Chef" },
  { date: "6 Apr", topic: "Smart shopping: buying on a budget and reading food labels", guest: "Dietitian" },
  { date: "13 Apr", topic: "It's always Day 1: your plan after the 90 days", guest: "Doctor and coaches" },
];

/** The Saturday mornings, from the plan. Members pay every venue fee (Damzi, 1 December 2026). */
export const SATURDAYS = [
  { date: "16 Jan", what: "Kick-off: weight, blood pressure and waist checks, glucometer lessons and a short group walk" },
  { date: "23 Jan", what: "Guided walk at Legon or Achimota Forest" },
  { date: "30 Jan", what: "Dance aerobics" },
  { date: "6 Feb", what: "Tennis taster with a coach" },
  { date: "13 Feb", what: "Swimming in the shallow end" },
  { date: "20 Feb", what: "Easy hike at Aburi or Shai Hills" },
  { date: "27 Feb", what: "Strength circuit at an outdoor gym" },
  { date: "6 Mar", what: "Independence Day: an optional family walk" },
  { date: "13 Mar", what: "Midpoint check, then yoga and stretching" },
  { date: "20 Mar", what: "Walking football, badminton or beach volleyball" },
  { date: "27 Mar", what: "Easter Saturday: no session" },
  { date: "3 Apr", what: "Cycling or a golf taster" },
  { date: "10 Apr", what: "Members' choice: repeat your favourite" },
  { date: "17 Apr", what: "Graduation: results, certificates and a fun walk" },
];

/**
 * What a member gets, from the plan's member list, the box and the coaching
 * sections. `focus` is the part of the photo a tall crop keeps.
 */
export const INCLUDED = [
  {
    icon: "flask",
    photo: "/photos/page-book.webp",
    focus: "82% 50%",
    title: "Your Complete Health Check before the programme starts",
    items: [
      "HbA1c, fasting sugar, cholesterol, kidney function test, liver function test, a full blood count, and a urine test. This gives us a complete picture of your health and creates a benchmark we measure your progress against",
      "A doctor reviews your results and writes your medicine plan before Day 1",
      "Are you on insulin, or a sulfonylurea such as gliclazide? The doctor also adjusts your plan to fit the programme",
    ],
  },
  {
    icon: "box",
    photo: "/photos/rtr-box.webp",
    focus: "50% 50%",
    title: "Your onboarding box, which includes a glucometer",
    items: [
      "A glucometer, with the lancets and test strips to last you the full 90 days",
      "A food scale, and a BetterHealth measurement cup and ladle to measure rice, banku and other starches",
      "Psyllium husk fibre to last the 90 days",
      "Four guides: foods to eat more of, Ghanaian swaps for foods to limit, how blood sugar and blood pressure work, and your 90-Day meal plan",
      "An alarm card for your fridge that tells you what to do if a reading is too low or too high",
    ],
  },
  {
    icon: "eye",
    photo: "/photos/page-contact.webp",
    focus: "45% 50%",
    title: "Your personal coach",
    items: [
      "Your coach reads your blood sugar readings and meal logs every weekday",
      "Regular one-on-one calls with your coach, from Day 2 to the end of the programme",
      "A WhatsApp group with all 40 members. You are not on this journey alone",
    ],
  },
  {
    icon: "stethoscope",
    photo: "/photos/page-nutritionists.webp",
    focus: "30% 50%",
    title: "A doctor and a dietitian on your side",
    items: [
      "Each cohort has a dedicated medical doctor and a dietitian who oversee the cohort and step in when needed",
      "As your health changes, the doctor also makes changes to your medication where necessary. Do not change your medicines without speaking to the doctor",
      "The dietitian provides continuous guidance on what to eat and ways to improve your diet",
    ],
  },
  {
    icon: "users",
    photo: "/photos/page-whatwetest.webp",
    focus: "55% 50%",
    title: "13 weekly online expert sessions",
    items: [
      "Every Tuesday, from 7:30 to 8:30 pm, we bring an expert to speak to the cohort on a related topic",
      "20 minutes of teaching, 20 minutes for your questions, and 20 minutes of members sharing their week",
      "Guests include metabolic consultants, a physiotherapist, a psychologist, a chef, and many more",
    ],
  },
  {
    icon: "sun",
    photo: "/photos/rtr-saturday.webp",
    focus: "50% 50%",
    title: "Saturday morning group exercises",
    items: [
      "On Saturdays from 6:30 to 8:30 am, we explore different exercises such as walks, dance aerobics, tennis, swimming, hiking, strength training, yoga, team games, cycling and golf",
      "All to help you find the right fitness activity that you will keep for life",
      "We check your weight and blood pressure at every session",
    ],
  },
];

/** Said plainly next to the price, so nobody learns about a cost on the call. */
export const NOT_INCLUDED = [
  "Saturday activity fees. You pay each venue fee yourself. You are also responsible for purchasing the equipment needed for each activity you choose to join.",
  "A blood pressure monitor, if you take blood pressure medicines. You need your own upper-arm monitor (Omron M2 Intelli IT or M3 Comfort).",
];

/** Who the January group is for. */
export const WHO = [
  "Adults in Greater Accra with Type 2 Diabetes, Pre-Diabetes or Hypertension, or more than one of these",
  "You must have a smartphone and be able to attend both the Tuesday expert sessions and the Saturday exercise sessions",
  "You must be committed to doing the daily work to bring your blood sugar or blood pressure under control. You can be kicked out of the programme for non-compliance with our house rules",
];

/** The eight house rules, as Damzi reworded them on 1 December 2026. Members agree to them on sign-up. */
export const RULES = [
  "Take a picture of every meal in the BetterHealth App",
  "Measure your starch with the measuring cup included in your onboarding box",
  "No added sugar in your drinks or meals",
  "No consumption of alcohol in any form",
  "Reduce the use of salt and oil in your meals",
  "Walk 8,000 steps a day for the entire 90 days",
  "Test your blood sugar on your schedule, and get weighed on Saturdays",
  "Join the Tuesday session live, or watch the recording within 2 days",
];

/** What happens after someone asks for a call. */
export const CALL_STEPS = [
  { title: "We call you within a day", body: "A member of our team calls the number you left." },
  { title: "We answer your questions", body: "We take you through the 90 days and check it suits you, for example if you take insulin." },
  { title: "Pay a deposit to secure your slot", body: `If you decide to join, a ${PRICE.deposit} deposit by MoMo or card secures your slot. If you decide not to join, you owe nothing.` },
];

export const HONEST = [
  "Nobody can promise remission in 90 days. You work towards a personal target set from your own starting numbers.",
  "Your medicines change only when the doctor says so.",
  "We do not sell supplements.",
];

export const NOT_THIS_COHORT = [
  "Type 1 diabetes",
  "Pregnant, planning a pregnancy soon, or breastfeeding",
  "On dialysis, or with an active foot ulcer",
];

export const FAQ = [
  {
    q: "Is this a cure for diabetes?",
    a: "No. You work with a doctor and a coach to bring your blood sugar and blood pressure numbers down. Remission of Type 2 diabetes is a long-term goal. It takes longer than 90 days to confirm, and not everyone gets there. This programme gives you the tools to work towards it.",
  },
  {
    q: "How much time does it take?",
    a: "One hour on Tuesday evenings and two hours on Saturday mornings. That's 3 hours of sessions a week, plus your daily activities, to put you on a solid footing to take back control of your health.",
  },
  {
    q: "I take insulin. Can I join?",
    a: "Yes. The doctor reviews your results and medicines before Day 1 and plans any changes, because eating differently can bring your sugar down fast.",
  },
  {
    q: "I fast in Ramadan or Lent. Is that safe?",
    a: "Tell us at your health check. The doctor will write a fasting plan for you, especially if you take insulin or a sulfonylurea.",
  },
  {
    q: "When and how do I pay?",
    a: `You only pay after the call, if you decide to join. A ${PRICE.deposit} deposit secures your slot (${PRICE.coupleDeposit} for a couple). Pay the rest by ${PRICE.balanceBy}. You can pay by MoMo or card.`,
  },
  {
    q: "Can I get a refund?",
    a: "Once the programme starts, you cannot request a refund. There is also no refund if you are removed for not following the house rules.",
  },
  {
    q: "Is there a price for couples?",
    a: `Yes. Couples living together pay ${PRICE.couple} for both. You each get your own health check, coaching, lancing device, lancets and test strips, and share one onboarding box, glucometer, scale and set of guides.`,
  },
  {
    q: "Can my son or daughter abroad pay for me?",
    a: "Yes. Our payment link accepts cards from abroad.",
  },
  {
    q: "What if I miss a Tuesday session?",
    a: "Every session is recorded. Watch it within 2 days and it counts.",
  },
  {
    q: "Can my company pay?",
    a: "Yes. We invoice employers for staff slots.",
  },
  {
    q: "Do I get a discount if I bring a friend?",
    a: `Yes. Once your friend pays in full, you each get ${PRICE.referral} off.`,
  },
];

/**
 * The quiz: the five questions. `value`s land in marketing_leads.answers.
 * A `multi` question takes more than one answer, saved as one string in the
 * order listed here ("type2, high_bp"). Its `only` option stands alone:
 * picking it clears the rest, and picking another clears it.
 *
 * Every question after the first is about the person joining. `relative`
 * holds the wording that changes when that is not the visitor ("A parent or
 * relative"), so someone abroad answers for their mother in Accra.
 */
export const FIT_CHECK = {
  headline: "Is this programme right for you?",
  lede: "This programme is for people with Pre-Diabetes, Diabetes and/or Hypertension.",
  start: "See if you qualify",
  questions: [
    {
      key: "forWhom",
      q: "Who will be signing up?",
      options: [
        { value: "me", label: "Me" },
        { value: "couple", label: "Me and my partner" },
        { value: "relative", label: "A parent or relative" },
      ],
    },
    {
      key: "condition",
      q: "What are you working on?",
      relative: { q: "What is the person joining working on?" },
      hint: "Choose all that apply.",
      multi: true,
      options: [
        { value: "type2", label: "Type 2 diabetes" },
        { value: "prediabetes", label: "Prediabetes" },
        { value: "high_bp", label: "High blood pressure" },
        { value: "not_sure", label: "Not sure yet", only: true },
      ],
    },
    {
      key: "inAccra",
      q: "Do you live in Greater Accra?",
      relative: { q: "Does the person joining live in Greater Accra?" },
      hint: "The Saturday sessions and health checks are in Accra.",
      options: [
        { value: "yes", label: "Yes" },
        { value: "no", label: "No" },
      ],
    },
    {
      key: "notThisCohort",
      q: "Do any of these apply?",
      relative: { q: "Do any of these apply to the person joining?" },
      list: NOT_THIS_COHORT,
      options: [
        { value: "none", label: "None of these" },
        { value: "yes", label: "Yes, one of these" },
      ],
    },
    {
      key: "committed",
      q: "Are you ready to commit to the 90 days?",
      hint: "Our science-backed approach to getting your blood sugar or blood pressure under control needs you to:",
      relative: {
        q: "Is the person joining ready to commit to the 90 days?",
        hint: "Our science-backed approach to getting their blood sugar or blood pressure under control needs them to:",
      },
      list: [
        "Join the Tuesday and Saturday sessions",
        "Take a picture of every meal",
        "Walk 8,000 steps a day",
        "Follow all our house rules",
      ],
      options: [
        { value: "yes", label: "Yes, I'm ready", relative: { label: "Yes, they're ready" } },
        { value: "no", label: "Not yet" },
      ],
    },
  ],
  next: "Continue",
  fits: {
    title: "Congratulations! You qualify 🎉",
    body: "Leave your number below and we will call you within a day to register you for the programme.",
    relative: {
      title: "Congratulations! They qualify 🎉",
      body: "Leave your number below and we will call you within a day to register them for the programme.",
    },
  },
  outsideAccra: {
    title: "This cohort is reserved for those in Accra.",
    body: "Leave your number and we will let you know when a cohort opens near you.",
    relative: { body: "Leave your number and we will let you know when a cohort opens near them." },
  },
  notThisCohort: {
    title: "This cohort is not the right fit for you yet.",
    body: "These conditions need closer medical care than a group can give. Message us and we will help you find the right care.",
    whatsapp: "Hi, I'd like help finding the right care for my sugar or blood pressure.",
    relative: {
      title: "This cohort is not the right fit for them yet.",
      body: "These conditions need closer medical care than a group can give. Message us and we will help you find the right care for them.",
      whatsapp: "Hi, I'd like help finding the right care for my relative's sugar or blood pressure.",
    },
  },
  notReady: {
    title: "This cohort needs your full commitment.",
    body: "That's okay. If you have questions or want to talk it through first, message us on WhatsApp.",
    whatsapp: `Hi, I have a question about ${PROGRAMME_NAME}.`,
    relative: { title: "This cohort needs their full commitment." },
  },
};

/** The large photo call to action above the questions. */
export const BIG_ASK = {
  heading: "Walk this road with us",
  body: "Starting Monday 18 January.\n2027 can be the year you finally gain control over your health and begin the journey towards a healthier, happier life.\nWe are ready to help you make that possible. Are you?",
  photoAlt: "Members in BetterHealth shirts walking up a road at sunrise, one turning back to invite you along",
};

export const CLOSE = {
  heading: `Only ${SEATS} slots for the January cohort`,
  body: "Request a call and we will call you within a day to answer your questions. Day 1 is Monday 18 January.",
};

export const SESSIONS_LABEL = "Invite me to a free online information session";

/** SEO strings. Plain text only: this object is read by vite.config.js. */
export const ROAD_TO_REMISSION_SEO = {
  title: "Road to Remission 2027: a 90-day sugar and blood pressure programme in Accra | BetterHealth Africa",
  description:
    "A 13-week programme in Greater Accra for those diagnosed with Pre-Diabetes, Diabetes and/or Hypertension. 40 slots only, starting 18 January 2027. GHS 2,750 for one person, or GHS 5,000 for couples.",
  imageAlt: "A morning walking group on a quiet road in Accra",
};
