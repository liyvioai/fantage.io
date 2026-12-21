const MAX_X = 7;
const MAX_Y = 4;

type Box = Pick<DOMRect, "left" | "top" | "width" | "height">;

const clamp = (value: number) => Math.max(-1, Math.min(1, value));

/** How far a magnetic element leans toward the pointer, as a CSS `translate` value. */
export function lean(box: Box, pointerX: number, pointerY: number): string {
  const halfWidth = box.width / 2;
  const halfHeight = box.height / 2;
  const x = clamp((pointerX - box.left - halfWidth) / halfWidth) * MAX_X;
  const y = clamp((pointerY - box.top - halfHeight) / halfHeight) * MAX_Y;
  return `${x.toFixed(1)}px ${y.toFixed(1)}px`;
}
