/** The free part of the screen next to some words, in pixels from the top. */
export type Room = { from: number; to: number };

/** What the picture has to show, in units of the scene around its middle. */
export type Subject = { width: number; up: number; down: number };

/** The header at the top, and the clock or the row of stages at the bottom. */
const HEADER = 70;
const FOOTER = 50;

/**
 * For each stop, the largest free part of the screen while its words stand
 * still. The words can be above, below or on both sides of it.
 */
export function findRooms(root: HTMLElement): (Room | null)[] {
  const rooms: (Room | null)[] = [];
  for (const chapter of root.querySelectorAll<HTMLElement>("[data-stops]")) {
    const text = chapter.querySelector<HTMLElement>(".chapter-text");
    const screen = text?.offsetHeight ?? 0;
    // A block as tall as the screen only spreads what is in it.
    const blocks = [...(text?.children ?? [])]
      .filter((child) => child instanceof HTMLElement)
      .flatMap((child) =>
        child.offsetHeight > screen * 0.75 ? [...child.children] : [child],
      )
      .filter(
        (child): child is HTMLElement =>
          child instanceof HTMLElement && child.offsetHeight > 2,
      );
    let room: Room | null = null;
    let from = HEADER;
    const consider = (to: number) => {
      if (to - from > (room ? room.to - room.from : 0)) room = { from, to };
    };
    for (const { offsetTop, offsetHeight } of blocks) {
      consider(offsetTop);
      from = Math.max(from, offsetTop + offsetHeight);
    }
    if (text) consider(screen - FOOTER);
    for (const stop of (chapter.dataset.stops ?? "").split(" ")) {
      rooms[Number(stop)] = room;
    }
  }
  return rooms;
}

/** Fits a subject into its room, on a screen of this width. */
export function fitInto(
  { width, up, down }: Subject,
  room: Room,
  across: number,
) {
  const free = room.to - room.from;
  const unit = Math.min(across / width, free / (up + down));
  return {
    /** How many units fit across the screen. */
    across: across / unit,
    /** Where the middle of the subject goes, in pixels from the top. */
    middle: room.from + (free - (up + down) * unit) / 2 + up * unit,
  };
}
