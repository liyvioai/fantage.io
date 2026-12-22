/** What the pointer can press. */
const PRESSABLE = "a, button, summary, label, [role='button'], [role='switch']";
const COUNT = 7;
/** Radius of the ring around the pointer when it can press something. */
const RING = 25;

type Follower = {
  element: HTMLElement;
  x: number;
  y: number;
  /** Its place in the crowd, so that they do not walk in one line. */
  sideX: number;
  sideY: number;
};

/**
 * The cursor is the logo, and customers follow it: a small crowd of dots, one
 * of them gold. They gather in a ring around whatever can be pressed. The
 * cursor itself is a CSS cursor, so it never lags behind the hand.
 */
export function startFollowers(signal: AbortSignal) {
  const crowd = document.createElement("div");
  crowd.className = "followers";
  crowd.setAttribute("aria-hidden", "true");
  const followers: Follower[] = Array.from({ length: COUNT }, (_, i) => {
    const element = document.createElement("i");
    if (i === 3) element.dataset.gold = "";
    crowd.append(element);
    const angle = i * 2.4;
    const far = 3 + i * 1.6;
    const side = { sideX: Math.cos(angle) * far, sideY: Math.sin(angle) * far };
    return { element, x: -50, y: -50, ...side };
  });
  document.body.append(crowd);

  const pointer = { x: -50, y: -50 };
  let over: Element | null = null;
  let ring = 0;
  let wantsRing = false;
  let pressed = false;
  let spin = 0;
  let shown = 0;
  let last = 0;
  let request = 0;

  const frame = (now: number) => {
    const delta = Math.min(0.05, (now - last) / 1000);
    last = now;
    ring += ((wantsRing ? 1 : 0) - ring) * (1 - Math.exp(-delta * 11));
    spin += delta * 1.5;
    let moving = 0;
    // Each one follows the one before it. The first follows the pointer.
    let [aheadX, aheadY] = [pointer.x + 9, pointer.y + 13];
    for (const [i, follower] of followers.entries()) {
      const angle = spin + (i / COUNT) * Math.PI * 2;
      const radius = RING * (pressed ? 0.55 : 1);
      const crowdX = aheadX + follower.sideX * 0.35;
      const crowdY = aheadY + follower.sideY * 0.35;
      const toX =
        crowdX + (pointer.x + 6 + Math.cos(angle) * radius - crowdX) * ring;
      const toY =
        crowdY + (pointer.y + 8 + Math.sin(angle) * radius - crowdY) * ring;
      const pace = 1 - Math.exp(-delta * (17 - i * 0.9));
      const [stepX, stepY] = [
        (toX - follower.x) * pace,
        (toY - follower.y) * pace,
      ];
      follower.x += stepX;
      follower.y += stepY;
      moving = Math.max(moving, Math.hypot(toX - follower.x, toY - follower.y));
      follower.element.style.transform = `translate(${follower.x.toFixed(1)}px, ${follower.y.toFixed(1)}px)`;
      [aheadX, aheadY] = [follower.x, follower.y];
    }
    // At rest they hide behind the cursor.
    const wanted = Math.max(ring, Math.min(1, moving / 26));
    shown += (wanted - shown) * (1 - Math.exp(-delta * 9));
    crowd.style.opacity = shown.toFixed(3);
    request = shown > 0.01 || moving > 0.3 ? requestAnimationFrame(frame) : 0;
  };
  const ask = () => {
    if (request) return;
    last = performance.now();
    request = requestAnimationFrame(frame);
  };

  /** Takes the colours of what is under the pointer, so the dots stand out. */
  const enter = (target: Element) => {
    over = target;
    const pressable = target.closest(PRESSABLE);
    wantsRing = pressable !== null;
    const style = getComputedStyle(pressable ?? target);
    const plain = style.getPropertyValue("--dot-accent");
    crowd.style.color = pressable ? style.color : plain;
    crowd.style.setProperty("--gold", style.getPropertyValue("--dot-money"));
  };

  const options = { signal, passive: true } as const;
  document.addEventListener(
    "pointermove",
    ({ clientX, clientY, target, pointerType }) => {
      if (pointerType === "touch") return;
      if (pointer.x < 0) {
        for (const follower of followers) {
          follower.x = clientX;
          follower.y = clientY;
        }
      }
      pointer.x = clientX;
      pointer.y = clientY;
      if (target instanceof Element && target !== over) enter(target);
      ask();
    },
    options,
  );
  const press = (down: boolean) => () => {
    pressed = down;
    ask();
  };
  document.addEventListener("pointerdown", press(true), options);
  document.addEventListener("pointerup", press(false), options);
  document.documentElement.addEventListener(
    "pointerleave",
    () => {
      wantsRing = false;
      over = null;
      ask();
    },
    options,
  );
  signal.addEventListener("abort", () => {
    cancelAnimationFrame(request);
    crowd.remove();
  });
}
