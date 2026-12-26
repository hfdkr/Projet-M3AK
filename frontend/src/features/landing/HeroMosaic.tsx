import { useQuery } from "@tanstack/react-query";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { categoriesQuery } from "@/features/catalogue/queries";
import { useI18n } from "@/i18n/i18n";
import { hasSlowConnection, wantsLessMotion } from "@/lib/device";
import { useNavigate } from "@/lib/navigation";
import { useIsDark } from "@/lib/useIsDark";
import { MosaicPanel } from "./MosaicPanel";

const AFTER_LAYING_MS = 1700;
/** Relief is for large screens with a mouse and a graphics card. Everyone else keeps the drawing. */
function canShowRelief() {
  if (!window.matchMedia("(min-width: 1024px) and (pointer: fine)").matches || wantsLessMotion() || hasSlowConnection()) return false;
  if ((navigator.hardwareConcurrency ?? 4) < 4) return false;
  return document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true }) !== null;
}

export function HeroMosaic() {
  const { t, pick } = useI18n();
  const navigate = useNavigate();
  const { data: categories } = useQuery(categoriesQuery());
  const host = useRef<HTMLDivElement>(null);
  const [hasRelief, setRelief] = useState(false);
  const isDark = useIsDark();
  const [hovered, setHovered] = useState<string | null>(null);
  const pickTopic = useEffectEvent((slug: string) => void navigate(`/services?category=${slug}`, { viewTransition: true }));

  useEffect(() => {
    if (!canShowRelief()) return;
    let isGone = false;
    let cleanUp = () => {};
    const start = async () => {
      const { createMosaicScene } = await import("./mosaicScene");
      if (isGone || !host.current) return;
      cleanUp = createMosaicScene(host.current, { isDark, onHover: setHovered, onPick: (slug) => pickTopic(slug) });
      setRelief(true);
    };
    // After the drawing has settled. If anything fails, the drawing simply stays.
    const timer = setTimeout(() => void start().catch(() => undefined), AFTER_LAYING_MS);
    return () => { isGone = true; clearTimeout(timer); cleanUp(); setRelief(false); };
  }, [isDark]);

  const topic = categories?.find(({ slug }) => slug === hovered);
  return (
    <div className="grid gap-2">
      <div ref={host} className="relative mx-auto aspect-square w-full max-w-[17rem] sm:max-w-sm lg:max-w-none">
        <div className={`absolute inset-0 grid place-items-center transition-opacity duration-500 ${hasRelief ? "opacity-0" : ""}`}><div className="size-full lg:size-[78%]"><MosaicPanel /></div></div>
      </div>
      {hasRelief && <p aria-hidden="true" className="min-h-7 text-center font-semibold text-hero-ink">{topic ? pick(topic.name) : t.landing.mosaicHint}</p>}
    </div>
  );
}
