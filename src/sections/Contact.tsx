import { Sketch } from "@/components/sketch/Sketch";
import { Container } from "@/components/ui/Section";
import { CONTACT } from "@/content/contact";
import { SITE } from "@/content/site";
import { Booking } from "@/features/contact/Booking";

export function Contact() {
  return (
    <section id="contact" data-system="" className="relative">
      <Sketch
        name="system"
        data-stops="0 0"
        className="absolute inset-x-0 bottom-0 h-[70svh] w-full"
      />
      <Container className="relative grid items-center gap-x-16 gap-y-12 pt-24 pb-[calc(var(--letters)+36px)] desk:min-h-svh desk:grid-cols-[1fr_1.05fr]">
        <div>
          <h2 className="text-balance font-display font-medium text-[clamp(42px,min(5.6vw,11vh),96px)] leading-none tracking-[-0.045em]">
            {CONTACT.title}
          </h2>
          <p className="mt-7 max-w-[460px] text-pretty text-body text-muted">
            {CONTACT.sub}
          </p>
          <p className="mt-5 text-body">
            <a
              href={`mailto:${SITE.email}`}
              className="text-text underline decoration-text/40 underline-offset-[5px] hover:decoration-text"
            >
              {SITE.email}
            </a>
          </p>
        </div>
        <Booking />
      </Container>
    </section>
  );
}
