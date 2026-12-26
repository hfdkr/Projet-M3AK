import { useRef, useState, type ReactNode } from "react";
import { RequestPath } from "@/components/shared/RequestPath";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Icon } from "@/components/ui/Icon";
import { useI18n } from "@/i18n/i18n";
import type { RequestStatus } from "@/types/api";
import { useScrollEffects } from "./useScrollEffects";

const STAGES: RequestStatus[] = ["SUBMITTED", "IN_REVIEW", "APPROVED", "COMPLETED"];

/** The real tracking component, showing an example request. */
function SampleRequest({ stage, isPressed }: { stage: number; isPressed: boolean }) {
  const { t } = useI18n();
  const status = STAGES[stage];
  return (
    <div className="card grid gap-8 p-5 shadow-float sm:p-8">
      <div className="flex flex-wrap items-center gap-4">
        <span className="grid size-12 place-items-center rounded-control bg-brand-soft text-brand"><Icon name="registry" className="size-6" /></span>
        <span className="grid flex-1"><span className="text-small text-muted">{t.landing.sampleLabel}</span><span className="text-h4 font-bold">{t.landing.sampleTitle}</span></span>
        {/* Announced when a step is pressed, silent while scrolling. */}
        <span aria-live={isPressed ? "polite" : "off"}><StatusBadge status={status} /></span>
      </div>
      <RequestPath status={status} />
      <p className="min-h-18 border-t border-line pt-5 text-muted">{t.statusHelp[status]}</p>
    </div>
  );
}

/**
 * The one memorable thing on this page: a request that stays in view from the headline to its last
 * step. Scrolling moves it on large screens, pressing a step moves it everywhere.
 */
export function RequestStory({ children }: { children: ReactNode }) {
  const { t, lang } = useI18n();
  const [{ stage, isPressed }, setStage] = useState({ stage: 0, isPressed: false });
  const steps = useRef<HTMLOListElement>(null);
  useScrollEffects(steps, lang, (next) => setStage({ stage: next, isPressed: false }));


  return (
    <div className="shell grid grid-cols-[minmax(0,1fr)] gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,1fr)_28rem]">
      <div className="py-14 lg:flex lg:min-h-[calc(100svh-8rem)] lg:flex-col lg:justify-center lg:py-16 max-lg:pb-0">{children}</div>
      <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
        <div className="lg:sticky lg:top-24 lg:flex lg:min-h-[calc(100svh-8rem)] lg:flex-col lg:justify-center"><SampleRequest stage={stage} isPressed={isPressed} /></div>
      </div>
      <section className="grid content-start gap-8 pt-6 lg:pt-20 lg:pb-[16svh]">
        <div className="grid gap-3"><h2 className="text-h1">{t.landing.pathTitle}</h2><p className="max-w-xl text-lead text-muted">{t.landing.pathLead}</p></div>
        <ol ref={steps} className="grid gap-2 lg:gap-6">
          {t.landing.path.map(({ title, text }, index) => (
            <li key={index}>
              <button
                type="button"
                aria-pressed={stage === index}
                onClick={() => setStage({ stage: index, isPressed: true })}
                className="grid w-full gap-1 border-s-4 border-line px-5 py-4 text-start transition-colors duration-300 hover:border-brand aria-pressed:border-brand lg:min-h-40 lg:content-center"
              >
                <span className="text-h3 font-bold">{title}</span>
                <span className="text-muted">{text}</span>
              </button>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
