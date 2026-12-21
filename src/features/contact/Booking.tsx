import { env } from "@/lib/env";
import { BookingCalendar } from "./BookingCalendar";
import { MessagePanel } from "./MessagePanel";

/** The Cal.com calendar, or the contact form when there is no calendar. */
export function Booking() {
  const { NEXT_PUBLIC_CAL_LINK: link } = env;
  const form = <MessagePanel botProtection={process.env.VERCEL === "1"} />;

  return (
    <div
      id="booking"
      className="w-full scroll-mt-28 overflow-hidden rounded-panel bg-raised"
    >
      {link ? <BookingCalendar link={link} fallback={form} /> : form}
    </div>
  );
}
