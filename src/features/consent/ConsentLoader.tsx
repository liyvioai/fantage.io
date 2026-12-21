"use client";

import { lazy, Suspense } from "react";
import { useIdle } from "@/lib/when-idle";
import type { Vendors } from "./vendors";

const ConsentLayer = lazy(() => import("./ConsentLayer"));

/** Brings in the banner and the analytics once the page is idle. */
export function ConsentLoader({ vendors }: { vendors: Vendors }) {
  const idle = useIdle();

  return (
    idle && (
      <Suspense>
        <ConsentLayer vendors={vendors} />
      </Suspense>
    )
  );
}
