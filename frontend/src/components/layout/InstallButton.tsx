import { useEffect, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { useI18n } from "@/i18n/i18n";

type InstallEvent = Event & { prompt: () => Promise<unknown> };

/** Shown only when the browser says the site can be installed, and it is not already. */
export function InstallButton() {
  const { t } = useI18n();
  const [offer, setOffer] = useState<InstallEvent | null>(null);
  useEffect(() => {
    const onOffer = (event: Event) => { event.preventDefault(); setOffer(event as InstallEvent); };
    const onInstalled = () => setOffer(null);
    window.addEventListener("beforeinstallprompt", onOffer);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onOffer);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);
  if (!offer) return null;
  return (
    <button type="button" onClick={() => void offer.prompt().finally(() => setOffer(null))} className="inline-flex min-h-11 w-fit items-center gap-2 rounded-control border border-white/50 px-4 font-semibold hover:bg-white/10">
      <Icon name="download" />{t.common.install}
    </button>
  );
}
