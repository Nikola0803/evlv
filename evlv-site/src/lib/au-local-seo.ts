/**
 * Dec 9 2026 AU local SEO push (evlvpeptides.com.au).
 *
 * One place for the Australian business identity used in structured data,
 * llms.txt and the city delivery pages, so Google, AI assistants and the
 * visible copy all describe the same business the same way.
 *
 * Address and ABN are optional env vars. Until Nikola sets them we publish
 * only what is true and already on the site: dispatch from Sydney, NSW.
 *   AU_ABN                 e.g. "12 345 678 901"
 *   AU_BUSINESS_STREET     street line of the dispatch address
 *   AU_BUSINESS_SUBURB     defaults to "Sydney"
 *   AU_BUSINESS_POSTCODE   e.g. "2000"
 *   AU_BUSINESS_PHONE      e.g. "+61 2 0000 0000"
 *   AU_SAME_AS             comma-separated profile URLs (Google Business Profile, socials, directories)
 *
 * Content rules (TGA): chemistry, documentation, stock, price and delivery
 * only. No dosing, administration, benefits or any therapeutic claim.
 */
import { AU_DISPATCH_CUTOFF } from "./au-dispatch";

export const AU_SITE_URL = "https://www.evlvpeptides.com.au";

export const AU_BUSINESS = {
  name: "EVLV Australia",
  legalName: process.env.AU_LEGAL_ENTITY || "EVLV Australia",
  abn: process.env.AU_ABN?.trim() || "",
  street: process.env.AU_BUSINESS_STREET?.trim() || "",
  suburb: process.env.AU_BUSINESS_SUBURB?.trim() || "Sydney",
  postcode: process.env.AU_BUSINESS_POSTCODE?.trim() || "",
  region: "NSW",
  phone: process.env.AU_BUSINESS_PHONE?.trim() || "",
  email: process.env.AU_SUPPORT_EMAIL || "support@evlvpeptides.com.au",
  sameAs: (process.env.AU_SAME_AS || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean),
};

/** Compounds the AU catalogue carries, for knowsAbout / llms.txt. RUO only. */
const AU_KNOWS_ABOUT = [
  "Research peptides",
  "Certificates of Analysis",
  "HPLC purity testing",
  "Mass spectrometry identity testing",
  "BPC-157",
  "TB-500",
  "GHK-Cu",
  "KPV",
  "MOTS-c",
  "SS-31",
  "NAD+",
  "CJC-1295",
  "Ipamorelin",
  "Epitalon",
  "Bacteriostatic water",
];

/**
 * schema.org OnlineStore for the AU site. OnlineStore is an Organization
 * subtype Google supports for merchants; unlike LocalBusiness it does not
 * claim a shopfront customers can walk into, which EVLV Australia does not
 * have. Street address and ABN are added only when the env vars are set.
 */
export function auOnlineStoreJsonLd(logoUrl: string, instagramUrl?: string) {
  const address: Record<string, string> = {
    "@type": "PostalAddress",
    addressLocality: AU_BUSINESS.suburb,
    addressRegion: AU_BUSINESS.region,
    addressCountry: "AU",
  };
  if (AU_BUSINESS.street) address.streetAddress = AU_BUSINESS.street;
  if (AU_BUSINESS.postcode) address.postalCode = AU_BUSINESS.postcode;

  const sameAs = [...(instagramUrl ? [instagramUrl] : []), ...AU_BUSINESS.sameAs];

  return {
    "@context": "https://schema.org",
    "@type": "OnlineStore",
    "@id": `${AU_SITE_URL}/#organization`,
    name: AU_BUSINESS.name,
    alternateName: ["EVLV", "EVLV Peptides Australia"],
    legalName: AU_BUSINESS.legalName,
    url: AU_SITE_URL,
    logo: logoUrl,
    image: `${AU_SITE_URL}/images/certified/evlv-hero-multi-vials.webp`,
    description:
      "Australian supplier of research-use-only peptides. Stock held in Australia, dispatched same day from Sydney, priced in AUD, with independent Certificates of Analysis published by lot. Not for human or veterinary use.",
    address,
    ...(AU_BUSINESS.abn ? { taxID: AU_BUSINESS.abn, identifier: { "@type": "PropertyValue", propertyID: "ABN", value: AU_BUSINESS.abn } } : {}),
    ...(AU_BUSINESS.phone ? { telephone: AU_BUSINESS.phone } : {}),
    email: AU_BUSINESS.email,
    areaServed: { "@type": "Country", name: "Australia" },
    currenciesAccepted: "AUD",
    knowsAbout: AU_KNOWS_ABOUT,
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer service",
      email: AU_BUSINESS.email,
      areaServed: "AU",
      availableLanguage: "English",
    },
    hasMerchantReturnPolicy: {
      "@type": "MerchantReturnPolicy",
      applicableCountry: "AU",
      returnPolicyCategory: "https://schema.org/MerchantReturnNotPermitted",
      merchantReturnLink: `${AU_SITE_URL}/returns`,
    },
    ...(sameAs.length ? { sameAs } : {}),
  };
}

// ---------------------------------------------------------------- Cut-off

/** Parses "2 PM" / "11:30 AM" / "14:00" into minutes after midnight (Sydney). */
function cutoffMinutes(label: string): number {
  const m = label.trim().match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm)?$/i);
  if (!m) return 14 * 60;
  let h = Number(m[1]) % 24;
  const min = Number(m[2] ?? 0);
  const ap = m[3]?.toLowerCase();
  if (ap === "pm" && h < 12) h += 12;
  if (ap === "am" && h === 12) h = 0;
  return h * 60 + min;
}

function formatMinutes(total: number): string {
  const t = ((total % 1440) + 1440) % 1440;
  const h = Math.floor(t / 60);
  const min = t % 60;
  const ap = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}${min ? `:${String(min).padStart(2, "0")}` : ""} ${ap}`;
}

/**
 * Local clock time of the Sydney dispatch cut-off. Offsets are minutes
 * relative to Sydney in summer (AEDT, Oct-Apr) and winter (AEST, Apr-Oct).
 */
export function localCutoff(offsets: { summer: number; winter: number }) {
  const base = cutoffMinutes(AU_DISPATCH_CUTOFF);
  return { summer: formatMinutes(base + offsets.summer), winter: formatMinutes(base + offsets.winter) };
}

// ---------------------------------------------------------------- Cities

export interface AuCity {
  slug: string;
  name: string;
  state: string;
  stateCode: string;
  /** Primary keyword and its Dec 9 2026 Ubersuggest AU volume / SD. */
  keyword: string;
  volume: number;
  /** Local time vs Sydney, in minutes (summer = AEDT period, winter = AEST period). */
  offset: { summer: number; winter: number };
  timeZoneNote: string;
  /** Approximate road distance from Sydney, km. */
  roadKm: number;
  intro: string;
  deliveryNote: string;
  faq: { question: string; answer: string }[];
}

export const AU_CITIES: AuCity[] = [
  {
    slug: "sydney",
    name: "Sydney",
    state: "New South Wales",
    stateCode: "NSW",
    keyword: "peptides sydney",
    volume: 480,
    offset: { summer: 0, winter: 0 },
    timeZoneNote: "Sydney runs on AEST, and AEDT during daylight saving. The cut-off is set in Sydney time, so there is nothing to convert.",
    roadKm: 0,
    intro:
      "EVLV Australia dispatches from Sydney, so Sydney orders have the shortest trip of anywhere in the country. Research peptides are held in local stock, priced in AUD and supplied with a Certificate of Analysis published for each lot.",
    deliveryNote:
      "Orders confirmed before the cut-off leave the same business day. Metro Sydney is our home zone, so tracked delivery is typically the next business day.",
    faq: [
      {
        question: "Can I pick up a research peptide order in Sydney?",
        answer:
          "No. EVLV Australia is an online store with no shopfront or click-and-collect. Every order is packed and sent with tracking, including Sydney orders, which keeps a clean chain of custody from our stock to your lab.",
      },
      {
        question: "What is the order cut-off for same-day dispatch in Sydney?",
        answer: `In-stock orders confirmed before ${AU_DISPATCH_CUTOFF} Sydney time on a business day (Monday to Friday, excluding NSW public holidays) are dispatched the same day.`,
      },
    ],
  },
  {
    slug: "melbourne",
    name: "Melbourne",
    state: "Victoria",
    stateCode: "VIC",
    keyword: "peptides melbourne",
    volume: 1600,
    offset: { summer: 0, winter: 0 },
    timeZoneNote: "Victoria keeps the same clock as New South Wales all year, including daylight saving, so the cut-off is the same time in Melbourne.",
    roadKm: 880,
    intro:
      "Melbourne searches for peptides more than any other Australian city. EVLV Australia ships to Melbourne from local stock in Sydney, so there is no international freight, no customs hold and no currency conversion at checkout.",
    deliveryNote:
      "Orders confirmed before the cut-off are dispatched from Sydney the same business day on a tracked service. Sydney to Melbourne is one of the busiest freight lanes in the country, and metro Melbourne is typically next business day.",
    faq: [
      {
        question: "Do you have a Melbourne store or warehouse?",
        answer:
          "No. Stock is held in Sydney and every order is sent with tracking. Melbourne is a next-business-day lane for most metro postcodes, so a Melbourne warehouse would not make delivery meaningfully faster.",
      },
      {
        question: "Is the price different for Melbourne delivery?",
        answer:
          "No. Product prices are the same everywhere in Australia and are shown in AUD. Shipping is calculated at checkout before you pay.",
      },
    ],
  },
  {
    slug: "brisbane",
    name: "Brisbane",
    state: "Queensland",
    stateCode: "QLD",
    keyword: "peptides brisbane",
    volume: 260,
    offset: { summer: -60, winter: 0 },
    timeZoneNote:
      "Queensland does not use daylight saving. From October to April, Brisbane is one hour behind Sydney, so the cut-off lands an hour earlier on your clock.",
    roadKm: 920,
    intro:
      "EVLV Australia supplies research peptides to Brisbane and South East Queensland from Australian stock held in Sydney. Prices are in AUD, every lot has a published Certificate of Analysis, and nothing has to clear customs.",
    deliveryNote:
      "Orders confirmed before the cut-off are dispatched from Sydney the same business day on a tracked service. Metro Brisbane is typically next business day.",
    faq: [
      {
        question: "Why is the cut-off earlier in Brisbane in summer?",
        answer:
          "Our cut-off is set in Sydney time. Queensland stays on AEST all year, so while New South Wales is on daylight saving (October to April) the same cut-off is one hour earlier on a Brisbane clock.",
      },
      {
        question: "Do you deliver to regional Queensland?",
        answer:
          "Yes. We deliver Australia-wide with tracking. Regional and remote postcodes can take longer than metro Brisbane; the tracking link shows each step.",
      },
    ],
  },
  {
    slug: "perth",
    name: "Perth",
    state: "Western Australia",
    stateCode: "WA",
    keyword: "peptides perth",
    volume: 590,
    offset: { summer: -180, winter: -120 },
    timeZoneNote:
      "Perth is on AWST with no daylight saving. It is three hours behind Sydney from October to April and two hours behind for the rest of the year, so the cut-off is in your late morning.",
    roadKm: 3940,
    intro:
      "Perth buyers often end up ordering from overseas because few research suppliers ship to WA quickly. EVLV Australia sends research peptides to Perth from Australian stock in Sydney, priced in AUD, with a published Certificate of Analysis for every lot.",
    deliveryNote:
      "Orders confirmed before the cut-off are dispatched from Sydney the same business day on a tracked service. Because of the time difference, the cut-off falls in the late morning in Perth. Metro Perth is typically next business day; regional WA can take longer.",
    faq: [
      {
        question: "What time do I need to order in Perth for same-day dispatch?",
        answer:
          "The cut-off is set in Sydney time. That is three hours earlier on a Perth clock from October to April, and two hours earlier for the rest of the year. The table on this page shows the exact local time.",
      },
      {
        question: "Do you sell bacteriostatic water in Perth?",
        answer:
          "Yes. Bacteriostatic water ships to Perth from the same Australian stock as the rest of the catalogue. It is supplied as a laboratory reagent only.",
      },
    ],
  },
  {
    slug: "adelaide",
    name: "Adelaide",
    state: "South Australia",
    stateCode: "SA",
    keyword: "peptides adelaide",
    volume: 140,
    offset: { summer: -30, winter: -30 },
    timeZoneNote:
      "Adelaide runs half an hour behind Sydney all year (ACST, and ACDT during daylight saving), so the cut-off is 30 minutes earlier on your clock.",
    roadKm: 1375,
    intro:
      "EVLV Australia ships research peptides to Adelaide and South Australia from local stock in Sydney. Prices are in AUD, delivery is tracked, and each lot is backed by a published Certificate of Analysis from an independent laboratory.",
    deliveryNote:
      "Orders confirmed before the cut-off are dispatched from Sydney the same business day on a tracked service. Metro Adelaide is typically next business day.",
    faq: [
      {
        question: "Why is the Adelaide cut-off on a half hour?",
        answer:
          "South Australia is 30 minutes behind New South Wales all year. Our cut-off is set in Sydney time, so on an Adelaide clock it is half an hour earlier.",
      },
      {
        question: "Can I order to a university or lab address in Adelaide?",
        answer:
          "Yes. You can ship to any Australian street address, including an institutional or laboratory address. Add the department or room in the address line so the courier can find it.",
      },
    ],
  },
  {
    slug: "gold-coast",
    name: "Gold Coast",
    state: "Queensland",
    stateCode: "QLD",
    keyword: "peptides gold coast",
    volume: 170,
    offset: { summer: -60, winter: 0 },
    timeZoneNote:
      "The Gold Coast is in Queensland, which does not use daylight saving. From October to April it is one hour behind Sydney, so the cut-off is an hour earlier on your clock.",
    roadKm: 830,
    intro:
      "EVLV Australia delivers research peptides to the Gold Coast from Australian stock in Sydney. No overseas shipping and no customs: AUD prices, tracked delivery and a published Certificate of Analysis for every lot.",
    deliveryNote:
      "Orders confirmed before the cut-off are dispatched from Sydney the same business day on a tracked service. The Gold Coast is typically next business day.",
    faq: [
      {
        question: "Do you deliver to the Gold Coast hinterland and Northern NSW?",
        answer:
          "Yes. We deliver to every Australian postcode with tracking. Outer and regional postcodes can take a little longer than the main Gold Coast strip.",
      },
      {
        question: "Is the summer cut-off different on the Gold Coast?",
        answer:
          "Yes, by one hour. Queensland stays on AEST all year, so while New South Wales is on daylight saving the Sydney cut-off is an hour earlier on a Gold Coast clock.",
      },
    ],
  },
];

export function getAuCity(slug: string): AuCity | undefined {
  return AU_CITIES.find((c) => c.slug === slug);
}
