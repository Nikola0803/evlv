import { buildGoogleSaveUrl } from "@/lib/wallet/google";
import { parsePassRequest } from "@/lib/wallet/pass-content";

export const runtime = "nodejs";

/** GET /api/wallet/google?code=CODE&kind=referral|partner -> redirect to Save to Google Wallet */
export async function GET(request: Request) {
  const parsed = parsePassRequest(new URL(request.url));
  if (!parsed) return new Response("Invalid code", { status: 400 });
  let url: string | null;
  try {
    url = buildGoogleSaveUrl(parsed.code, parsed.kind);
  } catch (error) {
    console.error("Google Wallet pass failed", error);
    return new Response("Google Wallet pass could not be created", { status: 500 });
  }
  if (!url) return new Response("Google Wallet is not set up yet", { status: 503 });
  return Response.redirect(url, 302);
}
