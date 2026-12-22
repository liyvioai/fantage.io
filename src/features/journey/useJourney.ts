import {
  type RefObject,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from "react";
import { INDUSTRIES } from "@/content/industries";
import { MACHINES } from "@/content/services";
import { type Events, track } from "@/lib/analytics/events";
import { whenIdle } from "@/lib/when-idle";
import { findMarks, positionAt } from "./marks";
import type { JourneyScene } from "./scene";
import { isPowered, leverWorks } from "./scene/engine/tour";
import type { Target } from "./scene/protocol";
import { clockAt, stopIndex } from "./stops";

/**
 * `?scene-time=14&scene-at=3` stops the film at stop 3 after 14 seconds, for
 * posters and visual tests. It is not part of a normal production build.
 */
const SCENE_TOOLS =
  process.env.NODE_ENV === "development" ||
  process.env.NEXT_PUBLIC_SCENE_TOOLS === "1";

const frozen = () => {
  if (!SCENE_TOOLS) return null;
  const query = new URLSearchParams(window.location.search);
  const time = query.get("scene-time");
  if (time === null) return null;
  return { time: Number(time), position: Number(query.get("scene-at") ?? 0) };
};

/** How well the business does next to a still picture. */
const STILL_LEVEL = { on: 1, off: -0.15 };

const FIRST_MACHINE = stopIndex("machines") - 0.4;
const LAST_MACHINE = stopIndex("machines-3") + 0.4;

declare global {
  interface Window {
    /** Set together with `?scene-time`, to jump further from a test. */
    journeyScene?: JourneyScene;
  }
  interface Navigator {
    readonly connection?: { readonly saveData?: boolean };
    readonly deviceMemory?: number;
  }
}

const prefersStill = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The scene needs a decent device, and a visitor who has data to spare. */
const hasRoomForScene = () =>
  "WebGL2RenderingContext" in window &&
  !navigator.connection?.saveData &&
  (navigator.deviceMemory ?? 8) >= 4;

type Parts = {
  journey: RefObject<HTMLElement | null>;
  stage: RefObject<HTMLElement | null>;
  /** The line at the bottom that shows the time. */
  clock: RefObject<HTMLElement | null>;
};

/** Connects the scrollbar, the 3D scene and the words on top of it. */
export function useJourney(parts: Parts) {
  const { journey, stage } = parts;
  const scene = useRef<JourneyScene>(null);
  const [industry, setIndustry] = useState(0);
  const [power, setPower] = useState(false);
  const [level, setLevel] = useState(0);
  const [machine, setMachine] = useState(0);
  /** Without a scene, pictures take its place: the stop to show. */
  const [picture, setPicture] = useState<number | null>(null);
  const position = useRef(0);
  const chosen = useRef<boolean | null>(null);
  const picked = useRef(false);

  const pickIndustry = (
    index: number,
    source: Events["industry_select"]["source"] = "chip",
  ) => {
    picked.current = true;
    scene.current?.setIndustry(index);
    setIndustry(index);
    track("industry_select", {
      industry: INDUSTRIES[index]?.chip ?? "",
      source,
    });
  };

  const togglePower = () => {
    chosen.current = !power;
    scene.current?.setPower(!power);
    setPower(!power);
    track("power_toggle", { on: !power, auto: false });
  };

  const clickScene = useEffectEvent((target: Target) => {
    if (target === "shop") {
      pickIndustry((industry + 1) % INDUSTRIES.length, "island");
    } else {
      togglePower();
    }
  });

  /** Everything that follows the scrollbar. */
  const travel = useEffectEvent((to: number) => {
    position.current = to;
    // Without motion the camera cuts from stop to stop.
    scene.current?.travel(prefersStill() ? Math.round(to) : to);
    const along = (to - FIRST_MACHINE) / (LAST_MACHINE - FIRST_MACHINE);
    const last = MACHINES.length - 1;
    setMachine(
      Math.max(0, Math.min(last, Math.floor(along * MACHINES.length))),
    );
    if (!scene.current) setPower(isPowered(to, chosen.current));
    if (picture !== null) setPicture(Math.round(to));

    const clock = parts.clock.current;
    if (!clock) return;
    const time = clock.querySelector("time");
    if (time) time.textContent = clockAt(to);
    clock.style.setProperty(
      "--along",
      String(Math.min(1, to / stopIndex("morning"))),
    );
    clock.dataset.shown = String(to > 0.45 && !leverWorks(to - 0.1));
  });

  useEffect(() => {
    const root = journey.current;
    if (!root) return;
    let marks = findMarks(root);
    let request = 0;
    const update = () => {
      request = 0;
      travel(positionAt(marks, window.scrollY));
    };
    const onScroll = () => {
      request ||= requestAnimationFrame(update);
    };
    const observer = new ResizeObserver(() => {
      marks = findMarks(root);
      onScroll();
    });
    observer.observe(root);
    window.addEventListener("scroll", onScroll, { passive: true });
    update();
    return () => {
      cancelAnimationFrame(request);
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [journey]);

  const start = useEffectEvent(
    async (signal: AbortSignal, isInView: () => boolean) => {
      const { createScene, canRunScene } = await import("./scene");
      if (signal.aborted || !stage.current || !journey.current) return;
      if (!canRunScene()) throw new Error("No canvas in workers");
      const startedAt = performance.now();
      const stop = frozen();
      const created = createScene({
        stage: stage.current,
        journey: journey.current,
        industry,
        position: stop?.position ?? position.current,
        still: prefersStill(),
        allowSoftware: stop !== null,
      });
      scene.current = created;
      created.onEconomy((value) => setLevel(Math.round(value * 100) / 100));
      created.onPower((on) => {
        setPower(on);
        track("power_toggle", { on, auto: true });
      });
      created.onIndustry(setIndustry);
      created.onPick((target) => clickScene(target));
      created.onFailed((reason) => giveUp(reason));
      created.onReady(async () => {
        const ms = Math.round(performance.now() - startedAt);
        track("scene_ready", { ms, quality: "full" });
        if (stop) {
          await created.seek(stop.time, stop.position);
          window.journeyScene = created;
          return;
        }
        created.travel(position.current);
        if (isInView()) created.resume();
      });
    },
  );

  const giveUp = useEffectEvent((reason: unknown) => {
    console.warn("The film did not start. Showing pictures instead.", reason);
    scene.current?.dispose();
    scene.current = null;
    setPicture(Math.round(position.current));
    track("scene_fallback", { reason: String(reason) });
  });

  useEffect(() => {
    if (!hasRoomForScene() || !stage.current) {
      setPicture(Math.round(position.current));
      return;
    }
    const abort = new AbortController();
    let inView = false;
    let started = false;
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry?.isIntersecting ?? false;
      if (started) {
        if (!inView) scene.current?.pause();
        else if (!frozen()) scene.current?.resume();
      } else if (inView) {
        started = true;
        whenIdle(abort.signal)
          .then(() => start(abort.signal, () => inView))
          .catch((error: unknown) => giveUp(error));
      }
    });
    observer.observe(stage.current);

    return () => {
      abort.abort();
      observer.disconnect();
      scene.current?.dispose();
      scene.current = null;
    };
  }, [stage]);

  const { on, off } = STILL_LEVEL;
  return {
    industry,
    power,
    machine,
    picture,
    level: picture === null ? level : power ? on : off,
    togglePower,
    pickIndustry,
  };
}
