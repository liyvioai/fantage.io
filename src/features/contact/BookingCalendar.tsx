"use client";

import {
  lazy,
  type ReactNode,
  Suspense,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from "react";
import { Button } from "@/components/ui/Button";
import { BOOKING } from "@/content/contact";
import { useConsent } from "@/lib/analytics/consent";
import { track } from "@/lib/analytics/events";
import { cn } from "@/lib/cn";

const CalEmbed = lazy(() => import("./CalEmbed"));

/** Shapes of a month, a day list and a title while Cal.com loads. */
function Skeleton() {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 grid animate-pulse grid-cols-1 gap-8 p-10 md:grid-cols-[1fr_1.6fr]"
    >
      <div className="flex flex-col gap-4">
        <div className="h-7 w-2/3 rounded-pill bg-wash" />
        <div className="h-4 w-1/2 rounded-pill bg-wash" />
        <div className="h-4 w-1/3 rounded-pill bg-wash" />
      </div>
      <div className="hidden rounded-inner bg-wash md:block" />
    </div>
  );
}

type BookingCalendarProps = {
  link: string;
  /** Takes the calendar's place when Cal.com does not work. */
  fallback: ReactNode;
};

/**
 * Cal.com's script is a third party's, so it waits for a yes: consent, a click
 * on any "book" button, or the button in here.
 */
export function BookingCalendar({ link, fallback }: BookingCalendarProps) {
  const [state, setState] = useState<"closed" | "loading" | "ready" | "failed">(
    "closed",
  );
  const box = useRef<HTMLDivElement>(null);
  const hasConsent = useConsent()?.marketing ?? false;

  const open = () => setState((now) => (now === "closed" ? "loading" : now));
  const openWhenAsked = useEffectEvent(open);
  useEffect(() => {
    if (state === "loading") track("booking_open", {});
  }, [state]);

  useEffect(() => {
    const onClick = ({ target }: MouseEvent) => {
      if (target instanceof Element && target.closest('a[href="#booking"]')) {
        openWhenAsked();
      }
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  useEffect(() => {
    if (!hasConsent || !box.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          openWhenAsked();
        }
      },
      { rootMargin: "600px" },
    );
    observer.observe(box.current);
    return () => observer.disconnect();
  }, [hasConsent]);

  if (state === "failed") return fallback;

  return (
    <div ref={box} className="relative min-h-[640px]">
      {state === "closed" ? (
        <div className="absolute inset-0 grid place-content-center justify-items-center gap-4 p-6">
          <h3 className="font-display font-medium text-step text-text">
            {BOOKING.title}
          </h3>
          <p className="max-w-[420px] text-muted leading-[1.6]">
            {BOOKING.body}
          </p>
          <Button onClick={open} className="mt-2">
            {BOOKING.open}
          </Button>
        </div>
      ) : (
        <>
          {state === "loading" && <Skeleton />}
          <Suspense>
            <div className={cn("p-3", state === "loading" && "opacity-0")}>
              <CalEmbed
                link={link}
                onReady={() => setState("ready")}
                onFail={() => setState("failed")}
              />
            </div>
          </Suspense>
        </>
      )}
    </div>
  );
}
