export type MarketId = "US" | "AU" | "CA" | "GB" | "EU";

export interface MarketConfig {
  id: MarketId;
  hostname: string;
  siteUrl: string;
  locale: "en-US" | "en-AU" | "en-CA" | "en-GB";
  hreflangLocale: string;
  currency: "USD" | "AUD" | "CAD" | "GBP" | "EUR";
  country: "US" | "AU" | "CA" | "GB";
  countryName: string;
  paymentProvider: "manual" | "allscale";
  fulfillmentLabel: string;
  legalEntity: string;
  supportEmail: string;
}

const MARKETS: Record<MarketId, MarketConfig> = {
  US: {
    id: "US",
    hostname: process.env.US_HOSTNAME || "www.evlvpeptides.com",
    siteUrl: process.env.US_SITE_URL || "https://www.evlvpeptides.com",
    locale: "en-US",
    hreflangLocale: "en-US",
    currency: "USD",
    country: "US",
    countryName: "United States",
    paymentProvider: "manual",
    fulfillmentLabel: "U.S. fulfillment",
    legalEntity: process.env.US_LEGAL_ENTITY || "EVLV Research",
    supportEmail: process.env.US_SUPPORT_EMAIL || "office@evlvpeptides.com",
  },
  AU: {
    id: "AU",
    hostname: "www.evlvpeptides.com.au",
    siteUrl: "https://www.evlvpeptides.com.au",
    locale: "en-AU",
    hreflangLocale: "en-AU",
    currency: "AUD",
    country: "AU",
    countryName: "Australia",
    paymentProvider: "allscale",
    fulfillmentLabel: "Australian fulfillment",
    legalEntity: process.env.AU_LEGAL_ENTITY || "EVLV Australia",
    supportEmail: process.env.AU_SUPPORT_EMAIL || "support@evlvpeptides.com.au",
  },
  CA: {
    id: "CA",
    hostname: process.env.CA_HOSTNAME || "www.evlvpeptides.ca",
    siteUrl: process.env.CA_SITE_URL || "https://www.evlvpeptides.ca",
    locale: "en-CA",
    hreflangLocale: "en-CA",
    currency: "CAD",
    country: "CA",
    countryName: "Canada",
    paymentProvider: "manual",
    fulfillmentLabel: "Canadian fulfillment",
    legalEntity: process.env.CA_LEGAL_ENTITY || "EVLV Canada",
    supportEmail: process.env.CA_SUPPORT_EMAIL || "support@evlvpeptides.ca",
  },
  GB: {
    id: "GB",
    hostname: process.env.GB_HOSTNAME || "www.evlvpeptides.co.uk",
    siteUrl: process.env.GB_SITE_URL || "https://www.evlvpeptides.co.uk",
    locale: "en-GB",
    hreflangLocale: "en-GB",
    currency: "GBP",
    country: "GB",
    countryName: "United Kingdom",
    paymentProvider: "allscale",
    fulfillmentLabel: "UK fulfillment",
    legalEntity: process.env.GB_LEGAL_ENTITY || "EVLV UK",
    supportEmail: process.env.GB_SUPPORT_EMAIL || "support@evlvpeptides.co.uk",
  },
  EU: {
    id: "EU",
    hostname: process.env.EU_HOSTNAME || "www.evlvpeptides.eu",
    siteUrl: process.env.EU_SITE_URL || "https://www.evlvpeptides.eu",
    locale: "en-GB",
    hreflangLocale: "en",
    currency: "EUR",
    country: "GB",
    countryName: "Europe",
    paymentProvider: "manual",
    fulfillmentLabel: "European fulfillment",
    legalEntity: process.env.EU_LEGAL_ENTITY || "EVLV Europe",
    supportEmail: process.env.EU_SUPPORT_EMAIL || "support@evlvpeptides.eu",
  },
};

const VALID_MARKET_IDS: ReadonlySet<string> = new Set(["US", "AU", "CA", "GB", "EU"]);

export function getMarketId(): MarketId {
  const env = process.env.NEXT_PUBLIC_SITE_MARKET?.toUpperCase();
  return (env && VALID_MARKET_IDS.has(env) ? env : "US") as MarketId;
}

export function getMarket(): MarketConfig {
  return MARKETS[getMarketId()];
}

export function getAllMarkets(): MarketConfig[] {
  return Object.values(MARKETS);
}

export function isAustralianMarket() {
  return getMarketId() === "AU";
}
