import { track } from "@/lib/analytics/events";

const textOf = (element: Element) =>
  element.textContent?.replace(/\s+/g, " ").trim() ?? "";

/** Reports links, questions and sections, so their components need no code. */
export function observePage(signal: AbortSignal) {
  document.addEventListener(
    "click",
    ({ target }) => {
      const link = target instanceof Element && target.closest("a");
      if (!link) return;
      if (link.closest("nav")) {
        track("nav_click", { target: link.getAttribute("href") ?? "" });
      } else if (link.matches("[data-magnetic]")) {
        const location = link.closest("section[id]")?.id ?? "menu";
        track("cta_click", { location, label: textOf(link) });
      }
    },
    { signal },
  );

  document.addEventListener(
    "toggle",
    ({ target }) => {
      if (!(target instanceof HTMLDetailsElement) || !target.open) return;
      const { question } = target.dataset;
      if (question) track("faq_open", { question });
    },
    { signal, capture: true },
  );

  const observer = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        track("section_view", { id: target.id });
        observer.unobserve(target);
      }
    },
    // A thin line across the middle of the screen.
    { rootMargin: "-50% 0px -50% 0px" },
  );
  for (const section of document.querySelectorAll("section[id]")) {
    observer.observe(section);
  }
  signal.addEventListener("abort", () => observer.disconnect());
}
