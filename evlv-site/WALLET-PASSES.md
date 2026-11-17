# Referral passes in Apple Wallet and Google Wallet

Customers and partners can add their EVLV referral or partner code to their phone wallet, like a store card. The pass shows their code and a QR code of their `?ref=` link, so anyone can scan it at the counter, the gym or a meetup.

## How it works

- The **Add to Apple Wallet** and **Save to Google Wallet** buttons sit next to the digital flyer (Account → Referrals, Account → Affiliate, Partner Command).
- `GET /api/wallet/apple?code=CODE&kind=referral|partner` returns a signed `.pkpass` file.
- `GET /api/wallet/google?code=CODE&kind=referral|partner` redirects to Google's "Save to Wallet" page, using a signed JWT. No Google API call is made at request time.
- `GET /api/wallet/status` reports which wallets have keys. Each button **stays hidden until its keys are set**, so this code is safe to merge before the setup is done.
- A pass holds only public data: the code and the public link, the same as the flyer. It contains no account data.

## Apple Wallet setup (about 20 minutes once you have a developer account)

1. **Apple Developer Program.** Enroll at developer.apple.com/programs ($99/year). An organization enrollment needs a D-U-N-S number and can take a few days. If an account already exists, use that one.
2. **Pass Type ID.** Go to Certificates, Identifiers & Profiles → Identifiers → **+** → **Pass Type IDs**.
   - Description: `EVLV Referral`
   - Identifier: `pass.com.evlvpeptides.referral`
3. **Certificate.** Open the new Pass Type ID → **Create Certificate**. Upload a CSR:
   - On a Mac: open Keychain Access → Certificate Assistant → Request a Certificate From a Certificate Authority → Saved to disk.
   - On any machine with openssl: `openssl req -new -newkey rsa:2048 -nodes -keyout evlv-pass.key -out evlv-pass.csr -subj "/CN=EVLV Referral Pass"`
   - Download the `pass.cer` that Apple gives you.
4. **Convert to PEM.**
   - `openssl x509 -inform DER -in pass.cer -out evlv-pass-cert.pem`
   - If you used Keychain, export the key as .p12, then run `openssl pkcs12 -in key.p12 -nocerts -nodes -out evlv-pass.key` (OpenSSL 3 may need `-legacy`).
5. **Apple WWDR G4 certificate.** Download `AppleWWDRCAG4.cer` from apple.com/certificateauthority, then run `openssl x509 -inform DER -in AppleWWDRCAG4.cer -out wwdr-g4.pem`.
6. **Team ID.** Find it at developer.apple.com → Account → Membership details.
7. **Vercel env vars.** Set these on each storefront project, for Production and Preview. The PEM values can be pasted as they are or as base64 (`base64 -w0 file.pem`).

| Variable | Value |
|---|---|
| `APPLE_WALLET_PASS_TYPE_ID` | `pass.com.evlvpeptides.referral` |
| `APPLE_WALLET_TEAM_ID` | your 10-character Team ID |
| `APPLE_WALLET_SIGNER_CERT` | contents of `evlv-pass-cert.pem` |
| `APPLE_WALLET_SIGNER_KEY` | contents of `evlv-pass.key` |
| `APPLE_WALLET_SIGNER_KEY_PASSPHRASE` | only if the key has a passphrase |
| `APPLE_WALLET_WWDR_CERT` | contents of `wwdr-g4.pem` |

8. **Redeploy**, then open Account → Referrals in Safari on an iPhone and tap **Add to Apple Wallet**.

Apple does not review passes. The certificate expires after one year: renew it and replace the two cert/key env vars.

## Google Wallet setup (about 30 minutes, plus Google's review)

1. **Issuer account.** Go to pay.google.com/business/console → **Google Wallet API** → create an issuer account for EVLV. Copy the **Issuer ID**, a long number.
2. **Google Cloud.** In console.cloud.google.com, create a project (or use an existing one), then enable the **Google Wallet API**.
3. **Service account.** Go to IAM → Service accounts → Create (name it `evlv-wallet`). Under Keys → Add key → JSON, then download the file.
4. **Grant access.** In the Pay & Wallet console → Users, invite the service account's email with the **Developer** role.
5. **Vercel env vars:**

| Variable | Value |
|---|---|
| `GOOGLE_WALLET_ISSUER_ID` | the Issuer ID |
| `GOOGLE_WALLET_SERVICE_ACCOUNT_EMAIL` | `client_email` from the JSON |
| `GOOGLE_WALLET_PRIVATE_KEY` | `private_key` from the JSON (keep the `\n`s, or base64 it) |

6. **Demo mode.** New issuers start in demo mode, where only test accounts listed in the console can save passes. Click **Request publishing access** to open it to everyone. Google reviews the business, and a peptide/research-chemical store could get questions or a refusal under their policy. Apple Wallet has no such review.

## Files

- `src/lib/wallet/pass-content.ts`: shared text, link and code validation
- `src/lib/wallet/apple.ts`: `.pkpass` builder (passkit-generator)
- `src/lib/wallet/google.ts`: Save-to-Google-Wallet JWT (node:crypto, no extra package)
- `src/lib/wallet/pass-images.ts`: logo/icon PNGs for the Apple pass
- `public/wallet/google-logo.png`: logo for the Google pass
- `src/app/api/wallet/*`: the three routes
