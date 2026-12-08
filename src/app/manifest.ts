import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE.name,
    short_name: "M/Y",
    description: SITE.description,
    start_url: "/",
    display: "browser",
    background_color: "#1a1b1d",
    theme_color: "#1a1b1d",
    lang: "tr",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
