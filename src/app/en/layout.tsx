import { RootShell } from "@/components/RootShell";
import { rootMetadata, siteViewport } from "@/lib/seo";

export const metadata = rootMetadata("en");
export const viewport = siteViewport;

export default function EnglishLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <RootShell locale="en">{children}</RootShell>;
}
