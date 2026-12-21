import Cal, { getCalApi } from "@calcom/embed-react";
import { useEffect, useEffectEvent, useState } from "react";
import { track } from "@/lib/analytics/events";
import { getBookingMetadata } from "./actions";

/** Cal.com is blocked or down when nothing shows by then, in milliseconds. */
const PATIENCE = 15_000;

type CalEmbedProps = { link: string; onReady: () => void; onFail: () => void };

/** The calendar itself. Loads Cal.com's script, so only show it when wanted. */
export default function CalEmbed({ link, onReady, onFail }: CalEmbedProps) {
  const [metadata, setMetadata] = useState<Record<string, string>>();
  const ready = useEffectEvent(onReady);
  const fail = useEffectEvent(onFail);

  useEffect(() => {
    getBookingMetadata()
      .then(setMetadata)
      .catch(() => setMetadata({}));

    const timer = setTimeout(() => fail(), PATIENCE);
    getCalApi().then((cal) => {
      cal("ui", { theme: "dark", layout: "month_view" });
      cal("on", {
        action: "linkReady",
        callback: () => {
          clearTimeout(timer);
          ready();
        },
      });
      cal("on", { action: "linkFailed", callback: () => fail() });
      cal("on", {
        action: "bookingSuccessfulV2",
        callback: () => track("booking_complete", {}),
      });
    }, fail);
    return () => clearTimeout(timer);
  }, []);

  if (!metadata) return null;
  const config = Object.fromEntries(
    Object.entries(metadata).map(([key, value]) => [`metadata[${key}]`, value]),
  );
  return (
    <Cal
      calLink={link}
      config={{ theme: "dark", layout: "month_view", ...config }}
      className="size-full"
    />
  );
}
