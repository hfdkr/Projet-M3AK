import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/** Tells which step is at the reading line, so the pinned request can follow. Scrolling itself stays native. */
export function createScrollEffects(steps: Element[], onStage: (stage: number) => void) {
  const triggers = steps.map((step, index) =>
    ScrollTrigger.create({ trigger: step, start: "top 60%", end: "bottom 60%", onEnter: () => onStage(index), onEnterBack: () => onStage(index) }),
  );
  return () => triggers.forEach((trigger) => trigger.kill());
}
