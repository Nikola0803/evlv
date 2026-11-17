import { PKPass } from "passkit-generator";
import { PASS_IMAGES } from "./pass-images";
import { passContent, pemFromEnv, type PassKind } from "./pass-content";

/**
 * Apple Wallet (.pkpass) referral pass, signed with the EVLV Pass Type ID
 * certificate. Needs these env vars (see WALLET-PASSES.md):
 *   APPLE_WALLET_PASS_TYPE_ID   e.g. pass.com.evlvpeptides.referral
 *   APPLE_WALLET_TEAM_ID        10-character Apple Developer Team ID
 *   APPLE_WALLET_SIGNER_CERT    pass certificate, PEM (or base64 of the PEM)
 *   APPLE_WALLET_SIGNER_KEY     its private key, PEM (or base64 of the PEM)
 *   APPLE_WALLET_SIGNER_KEY_PASSPHRASE  optional
 *   APPLE_WALLET_WWDR_CERT      Apple WWDR G4 intermediate, PEM (or base64)
 */
function appleConfig() {
  const passTypeIdentifier = process.env.APPLE_WALLET_PASS_TYPE_ID?.trim();
  const teamIdentifier = process.env.APPLE_WALLET_TEAM_ID?.trim();
  const signerCert = pemFromEnv("APPLE_WALLET_SIGNER_CERT");
  const signerKey = pemFromEnv("APPLE_WALLET_SIGNER_KEY");
  const wwdr = pemFromEnv("APPLE_WALLET_WWDR_CERT");
  if (!passTypeIdentifier || !teamIdentifier || !signerCert || !signerKey || !wwdr) return null;
  return {
    passTypeIdentifier,
    teamIdentifier,
    certificates: {
      signerCert,
      signerKey,
      wwdr,
      signerKeyPassphrase: process.env.APPLE_WALLET_SIGNER_KEY_PASSPHRASE || undefined,
    },
  };
}

export function appleWalletConfigured() {
  return appleConfig() !== null;
}

export function buildPassJson(code: string, kind: PassKind, ids: { passTypeIdentifier: string; teamIdentifier: string }) {
  const c = passContent(code, kind);
  return {
    formatVersion: 1,
    passTypeIdentifier: ids.passTypeIdentifier,
    teamIdentifier: ids.teamIdentifier,
    serialNumber: c.serial,
    organizationName: "EVLV",
    description: c.description,
    backgroundColor: "rgb(7, 9, 15)",
    foregroundColor: "rgb(255, 255, 255)",
    labelColor: "rgb(198, 255, 61)",
    sharingProhibited: false,
    storeCard: {
      primaryFields: [{ key: "code", label: c.codeLabel, value: code }],
      secondaryFields: [{ key: "perk", label: c.perkLabel, value: c.perkValue }],
      backFields: [
        { key: "link", label: "Your link", value: c.link, attributedValue: `<a href="${c.link}">${c.link}</a>` },
        { key: "terms", label: "How it works", value: c.terms },
        { key: "ruo", label: "Notice", value: c.ruo },
      ],
    },
    barcodes: [{ format: "PKBarcodeFormatQR", message: c.link, messageEncoding: "iso-8859-1", altText: code }],
  };
}

export function buildApplePass(code: string, kind: PassKind): Buffer | null {
  const config = appleConfig();
  if (!config) return null;
  const files: Record<string, Buffer> = {
    "pass.json": Buffer.from(JSON.stringify(buildPassJson(code, kind, config))),
  };
  for (const [name, b64] of Object.entries(PASS_IMAGES)) files[name] = Buffer.from(b64, "base64");
  const pass = new PKPass(files, config.certificates);
  return pass.getAsBuffer();
}
