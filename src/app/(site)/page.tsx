import { Hero } from "@/features/hero/Hero";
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

export default function HomePage() {
  return (
    <>
      <Hero />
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
