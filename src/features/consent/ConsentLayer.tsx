import { GoogleTagManager } from "@next/third-parties/google";
import { lazy, Suspense, useEffect, useState } from "react";
import { saveConsent, useConsent } from "@/lib/analytics/consent";
import { ConsentBanner } from "./ConsentBanner";
import type { Vendors } from "./vendors";

const Analytics = lazy(() => import("./Analytics"));

/** Asks once, then loads only what the visitor said yes to. */
export default function ConsentLayer({ vendors }: { vendors: Vendors }) {
  const consent = useConsent();
  const [asking, setAsking] = useState(false);

  // The "Cookie settings" button in the footer.
  useEffect(() => {
    const onClick = ({ target }: MouseEvent) => {
      if (target instanceof Element && target.closest("[data-cookie-settings]"))
        setAsking(true);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return (
    <>
      {(asking || !consent) && (
        <ConsentBanner
          current={consent}
          onChoose={(choice) => {
            saveConsent(choice);
            setAsking(false);
          }}
        />
      )}
      {consent?.analytics && (
        <Suspense>
          <Analytics vendors={vendors} tagManager={consent.marketing} />
        </Suspense>
      )}
      {consent?.marketing && vendors.gtm && (
        <GoogleTagManager gtmId={vendors.gtm} />
      )}
    </>
  );
}
