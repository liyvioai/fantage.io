import type { Metadata } from "next";
import { StructuredData } from "@/components/layout/StructuredData";
import { SCENE_DESCRIPTION } from "@/content/journey";
import { Journey } from "@/features/journey/Journey";
import { getHeroCopy } from "@/lib/analytics/hero-copy";
import { About } from "@/sections/About";
import { Calculator } from "@/sections/Calculator";
import { Contact } from "@/sections/Contact";
import { Factory } from "@/sections/Factory";
import { Faq } from "@/sections/Faq";
import { Launch } from "@/sections/Launch";
import { Process } from "@/sections/Process";
import { Results } from "@/sections/Results";
import { System } from "@/sections/System";

export const metadata: Metadata = { alternates: { canonical: "/" } };

/** One night at a business, then the system behind it, dot by dot. */
export default async function HomePage() {
  return (
    <>
      <StructuredData />
      <Journey copy={await getHeroCopy()} description={SCENE_DESCRIPTION} />
      <div data-tone="theme" className="themed bg-page">
        <System />
        <Launch />
        <Factory />
        <Calculator />
        <Results />
        <Process />
        <About />
        <Faq />
        <Contact />
      </div>
    </>
  );
}
