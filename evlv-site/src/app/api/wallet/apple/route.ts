import { buildApplePass } from "@/lib/wallet/apple";
import { parsePassRequest } from "@/lib/wallet/pass-content";

export const runtime = "nodejs";

/** GET /api/wallet/apple?code=CODE&kind=referral|partner -> signed .pkpass */
export async function GET(request: Request) {
  const parsed = parsePassRequest(new URL(request.url));
  if (!parsed) return new Response("Invalid code", { status: 400 });
  let pass: Buffer | null;
  try {
    pass = buildApplePass(parsed.code, parsed.kind);
  } catch (error) {
    console.error("Apple Wallet pass failed", error);
    return new Response("Apple Wallet pass could not be created", { status: 500 });
  }
  if (!pass) return new Response("Apple Wallet is not set up yet", { status: 503 });
  return new Response(new Uint8Array(pass), {
    headers: {
      "Content-Type": "application/vnd.apple.pkpass",
      "Content-Disposition": `attachment; filename="evlv-${parsed.code.toLowerCase()}.pkpass"`,
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
