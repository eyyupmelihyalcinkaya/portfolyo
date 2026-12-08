import type { ComponentType } from "react";
import { Navbar } from "../Navbar";
import { Footer } from "../Footer";
import { PlumbLine } from "../PlumbLine";
import { JsonLd } from "../JsonLd";
import { ChatbotCase } from "./ChatbotCase";
import { VaultpaneCase } from "./vaultpane/VaultpaneCase";
import { TransportCase } from "./transport/TransportCase";
import { NoticesCase } from "./notices/NoticesCase";
import { TrafficCase } from "./traffic/TrafficCase";
import { SchedulerCase } from "./scheduler/SchedulerCase";
import { caseStudySchema } from "@/lib/structuredData";
import type { SiteLocale } from "@/lib/site";

// page body per slug; metadata for each lives in CASE_STUDIES (lib/site.ts)
const BODIES: Record<string, ComponentType> = {
  "akdeniz-cse-chatbot": ChatbotCase,
  vaultpane: VaultpaneCase,
  "public-transportation": TransportCase,
  "vefat-takip": NoticesCase,
  "traffic-cvd": TrafficCase,
  "task-scheduler": SchedulerCase,
};

export function CaseStudyPage({ locale, slug }: { locale: SiteLocale; slug: string }) {
  const Body = BODIES[slug];
  return (
    <>
      <JsonLd data={caseStudySchema(locale, slug)} />
      <PlumbLine />
      <Navbar />
      <main className="page">
        <Body />
      </main>
      <Footer />
    </>
  );
}
