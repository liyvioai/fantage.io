/** A stop of the journey, and how far the page is scrolled when it is there. */
type Mark = { stop: number; scroll: number };

/**
 * Finds where on the page each stop is. A chapter has `data-stops="3"`, or
 * several stops that share the time its text stands still. The same stop twice
 * holds the camera for all of that time.
 */
export function findMarks(journey: HTMLElement): Mark[] {
  const marks: Mark[] = [];
  const screen = window.innerHeight;
  const top = window.scrollY;
  for (const chapter of journey.querySelectorAll<HTMLElement>("[data-stops]")) {
    const box = chapter.getBoundingClientRect();
    const start = box.top + top;
    const rest = Math.max(0, box.height - screen);
    const stops = (chapter.dataset.stops ?? "").split(" ").map(Number);
    for (const [i, stop] of stops.entries()) {
      const share = stops.length > 1 ? i / (stops.length - 1) : 0.5;
      marks.push({ stop, scroll: start + rest * share });
    }
  }
  const [first] = marks;
  // The film starts at the top of the page.
  if (first) first.scroll = 0;
  return marks;
}

/** Turns the scroll position into a position on the journey. */
export function positionAt(marks: readonly Mark[], scroll: number) {
  let from = marks[0];
  if (!from) return 0;
  for (const to of marks) {
    if (to.scroll > scroll) {
      const span = to.scroll - from.scroll;
      const along = span > 0 ? (scroll - from.scroll) / span : 0;
      return from.stop + (to.stop - from.stop) * Math.max(0, along);
    }
    from = to;
  }
  return from.stop;
}
