"use client";

import { useEffect } from "react";
import { CRASHED } from "@/content/notices";

type ErrorPageProps = { error: unknown; retry: () => void };

/**
 * Its code loads with every page, and it has to work when something else does
 * not. So it uses plain elements instead of our components.
 */
export default function ErrorPage({ error, retry }: ErrorPageProps) {
  useEffect(() => console.error(error), [error]);
  return (
    <div className="mx-auto flex min-h-[78svh] w-full max-w-page flex-col items-start justify-center gap-6 px-gutter pt-32 pb-20">
      <h1 className="font-display font-semibold text-h2">{CRASHED.title}</h1>
      <p className="max-w-[560px] text-muted text-xl leading-[1.6]">
        {CRASHED.body}
      </p>
      <button
        type="button"
        onClick={() => retry()}
        className="h-[52px] rounded-pill bg-emerald px-6 font-bold text-ink hover:bg-mint"
      >
        {CRASHED.action}
      </button>
    </div>
  );
}
