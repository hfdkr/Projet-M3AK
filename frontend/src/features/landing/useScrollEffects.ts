import { useEffect, useEffectEvent, type RefObject } from "react";

// Scrolling drives the story only where the card and the steps are side by side.
const SCROLL_STORY = "(prefers-reduced-motion: no-preference) and (min-width: 1024px)";

/**
 * The page is complete without this hook. It loads GSAP and Lenis after the first paint, on this
 * page only, and only for people who accept motion. If the download fails the page stays still.
 */
export function useScrollEffects(steps: RefObject<HTMLElement | null>, key: string, onStage: (stage: number) => void) {
  const notify = useEffectEvent(onStage);
  useEffect(() => {
    if (!window.matchMedia(SCROLL_STORY).matches) return;
    let isGone = false;
    let cleanUp = () => {};
    const start = async () => {
      const { createScrollEffects } = await import("./scrollEffects");
      if (!isGone && steps.current) cleanUp = createScrollEffects([...steps.current.children], (stage) => notify(stage));
    };
    const timer = setTimeout(() => void start().catch(() => undefined), 200);
    return () => {
      isGone = true;
      clearTimeout(timer);
      cleanUp();
    };
  }, [steps, key]);
}
