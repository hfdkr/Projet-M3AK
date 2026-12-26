import { useRef, useState } from "react";
import { RequestPath } from "@/components/shared/RequestPath";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { TopicTile } from "@/components/shared/TopicTile";
import { useI18n } from "@/i18n/i18n";
import type { RequestStatus } from "@/types/api";
import { useScrollEffects } from "./useScrollEffects";

const STAGES: RequestStatus[] = ["SUBMITTED", "IN_REVIEW", "APPROVED", "COMPLETED"];

/** The real tracking component, showing an example request. */
function SampleRequest({ stage, isPressed }: { stage: number; isPressed: boolean }) {
  const { t } = useI18n();
  const status = STAGES[stage];
  return (
    <div className="card grid gap-8 p-5 text-ink shadow-float sm:p-8">
      <div className="flex flex-wrap items-center gap-4">
        <TopicTile slug="civil-registry" icon="registry" />
        <span className="grid flex-1"><span className="text-small text-muted">{t.landing.sampleLabel}</span><span className="text-h4 font-semibold">{t.landing.sampleTitle}</span></span>
        {/* Announced when a step is pressed, silent while scrolling. */}
        <span aria-live={isPressed ? "polite" : "off"}><StatusBadge status={status} /></span>
      </div>
      <RequestPath status={status} />
      <p className="min-h-18 border-t border-line pt-5 text-muted">{t.statusHelp[status]}</p>
    </div>
  );
}

/** Scrolling moves the request on large screens; pressing a step moves it everywhere. */
export function RequestStory() {
  const { t, lang } = useI18n();
  const [{ stage, isPressed }, setStage] = useState({ stage: 0, isPressed: false });
  const steps = useRef<HTMLOListElement>(null);
  useScrollEffects(steps, lang, (next) => setStage({ stage: next, isPressed: false }));
  return (
    <section className="on-dark bg-night py-16 text-white lg:py-24">
      <div className="shell grid grid-cols-[minmax(0,1fr)] gap-x-20 gap-y-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,30rem)]">
        <div className="grid gap-3 lg:col-span-2"><h2 className="max-w-[20ch] text-section">{t.landing.pathTitle}</h2><p className="max-w-xl text-lead text-white/80">{t.landing.pathLead}</p></div>
        <div className="lg:col-start-2 lg:row-start-2"><div className="lg:sticky lg:top-28"><SampleRequest stage={stage} isPressed={isPressed} /></div></div>
        <ol ref={steps} className="grid gap-1 lg:col-start-1 lg:row-start-2 motion-safe:lg:pb-24">
          {t.landing.path.map(({ title, text }, index) => (
            <li key={index}>
              <button type="button" aria-pressed={stage === index} onClick={() => setStage({ stage: index, isPressed: true })} className="grid w-full gap-1 border-s-4 border-white/25 px-5 py-4 text-start text-white/75 transition-colors duration-300 hover:text-white aria-pressed:border-honey aria-pressed:text-white lg:min-h-28 lg:content-center motion-safe:lg:min-h-44">
                <span className="text-h3 font-semibold">{title}</span>
                <span>{text}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
