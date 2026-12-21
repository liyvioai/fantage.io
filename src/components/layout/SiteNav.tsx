import { Button } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";
import { PRIMARY_CTA } from "@/content/site";
import { MobileMenu } from "./MobileMenu";
import { NavLinks } from "./NavLinks";
import { NavShrink } from "./NavShrink";
import { ThemeToggle } from "./ThemeToggle";

/** Open and clear at the top of a page. A compact pill once it scrolls. */
export function SiteNav() {
  return (
    <div className="night sticky top-0 z-60 h-0">
      <NavShrink />
      <header className="site-nav pointer-events-none absolute inset-x-0 top-3 flex justify-center px-3">
        <div className="site-nav-bar pointer-events-auto flex items-center justify-between gap-2 rounded-pill p-[7px] pl-4 desk:gap-6">
          <a href="/#top" className="rounded-pill">
            <Logo className="h-6 desk:h-7" />
          </a>
          <NavLinks />
          <div className="flex items-center gap-1.5">
            <ThemeToggle />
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
