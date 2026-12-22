"use client";

import type { Format } from "@number-flow/react";
import { lazy, Suspense } from "react";
import { useIdle } from "@/lib/when-idle";
import { CountingNumber } from "./CountingNumber";

const NumberFlow = lazy(() => import("@number-flow/react"));

type LiveNumberProps = { value: number; prefix?: string; format?: Format };

/**
 * A number that moves when it changes. With a mouse its digits roll. On touch
 * screens it counts, because rolling digits keep a phone too busy to scroll.
 */
export function LiveNumber({
  value,
  prefix = "",
  format = {},
}: LiveNumberProps) {
  const idle = useIdle();

  const write = (number: number) =>
    prefix + new Intl.NumberFormat("en-US", format).format(number);
  const text = write(value);
  if (!idle) return text;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    return text;
  if (window.matchMedia("(hover: none)").matches)
    return <CountingNumber value={value} write={write} />;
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
