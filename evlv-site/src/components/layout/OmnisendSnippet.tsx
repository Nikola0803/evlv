/**
 * Omnisend tracking + on-site popup/launcher snippet. Fires a $pageViewed
 * track call and loads Omnisend's launcher-v2.js (in-shop popups/forms),
 * front-end only -- this has nothing to do with the CRM's own
 * transactional/newsletter email, it's Omnisend's own client-side tracking +
 * on-site widgets.
 *
 * Rendered as a plain inline <script> (not next/script) so the snippet is
 * present in the server-rendered HTML. Omnisend's "Connected store" check
 * scans the page source for this snippet; a next/script lazyOnload tag is
 * injected client-side after load and is therefore invisible to that check,
 * which reports the JS snippet as "Not found". The external launcher-v2.js is
 * still loaded asynchronously (async = true), so this stays non-blocking.
 */
import { getBrand } from "@/lib/brand";

// The hardcoded fallback is EVLV's own Omnisend brand; it must never apply to
// another brand (see src/lib/brand.ts), or that brand's visitors get tracked
// into EVLV's Omnisend account.
const OMNISEND_BRAND_ID = process.env.NEXT_PUBLIC_OMNISEND_BRAND_ID || (getBrand().id === "EVLV" ? "6aa903409b0f973742e3f8cb" : "");

export function OmnisendSnippet() {
  if (!OMNISEND_BRAND_ID) return null;
  return (
    <script
      dangerouslySetInnerHTML={{
        __html: `
        window.omnisend = window.omnisend || [];
        omnisend.push(["brandID", "${OMNISEND_BRAND_ID}"]);
        omnisend.push(["track", "$pageViewed"]);
        !function(){var e=document.createElement("script");
        e.type="text/javascript",e.async=!0,
        e.src="https://omnisnippet1.com/inshop/launcher-v2.js";
        var t=document.getElementsByTagName("script")[0];
        t.parentNode.insertBefore(e,t)}();
      `,
      }}
    />
  );
}
