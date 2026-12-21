import type { Metadata } from "next";
import { StructuredData } from "@/components/layout/StructuredData";
import { SCENE_DESCRIPTION } from "@/content/journey";
import { Journey } from "@/features/journey/Journey";
import { getHeroCopy } from "@/lib/hero-copy";
import { About } from "@/sections/About";
import { Build } from "@/sections/Build";
import { Calculator } from "@/sections/Calculator";
import { Contact } from "@/sections/Contact";
import { Faq } from "@/sections/Faq";
import { Process } from "@/sections/Process";
import { Results } from "@/sections/Results";

export const metadata: Metadata = { alternates: { canonical: "/" } };

/** One night at a business, the bright day after it, and dusk again. */
export default async function HomePage() {
  return (
    <>
      <StructuredData />
      <Journey copy={await getHeroCopy()} description={SCENE_DESCRIPTION} />
      <div data-tone="day" className="day bg-mist pb-9">
        <Build />
        <Calculator />
        <Process />
        <Results />
        <About />
        <Faq />
      </div>
      <Contact />
    </>
  );
}
