import { Button } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";
import { PRIMARY_CTA } from "@/content/site";
import { MobileMenu } from "./MobileMenu";
import { NavLinks } from "./NavLinks";
import { ScrollProgress } from "./ScrollProgress";

export function SiteNav() {
  return (
    <div className="sticky top-0 z-60 h-0">
      <ScrollProgress />
      <header className="pointer-events-none absolute inset-x-0 top-4 flex justify-center px-4">
        <div className="glass pointer-events-auto flex w-full max-w-page items-center justify-between gap-2 rounded-pill py-[7px] pr-[7px] pl-3.5 desk:gap-4 desk:pl-[22px]">
          <a href="/#top" className="rounded-pill">
            <Logo className="h-6 desk:h-7" />
          </a>
          <NavLinks />
          <div className="flex items-center gap-1.5">
            <Button
              href="/#contact"
              size="sm"
              className="max-desk:px-3.5 max-[374px]:hidden"
            >
              {PRIMARY_CTA}
            </Button>
            <MobileMenu />
          </div>
        </div>
      </header>
    </div>
  );
}
