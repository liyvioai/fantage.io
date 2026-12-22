import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { CONSENT } from "@/content/consent";
import { LEGAL } from "@/content/site";
import type { Consent } from "@/lib/analytics/consent";

const PURPOSES = ["analytics", "marketing"] as const;

type ConsentBannerProps = {
  current: Consent | null;
  onChoose: (consent: Consent) => void;
};

/** Yes and no look the same, and the page stays usable without an answer. */
export function ConsentBanner({ current, onChoose }: ConsentBannerProps) {
  const [choosing, setChoosing] = useState(current !== null);
  const [choice, setChoice] = useState<Consent>(
    current ?? { analytics: false, marketing: false },
  );
  const [privacy] = LEGAL;

  return (
    <section
      aria-label={CONSENT.label}
      className="night fixed inset-x-3 bottom-3 z-60 flex animate-appear flex-col gap-3 rounded-inner border border-line bg-night-2 p-4 text-[14px] shadow-float sm:right-auto sm:bottom-5 sm:left-5 sm:max-w-[400px]"
    >
      <p className="leading-[1.45]">
        {CONSENT.body}{" "}
        <a href={privacy.href} className="underline hover:text-text">
          {privacy.label}
        </a>
      </p>
      {choosing && (
        <fieldset className="flex flex-col">
          <legend className="sr-only">{CONSENT.label}</legend>
          {PURPOSES.map((purpose) => (
            <label key={purpose} className="flex min-h-11 items-center gap-3">
              <input
                type="checkbox"
                checked={choice[purpose]}
                onChange={({ target }) =>
                  setChoice({ ...choice, [purpose]: target.checked })
                }
                className="size-5 flex-none accent-emerald"
              />
              {CONSENT.purposes[purpose]}
            </label>
          ))}
        </fieldset>
      )}
      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          variant="glass"
          onClick={() => onChoose({ analytics: true, marketing: true })}
        >
          {CONSENT.accept}
        </Button>
        <Button
          size="sm"
          variant="glass"
          onClick={() => onChoose({ analytics: false, marketing: false })}
        >
          {CONSENT.decline}
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => (choosing ? onChoose(choice) : setChoosing(true))}
        >
          {choosing ? CONSENT.save : CONSENT.choose}
        </Button>
      </div>
    </section>
  );
}
