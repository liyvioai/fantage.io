import { AccordionItem } from "@/components/ui/Accordion";
import { Heading } from "@/components/ui/Heading";
import { FAQ } from "@/content/faq";

export function Faq() {
  return (
    <section
      id="faq"
      className="mx-auto flex max-w-[920px] flex-col px-gutter py-section"
    >
      <Heading eyebrow="FAQ" title="Questions" className="reveal mb-8" />
      {FAQ.map((item) => (
        <AccordionItem key={item.question} {...item} />
      ))}
    </section>
  );
}
