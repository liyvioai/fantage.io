import {
  type Dispatch,
  type RefObject,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from "react";
import { INDUSTRIES } from "@/content/industries";
import { type Events, track } from "@/lib/analytics/events";
import { crossFade } from "@/lib/cross-fade";
import { whenIdle } from "@/lib/when-idle";
import type { HeroScene } from "./scene";
import type { Target, Touched } from "./scene/protocol";
import type { HeroAction, HeroState } from "./state";

/**
 * `?scene-time=14` stops the scene at 14 seconds, for posters and visual tests.
 * It is not part of a normal production build.
 */
const SCENE_TOOLS =
  process.env.NODE_ENV === "development" ||
  process.env.NEXT_PUBLIC_SCENE_TOOLS === "1";

const frozenTime = () => {
  if (!SCENE_TOOLS) return null;
  const time = new URLSearchParams(window.location.search).get("scene-time");
  return time === null ? null : Number(time);
};

/** What the console shows next to the poster, when there is no live scene. */
export const POSTER = {
  on: { level: 1, people: 20_100 },
  off: { level: -0.15, people: 940 },
};

declare global {
  interface Window {
    /** Set together with `?scene-time`, to jump further from a test. */
    heroScene?: HeroScene;
  }
  interface Navigator {
    readonly connection?: { readonly saveData?: boolean };
    readonly deviceMemory?: number;
  }
}

const seconds = () => performance.now() / 1000;

const prefersStill = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The scene needs a decent device, and a visitor who has data to spare. */
const hasRoomForScene = () =>
  "WebGL2RenderingContext" in window &&
  !navigator.connection?.saveData &&
  (navigator.deviceMemory ?? 8) >= 4;

/**
 * Starts the 3D scene on `stage` once the page is idle and the stage is in
 * view, and keeps the page and the scene in step. Without a scene the poster
 * stays, and the numbers match it.
 */
export function useHeroScene(
  hero: RefObject<HTMLElement | null>,
  stage: RefObject<HTMLElement | null>,
  { power, industry }: HeroState,
  dispatch: Dispatch<HeroAction>,
) {
  const scene = useRef<HeroScene>(null);
  const touched = useRef<Touched>({ power: false, industry: false });
  const [posterOnly, setPosterOnly] = useState(false);

  const showPower = (on: boolean) =>
    dispatch({ type: "power", on, at: seconds() });
  const showIndustry = (index: number) =>
    crossFade(() => dispatch({ type: "industry", index, at: seconds() }));

  const trackIndustry = (
    index: number,
    source: Events["industry_select"]["source"],
  ) => {
    const industry = INDUSTRIES[index]?.chip ?? "";
    track("industry_select", { industry, source });
  };

  const togglePower = () => {
    touched.current.power = true;
    scene.current?.setPower(!power);
    showPower(!power);
    track("power_toggle", { on: !power, auto: false });
  };
  const pickIndustry = (
    index: number,
    source: Events["industry_select"]["source"] = "chip",
  ) => {
    touched.current.industry = true;
    scene.current?.setIndustry(index);
    showIndustry(index);
    trackIndustry(index, source);
  };

  const start = useEffectEvent(
    async (signal: AbortSignal, isInView: () => boolean) => {
      const { createHeroScene, canRunScene } = await import("./scene");
      if (signal.aborted || !hero.current || !stage.current) return;
      if (!canRunScene()) throw new Error("No canvas in workers");
      const startedAt = performance.now();
      const time = frozenTime();
      const created = createHeroScene({
        hero: hero.current,
        stage: stage.current,
        industry,
        power,
        touched: touched.current,
        still: prefersStill(),
        allowSoftware: time !== null,
      });
      scene.current = created;
      created.onEconomy((level) => dispatch({ type: "economy", level }));
      created.onReach((people) => dispatch({ type: "reach", people }));
      created.onMachine((index) => dispatch({ type: "service", index }));
      created.onMessage((answered) =>
        dispatch({ type: "message", answered, at: seconds() }),
      );
      created.onPower((on) => {
        showPower(on);
        track("power_toggle", { on, auto: true });
      });
      created.onIndustry((index) => {
        showIndustry(index);
        trackIndustry(index, "auto");
      });
      created.onPick((target) => clickScene(target));
      created.onFailed((reason) => giveUp(reason));
      created.onReady(async () => {
        const ms = Math.round(performance.now() - startedAt);
        track("scene_ready", { ms, quality: "full" });
        if (time !== null) {
          await created.seek(time);
          window.heroScene = created;
        } else if (isInView()) {
          created.resume();
        }
      });
    },
  );

  const clickScene = useEffectEvent((target: Target) => {
    if (target === "lever") togglePower();
    else pickIndustry((industry + 1) % INDUSTRIES.length, "island");
  });

  const giveUp = useEffectEvent((reason: unknown) => {
    console.warn("The hero scene did not start. Keeping the poster.", reason);
    scene.current?.dispose();
    scene.current = null;
    setPosterOnly(true);
    track("scene_fallback", { reason: String(reason) });
  });

  useEffect(() => {
    if (prefersStill()) dispatch({ type: "power", on: true, at: seconds() });
    if (!hasRoomForScene() || !stage.current) {
      setPosterOnly(true);
      return;
    }
    const abort = new AbortController();
    let inView = false;
    let started = false;
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry?.isIntersecting ?? false;
      if (started) {
        if (!inView) scene.current?.pause();
        else if (frozenTime() === null) scene.current?.resume();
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
  }, [dispatch, stage]);

  // The poster shows the machine room with Fantage on.
  useEffect(() => {
    if (posterOnly) dispatch({ type: "power", on: true, at: seconds() });
  }, [posterOnly, dispatch]);
  useEffect(() => {
    if (!posterOnly) return;
    const { level, people } = power ? POSTER.on : POSTER.off;
    dispatch({ type: "economy", level });
    dispatch({ type: "reach", people });
  }, [posterOnly, power, dispatch]);

  return { togglePower, pickIndustry };
}
