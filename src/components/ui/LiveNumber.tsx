"use client";

import type { Format } from "@number-flow/react";
import { lazy, Suspense } from "react";
import { useIdle } from "@/lib/when-idle";

const NumberFlow = lazy(() => import("@number-flow/react"));

type LiveNumberProps = { value: number; prefix?: string; format?: Format };

/** A number whose digits roll when it changes. Plain text until that code is loaded. */
export function LiveNumber({
  value,
  prefix = "",
  format = {},
}: LiveNumberProps) {
  const idle = useIdle();

  const text = prefix + new Intl.NumberFormat("en-US", format).format(value);
  if (!idle) return text;
  return (
    <Suspense fallback={text}>
      <NumberFlow
        value={value}
        prefix={prefix}
        format={format}
        locales="en-US"
      />
    </Suspense>
  );
}
