import { cacheLife } from "next/cache";
import { Wordmark } from "@/components/ui/Logo";
import { Container } from "@/components/ui/Section";
import { CONSENT } from "@/content/consent";
import { FOOTER_NAV, LEGAL, SITE } from "@/content/site";

async function Year() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

const LINK =
  "jelly inline-flex items-center rounded-pill px-[15px] py-[9px] text-[14.5px] text-nav hover:bg-white/8 hover:text-text pointer-coarse:min-h-11";

/** `cookieSettings` is for sites that set cookies which need a yes. */
export function Footer({ cookieSettings }: { cookieSettings: boolean }) {
  return (
    <footer className="overflow-hidden border-line-soft border-t">
      <Container className="flex flex-wrap items-center justify-between gap-x-8 gap-y-5 pt-11 text-[15px] text-muted">
        <span>{SITE.tagline}</span>
        <nav aria-label="Footer" className="flex flex-wrap gap-1">
          {FOOTER_NAV.map(({ label, href }) => (
            <a key={href} href={`/${href}`} className={LINK}>
              {label}
            </a>
          ))}
          {LEGAL.map(({ label, href }) => (
            <a key={href} href={href} className={LINK}>
              {label}
            </a>
          ))}
          {cookieSettings && (
            <button type="button" data-cookie-settings="" className={LINK}>
              {CONSENT.settings}
            </button>
          )}
        </nav>
        <span className="flex items-center gap-6">
          <a
            href={`mailto:${SITE.email}`}
            className="inline-flex items-center underline hover:text-text pointer-coarse:min-h-11"
          >
            {SITE.email}
          </a>
          <span>
            © <Year /> {SITE.name}
          </span>
        </span>
      </Container>
      <Wordmark className="footer-rise mx-auto mt-14 w-[min(92vw,1328px)] pb-10 text-watermark" />
    </footer>
  );
}
