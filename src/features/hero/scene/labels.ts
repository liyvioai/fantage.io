import type { Frame, Point } from "./protocol";

type Box = { left: number; top: number; right: number; height: number };

/** Copy closer than this to its target gets no line: it would be a stub. */
const MIN_LINE = 48;
/** Frames between two looks at where the copy is. */
const MEASURE_EVERY = 30;

const px = (value: number) => value.toFixed(1);

/** Right from the copy, then a straight line to the target. */
const elbow = (x: number, y: number, to: Point) =>
  `M${px(x)} ${px(y)} H${px(x + Math.max(24, (to.x - x) * 0.42))} L${px(to.x)} ${px(to.y)}`;

/** Up from the console, then a straight line to the target. */
const riser = ({ left, right, top }: Box, to: Point) => {
  const x = Math.max(left + 30, Math.min(right - 30, to.x));
  const y = top - 8;
  return `M${px(x)} ${px(y)} V${px(y - Math.max(14, (y - to.y) * 0.4))} L${px(to.x)} ${px(to.y)}`;
};

/** Moves the HTML labels, their lines and the letters of "grows". */
export function createLabels(hero: HTMLElement, stage: HTMLElement) {
  const find = (name: string) => [
    ...hero.querySelectorAll<HTMLElement>(`[data-hero="${name}"]`),
  ];
  const [headline] = find("headline");
  const [promise] = find("promise");
  const [console] = find("console");
  const [lever] = find("lever");
  const [vault] = find("vault");
  const [city] = find("city");
  const [now] = find("now");
  const letters = find("letter");
  const tags = find("machine");

  const line = (name: string) => {
    const group = hero.querySelector<SVGGElement>(`[data-hero="${name}"]`);
    const path = group?.querySelector("path");
    const dot = group?.querySelector("circle");
    return (to: Point, shape: string | null, opacity = 1) => {
      group?.style.setProperty("opacity", shape ? opacity.toFixed(2) : "0");
      if (!shape) return;
      path?.setAttribute("d", shape);
      dot?.setAttribute("cx", px(to.x));
      dot?.setAttribute("cy", px(to.y));
    };
  };
  const shopLine = line("line-shop");
  const machinesLine = line("line-machines");
  const consoleLine = line("line-console");

  const place = (element: HTMLElement | undefined, { x, y }: Point) =>
    element?.style.setProperty("transform", `translate(${px(x)}px,${px(y)}px)`);

  /** Reads the layout. Runs before a frame writes anything. */
  const measure = () => {
    const origin = stage.getBoundingClientRect();
    const boxOf = (element: HTMLElement | undefined): Box | null => {
      const rect = element?.getBoundingClientRect();
      if (!rect?.width) return null;
      return {
        left: rect.left - origin.left,
        top: rect.top - origin.top,
        right: rect.right - origin.left,
        height: rect.height,
      };
    };
    return {
      headline: boxOf(headline),
      promise: boxOf(promise),
      console: boxOf(console),
    };
  };
  let boxes: ReturnType<typeof measure> | null = null;
  let count = 0;

  /** Beside the copy, unless the target is too close. */
  const from = (box: Box | null, to: Point) =>
    box && to.x > box.right + MIN_LINE
      ? elbow(box.right + 18, box.top + box.height / 2, to)
      : null;

  return {
    /** After a resize the copy is somewhere else. */
    invalidate() {
      boxes = null;
    },

    update(frame: Frame) {
      if (!boxes || count % MEASURE_EVERY === 0) boxes = measure();
      count += 1;

      const rise = frame.level * (frame.level >= 0 ? 2.6 : 1.6);
      for (const [k, letter] of letters.entries()) {
        letter.style.transform = `translateY(${px(-k * rise)}px)`;
      }
      const dimmed = 0.45 + 0.55 * frame.power;
      for (const [i, point] of frame.machines.entries()) {
        place(tags[i], point);
        tags[i]?.style.setProperty("opacity", dimmed.toFixed(2));
      }
      place(lever, frame.lever);
      place(vault, frame.vault);
      place(city, frame.city);
      place(now, frame.now);

      const { shop, machineRoom, active } = frame;
      shopLine(shop, from(boxes.headline, shop));
      machinesLine(machineRoom, from(boxes.promise, machineRoom), dimmed);
      consoleLine(
        active,
        boxes.console ? riser(boxes.console, active) : null,
        0.85,
      );
    },
  };
}
