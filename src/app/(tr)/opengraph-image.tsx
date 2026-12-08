import { ogImage, OG_SIZE } from "@/lib/ogImage";
import { PERSON } from "@/lib/site";

export const alt = `${PERSON.name}, bilgisayar mühendisi`;
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage({
    eyebrow: "Bilgisayar Mühendisi · Erzincan",
    title: PERSON.name,
    lines: ["Backend ve sistem optimizasyonu", ".NET · Python · Docker · RAG"],
  });
}
