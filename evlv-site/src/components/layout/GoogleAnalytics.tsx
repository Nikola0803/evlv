import Script from "next/script";
import { getBrand } from "@/lib/brand";

/**
 * GA4. Needs NEXT_PUBLIC_GA_MEASUREMENT_ID set (a real "G-XXXXXXXXXX" from
 * Google Analytics > Admin > Data Streams) - renders nothing until it is,
 * rather than shipping a broken/empty gtag call. The hardcoded fallback is
 * EVLV's own property: it must never apply to another brand (see
 * src/lib/brand.ts), or that brand's traffic gets attributed into EVLV's GA4.
 */
const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || (getBrand().id === "EVLV" ? "G-N0CMJFWH14" : "");

export function GoogleAnalytics() {
  if (!GA_MEASUREMENT_ID) return null;

  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`} strategy="lazyOnload" />
      <Script id="ga4-init" strategy="lazyOnload">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${GA_MEASUREMENT_ID}');
        `}
      </Script>
    </>
  );
}
