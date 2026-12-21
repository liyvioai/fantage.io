import { Button } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Container } from "@/components/ui/Section";
import { CONTACT } from "@/content/contact";
import { PRIMARY_CTA, SITE } from "@/content/site";
import { Booking } from "@/features/contact/Booking";

export function Contact() {
  return (
    <section id="contact" className="border-line-soft border-t">
      <Container className="flex flex-col items-center gap-8 pt-28 pb-24 text-center md:pt-[150px] md:pb-[130px]">
        <Eyebrow>{CONTACT.eyebrow}</Eyebrow>
        <h2 className="reveal font-display font-semibold text-statement">
          {CONTACT.title}
          <br />
          <span className="text-emerald">{CONTACT.accent}</span>
        </h2>
        <p className="max-w-[600px] text-muted text-xl leading-[1.6]">
          {CONTACT.sub}
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Button href="#booking" size="lg" className="text-[17px]!">
            {PRIMARY_CTA}
          </Button>
          <Button href={`mailto:${SITE.email}`} variant="glass" size="lg">
            {SITE.email}
          </Button>
        </div>
        <Booking />
      </Container>
    </section>
  );
}
