import type { ReactNode } from "react";

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2.5 font-mono text-emerald-2 text-eyebrow uppercase">
      <span aria-hidden="true" className="h-px w-[18px] bg-emerald-2" />
      {children}
    </span>
  );
}
