import { appleWalletConfigured } from "@/lib/wallet/apple";
import { googleWalletConfigured } from "@/lib/wallet/google";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Which wallet buttons the flyer should show. Both stay hidden until their keys are set. */
export async function GET() {
  return Response.json({ apple: appleWalletConfigured(), google: googleWalletConfigured() });
}
