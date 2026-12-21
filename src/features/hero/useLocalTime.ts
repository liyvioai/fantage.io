import { useSyncExternalStore } from "react";

function everySecond(onChange: () => void) {
  const timer = setInterval(onChange, 1000);
  return () => clearInterval(timer);
}

const time = () =>
  new Date().toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });

/** "Asia/Karachi" becomes "Karachi". */
export function cityOf(timeZone: string) {
  return timeZone.includes("/")
    ? (timeZone.split("/").pop() ?? "").replaceAll("_", " ")
    : "your city";
}

const place = () =>
  `${time()} · ${cityOf(Intl.DateTimeFormat().resolvedOptions().timeZone ?? "")}`;

/** The visitor's time and city. Null on the server, which cannot know them. */
export function useLocalTime() {
  return useSyncExternalStore(everySecond, place, () => null);
}
