import type { Metadata } from "next";
import { StructuredData } from "@/components/layout/StructuredData";
import { SCENE_DESCRIPTION } from "@/content/hero";
import { Hero } from "@/features/hero/Hero";
import { getHeroCopy } from "@/lib/hero-copy";
import { About } from "@/sections/About";
import { Build } from "@/sections/Build";
import { Calculator } from "@/sections/Calculator";
import { Contact } from "@/sections/Contact";
import { Diagnose } from "@/sections/Diagnose";
import { Faq } from "@/sections/Faq";
import { Grow } from "@/sections/Grow";
import { Leak } from "@/sections/Leak";
import { Process } from "@/sections/Process";
import { Results } from "@/sections/Results";
import { ServicesStrip } from "@/sections/ServicesStrip";
import { Why } from "@/sections/Why";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function HomePage() {
  return (
    <>
      <StructuredData />
      <Hero copy={await getHeroCopy()} description={SCENE_DESCRIPTION} />
      <ServicesStrip />
      <Leak />
      <Grow />
      <Diagnose />
      <Build />
      <Why />
      <Process />
      <Calculator />
      <Results />
      <About />
      <Faq />
      <Contact />
    </>
  );
}
