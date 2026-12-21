import { sendGTMEvent } from "@next/third-parties/google";
import { Analytics as VercelAnalytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/react";
import { useReportWebVitals } from "next/web-vitals";
import posthog from "posthog-js/dist/module.slim.no-external";
import { useEffect, useEffectEvent } from "react";
import { type Events, setSender, track } from "@/lib/analytics/events";
import { observePage } from "./observe-page";
import type { Vendors } from "./vendors";

type AnalyticsProps = {
  vendors: Vendors;
  /** The visitor agreed to marketing too. */
  tagManager: boolean;
};

const reportVital: Parameters<typeof useReportWebVitals>[0] = ({
  name,
  value,
}) => track("web_vital", { name, value: Math.round(value * 1000) / 1000 });

/** Only rendered after consent. Unmounting it stops everything it started. */
export default function Analytics({ vendors, tagManager }: AnalyticsProps) {
  const send = useEffectEvent(
    <Name extends keyof Events>(name: Name, properties: Events[Name]) => {
      if (vendors.posthog) posthog.capture(name, properties);
      if (vendors.gtm && tagManager) {
        sendGTMEvent({ event: name, ...properties });
      }
    },
  );

  useEffect(() => {
    if (vendors.posthog) {
      const { key, host } = vendors.posthog;
      posthog.init(key, {
        api_host: host,
        autocapture: false,
        disable_session_recording: true,
        person_profiles: "identified_only",
      });
      posthog.opt_in_capturing({ captureEventName: false });
    }
    setSender((name, properties) => send(name, properties));
    const abort = new AbortController();
    observePage(abort.signal);
    return () => {
      abort.abort();
      setSender(null);
      if (!vendors.posthog) return;
      posthog.reset();
      posthog.opt_out_capturing();
    };
  }, [vendors]);

  useReportWebVitals(reportVital);

  return (
    vendors.vercel && (
      <>
        <VercelAnalytics />
        <SpeedInsights />
      </>
    )
  );
}
