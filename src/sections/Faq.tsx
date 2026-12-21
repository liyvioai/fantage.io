import { AccordionItem } from "@/components/ui/Accordion";
import { Section } from "@/components/ui/Section";
import { FAQ, FAQ_INTRO } from "@/content/faq";
import { SITE } from "@/content/site";

export function Faq() {
  return (
    <Section id="faq" className="desk:min-h-0">
      <div className="grid gap-x-14 gap-y-10 desk:grid-cols-[1fr_1.6fr]">
        <div>
          <h2 className="font-display font-medium text-h2">
            {FAQ_INTRO.title}
          </h2>
          <p className="mt-6 max-w-[320px] text-body text-muted">
            {FAQ_INTRO.body}{" "}
            <a
              href={`mailto:${SITE.email}`}
              className="text-viridian underline decoration-viridian/35 underline-offset-[5px] hover:decoration-viridian"
            >
              {SITE.email}
            </a>
          </p>
        </div>
        <div className="border-line border-t">
          {FAQ.map((item, index) => (
            <AccordionItem key={item.question} {...item} open={index === 0} />
          ))}
        </div>
      </div>
    </Section>
  );
}
