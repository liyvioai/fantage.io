import { cacheLife } from "next/cache";
import type { ReactNode } from "react";
import { Sketch } from "@/components/sketch/Sketch";
import { Button } from "@/components/ui/Button";
import { Mark, Wordmark } from "@/components/ui/Logo";
import { Container } from "@/components/ui/Section";
import { CONSENT } from "@/content/consent";
import { FOOTER, FOOTER_NAV, LEGAL, PRIMARY_CTA, SITE } from "@/content/site";
import { cn } from "@/lib/cn";

async function Year() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

const LINK =
  "inline-flex items-center text-left font-display text-[clamp(18px,1.45vw,22px)] leading-[1.35] tracking-[-0.015em] text-white pointer-coarse:min-h-11";

function Roll({ children }: { children: string }) {
  return (
    <span className="roll">
      <span data-label={children}>{children}</span>
    </span>
  );
}

type ColumnProps = {
  label: string;
  className: string;
  children: ReactNode;
};

function Column({ label, className, children }: ColumnProps) {
  return (
    <nav
      aria-label={label}
      className={cn("items-start gap-1 desk:flex desk:flex-col", className)}
    >
      {children}
    </nav>
  );
}

/**
 * The end of the film: the logo in the clouds at sunrise. The drawing covers
 * the plain logo, and puts its own at the same place. `cookieSettings` is for
 * sites that set cookies which need a yes.
 */
export function Footer({ cookieSettings }: { cookieSettings: boolean }) {
  return (
    <footer data-tone="night" className="site-footer night">
      {/* The page still shows here, so the header takes its colours. */}
      <div data-tone="theme" className="absolute inset-x-0 top-0 h-[90px]" />
      <Container className="relative z-2 pt-[clamp(0px,1.4vh,24px)]">
        <div className="grid grid-cols-2 gap-x-10 gap-y-10 desk:grid-cols-[minmax(0,1fr)_auto_auto] desk:gap-x-[clamp(48px,6vw,110px)]">
          <div className="max-desk:col-span-2">
            <div className="w-fit">
              <p className="max-w-[17em] text-balance font-display font-medium text-[clamp(32px,min(3.4vw,6.6vh),50px)] text-white leading-[1.04] tracking-[-0.035em]">
                {FOOTER.statement.map((sentence) => (
                  <span key={sentence} className="desk:block">
                    {sentence}{" "}
                  </span>
                ))}
              </p>
              <p className="mt-[clamp(10px,1.8vh,18px)] max-w-[640px] text-pretty text-[clamp(16px,1.2vw,18px)] text-white/90">
                {FOOTER.sub}
              </p>
            </div>
            <div className="mt-[clamp(16px,2.6vh,28px)] flex w-fit flex-wrap items-center gap-x-6 gap-y-3">
              <Button href="/#contact">{PRIMARY_CTA}</Button>
              <a
                href={`mailto:${SITE.email}`}
                className="inline-flex min-h-11 items-center text-[17px] text-white underline decoration-white/50 underline-offset-[5px] hover:decoration-white"
              >
                {SITE.email}
              </a>
            </div>
          </div>
          <Column
            label="Footer"
            className="grid grid-cols-2 gap-x-10 max-desk:col-span-2"
          >
            {FOOTER_NAV.map(({ label, href }) => (
              <a key={href} href={`/${href}`} className={LINK}>
                <Roll>{label}</Roll>
              </a>
            ))}
          </Column>
          <Column
            label="Legal"
            className="grid grid-cols-2 gap-x-10 max-desk:col-span-2 max-desk:-mt-9"
          >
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
      </Container>
      <div data-logo="" className="footer-logo">
        <Mark />
        <Wordmark className="text-logo-grey" />
      </div>
      <Container className="relative z-2">
        <p className="flex flex-wrap justify-between gap-x-8 gap-y-1 pb-[clamp(14px,2.6vh,26px)] text-[15px] text-white/90">
          <span>
            © <Year /> {SITE.name}
          </span>
          <span>{FOOTER.place}</span>
        </p>
      </Container>
      <Sketch name="footer" className="absolute inset-0 z-1 size-full" />
    </footer>
  );
}
