/** The same as the scroll timeline in globals.css: shares of the screen. */
const FADE_IN = [0.3, 0.04] as const;
const FADE_OUT = 0.24;

/**
 * Fades the words of the chapters in browsers that cannot tie an animation to
 * the scrollbar yet, such as Safari before version 26.
 */
export function startChapters(signal: AbortSignal) {
  const chapters = [...document.querySelectorAll<HTMLElement>(".chapter")].map(
    (chapter) => ({
      chapter,
      text: chapter.querySelector<HTMLElement>(".chapter-text"),
      first: chapter === chapter.parentElement?.firstElementChild,
    }),
  );
  let waiting = false;
  const update = () => {
    waiting = false;
    const screen = window.innerHeight;
    const boxes = chapters.map(({ chapter }) =>
      chapter.getBoundingClientRect(),
    );
    for (const [i, { text, first }] of chapters.entries()) {
      const box = boxes[i];
      if (!text || !box || box.bottom < 0 || box.top > screen) continue;
      const coming = first
        ? 1
        : 1 - (box.top / screen - FADE_IN[1]) / (FADE_IN[0] - FADE_IN[1]);
      const going = 1 - (screen - box.bottom) / screen / FADE_OUT;
      const shown = Math.max(0, Math.min(1, coming, going));
      text.style.opacity = shown.toFixed(3);
    }
  };
  const ask = () => {
    if (waiting) return;
    waiting = true;
    requestAnimationFrame(update);
  };
  update();
  window.addEventListener("scroll", ask, { passive: true, signal });
  window.addEventListener("resize", ask, { passive: true, signal });
}
