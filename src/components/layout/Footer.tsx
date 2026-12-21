import { cacheLife } from "next/cache";
import type { ReactNode } from "react";
import { Sketch } from "@/components/sketch/Sketch";
import { Button } from "@/components/ui/Button";
import { Wordmark } from "@/components/ui/Logo";
import { Container } from "@/components/ui/Section";
import { CONSENT } from "@/content/consent";
import { FOOTER, FOOTER_NAV, LEGAL, PRIMARY_CTA, SITE } from "@/content/site";

async function Year() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

const LINK =
  "inline-flex items-center text-left font-display text-[clamp(19px,1.6vw,23px)] leading-[1.35] tracking-[-0.015em] text-white pointer-coarse:min-h-11";

function Roll({ children }: { children: string }) {
  return (
    <span className="roll">
      <span data-label={children}>{children}</span>
    </span>
  );
}

function Column({ label, children }: { label: string; children: ReactNode }) {
  return (
    <nav aria-label={label} className="flex flex-col items-start gap-1.5">
      {children}
    </nav>
  );
}

/** `cookieSettings` is for sites that set cookies which need a yes. */
export function Footer({ cookieSettings }: { cookieSettings: boolean }) {
  return (
    <footer data-tone="theme" className="themed overflow-hidden bg-page">
      <Sketch
        name="skyline"
        className="skyline block h-[clamp(190px,33vh,330px)] w-full"
      />
      <div data-tone="night" className="brand bg-viridian text-white">
        <Container className="pt-8">
          <div className="grid grid-cols-2 gap-x-10 gap-y-12 desk:grid-cols-[minmax(0,2.3fr)_1fr_1fr]">
            <div className="max-desk:col-span-2">
              <p className="max-w-[620px] text-balance font-display font-medium text-[clamp(32px,min(3.5vw,6.6vh),58px)] text-white leading-[1.04] tracking-[-0.035em]">
                {FOOTER.statement}
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4">
                <Button href="/#contact">{PRIMARY_CTA}</Button>
                <a
                  href={`mailto:${SITE.email}`}
                  className="inline-flex min-h-11 items-center text-[17px] underline decoration-white/50 underline-offset-[5px] hover:decoration-white"
                >
                  {SITE.email}
                </a>
              </div>
            </div>
            <Column label="Footer">
              {FOOTER_NAV.map(({ label, href }) => (
                <a key={href} href={`/${href}`} className={LINK}>
                  <Roll>{label}</Roll>
                </a>
              ))}
            </Column>
            <Column label="Legal">
              {LEGAL.map(({ label, href }) => (
                <a key={href} href={href} className={LINK}>
                  <Roll>{label}</Roll>
                </a>
              ))}
              {cookieSettings && (
                <button type="button" data-cookie-settings="" className={LINK}>
                  <Roll>{CONSENT.settings}</Roll>
                </button>
              )}
            </Column>
          </div>
          <p className="mt-8 flex flex-wrap justify-between gap-x-8 gap-y-1 border-white/25 border-t pt-4 text-[15px] text-white/90">
            <span>
              © <Year /> {SITE.name}
            </span>
            <span>{FOOTER.place}</span>
          </p>
        </Container>
        <Wordmark className="mx-auto mt-6 -mb-[3.6vw] w-[95vw] text-white" />
      </div>
    </footer>
  );
}
