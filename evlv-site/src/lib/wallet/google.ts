import { createSign } from "node:crypto";
import { passContent, pemFromEnv, type PassKind } from "./pass-content";

/**
 * Google Wallet "Save to Google Wallet" link for the referral pass. The
 * class and object travel inside a signed JWT, so no Google API call is
 * needed at request time. Needs (see WALLET-PASSES.md):
 *   GOOGLE_WALLET_ISSUER_ID              numeric issuer ID from the Pay & Wallet console
 *   GOOGLE_WALLET_SERVICE_ACCOUNT_EMAIL  service account with Wallet Object Issuer access
 *   GOOGLE_WALLET_PRIVATE_KEY            that service account's private key, PEM (or base64)
 */
function googleConfig() {
  const issuerId = process.env.GOOGLE_WALLET_ISSUER_ID?.trim();
  const email = process.env.GOOGLE_WALLET_SERVICE_ACCOUNT_EMAIL?.trim();
  const key = pemFromEnv("GOOGLE_WALLET_PRIVATE_KEY");
  if (!issuerId || !email || !key) return null;
  return { issuerId, email, key };
}

export function googleWalletConfigured() {
  return googleConfig() !== null;
}

const b64url = (input: Buffer | string) =>
  Buffer.from(input).toString("base64").replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");

const text = (value: string) => ({ defaultValue: { language: "en-US", value } });

export function buildGoogleSaveUrl(code: string, kind: PassKind): string | null {
  const config = googleConfig();
  if (!config) return null;
  const c = passContent(code, kind);
  const classId = `${config.issuerId}.evlv_${kind}_pass`;
  const objectId = `${config.issuerId}.${c.serial.replace(/[^A-Za-z0-9._-]/g, "_")}`;

  const claims = {
    iss: config.email,
    aud: "google",
    typ: "savetowallet",
    iat: Math.floor(Date.now() / 1000),
    origins: [c.siteUrl],
    payload: {
      genericClasses: [{ id: classId }],
      genericObjects: [
        {
          id: objectId,
          classId,
          state: "ACTIVE",
          hexBackgroundColor: "#07090F",
          logo: { sourceUri: { uri: `${c.siteUrl}/wallet/google-logo.png` }, contentDescription: text("EVLV") },
          cardTitle: text("EVLV"),
          subheader: text(c.codeLabel),
          header: text(code),
          barcode: { type: "QR_CODE", value: c.link, alternateText: code },
          textModulesData: [
            { id: "perk", header: c.perkLabel, body: c.perkValue },
            { id: "terms", header: "How it works", body: c.terms },
            { id: "ruo", header: "Notice", body: c.ruo },
          ],
          linksModuleData: { uris: [{ id: "link", uri: c.link, description: "Your link" }] },
        },
      ],
    },
  };

  const header = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const body = b64url(JSON.stringify(claims));
  const signer = createSign("RSA-SHA256");
  signer.update(`${header}.${body}`);
  const signature = b64url(signer.sign(config.key));
  return `https://pay.google.com/gp/v/save/${header}.${body}.${signature}`;
}
