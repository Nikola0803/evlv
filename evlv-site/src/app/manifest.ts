import type { MetadataRoute } from "next";

/**
 * Web app manifest: lets shoppers and partners install EVLV as an app
 * (Chrome/Edge desktop install icon, Android "Install app", iPhone
 * "Add to Home Screen"). Opens straight into the store in its own window.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "EVLV Peptides",
    short_name: "EVLV",
    description: "EVLV research peptides. For laboratory research use only.",
    start_url: "/?source=app",
    scope: "/",
    display: "standalone",
    background_color: "#0E1113",
    theme_color: "#0E1113",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Shop", url: "/shop?source=app" },
      { name: "My flyer and code", url: "/account?tab=referrals&source=app#flyer" },
    ],
  };
}
