import { ogImage, OG_SIZE } from "@/lib/ogImage";
import { PERSON } from "@/lib/site";

export const alt = `${PERSON.name}, computer engineer`;
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage({
    eyebrow: "Computer Engineer · Türkiye",
    title: PERSON.name,
    lines: ["Backend and system optimisation", ".NET · Python · Docker · RAG"],
  });
}
