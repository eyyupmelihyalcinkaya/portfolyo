import { Navbar } from "./Navbar";
import { Hero } from "./Hero";
import { About } from "./About";
import { Projects } from "./Projects";
import { Contact } from "./Contact";
import { Footer } from "./Footer";
import { PlumbLine } from "./PlumbLine";
import { JsonLd } from "./JsonLd";
import { homeSchema } from "@/lib/structuredData";
import type { SiteLocale } from "@/lib/site";

export function HomePage({ locale }: { locale: SiteLocale }) {
  return (
    <>
      <JsonLd data={homeSchema(locale)} />
      <PlumbLine />
      <Navbar />
      <main className="page">
        <Hero />
        <About />
        <Projects />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
