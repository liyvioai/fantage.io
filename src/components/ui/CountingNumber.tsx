import { useEffect, useRef } from "react";

const DURATION = 450;

type CountingNumberProps = { value: number; write: (value: number) => string };

/** Counts to its value in plain text: next to no work for a phone. */
export function CountingNumber({ value, write }: CountingNumberProps) {
  const label = useRef<HTMLSpanElement>(null);
  const shown = useRef(value);

  useEffect(() => {
    const text = label.current?.firstChild;
    const from = shown.current;
    if (!(text instanceof Text) || from === value) return;
    const put = (now: number) => {
      shown.current = now;
      text.data = write(now);
    };
    put(from);
    let request = 0;
    const start = performance.now();
    const step = (now: number) => {
      const k = Math.max(0, Math.min(1, (now - start) / DURATION));
      put(k < 1 ? Math.round(from + (value - from) * k * (2 - k)) : value);
      if (k < 1) request = requestAnimationFrame(step);
    };
    request = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(request);
      text.data = write(shown.current);
    };
  }, [value, write]);

  return <span ref={label}>{write(value)}</span>;
}
