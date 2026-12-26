import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

/** Smooth wheel scrolling for mouse users; touch and keyboard keep the native behaviour. */
function smoothWheel() {
  const lenis = new Lenis({ lerp: 0.14, smoothWheel: true });
  const tick = (time: number) => lenis.raf(time * 1000);
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  return () => {
    gsap.ticker.remove(tick);
    lenis.destroy();
  };
}

/** Tells which step is at the reading line, so the pinned request can follow. */
export function createScrollEffects(steps: Element[], onStage: (stage: number) => void) {
  const stopLenis = smoothWheel();
  const triggers = steps.map((step, index) =>
    ScrollTrigger.create({ trigger: step, start: "top 60%", end: "bottom 60%", onEnter: () => onStage(index), onEnterBack: () => onStage(index) }),
  );
  return () => {
    triggers.forEach((trigger) => trigger.kill());
    stopLenis();
  };
}
