import type { ReactNode } from "react";
import { Footer } from "@/components/layout/Footer";
import { SiteNav } from "@/components/layout/SiteNav";
import { ConsentLoader } from "@/features/consent/ConsentLoader";
import { findVendors } from "@/features/consent/vendors";

export default function SiteLayout({ children }: { children: ReactNode }) {
  const vendors = findVendors();
  return (
    <>
      <a
        href="#main"
        className="-translate-y-24 fixed top-3 left-3 z-70 rounded-pill bg-text px-5 py-3 font-semibold text-chip-ink focus:translate-y-0"
      >
        Skip to content
      </a>
      <SiteNav />
      <main id="main" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <Footer cookieSettings={vendors !== null} />
      {vendors && <ConsentLoader vendors={vendors} />}
    </>
  );
}
