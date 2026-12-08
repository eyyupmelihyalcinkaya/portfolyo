import { RootShell } from "@/components/RootShell";
import { rootMetadata, siteViewport } from "@/lib/seo";

export const metadata = rootMetadata("tr");
export const viewport = siteViewport;

export default function TurkishLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <RootShell locale="tr">{children}</RootShell>;
}
