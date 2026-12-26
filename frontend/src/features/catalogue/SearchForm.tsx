import { useId, useState, type KeyboardEvent } from "react";
import { TopicTile } from "@/components/shared/TopicTile";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { useI18n } from "@/i18n/i18n";
import { useNavigate } from "@/lib/navigation";
import { useSuggestions } from "./useSuggestions";

type Props = { defaultValue?: string; label: string; isLarge?: boolean };

/** A search field with suggestions, following the ARIA combobox pattern. */
export function SearchForm({ defaultValue = "", label, isLarge = false }: Props) {
  const { t, pick } = useI18n();
  const navigate = useNavigate();
  const id = useId();
  const [text, setText] = useState(defaultValue);
  const [isOpen, setOpen] = useState(false);
  const [wasTouched, setTouched] = useState(false);
  const [active, setActive] = useState(-1);
  const suggestions = useSuggestions(text, wasTouched);
  const isListOpen = isOpen && suggestions.length > 0;

  // Another search arrived from outside (a link, the back button).
  const [shownDefault, setShownDefault] = useState(defaultValue);
  if (shownDefault !== defaultValue) { setShownDefault(defaultValue); setText(defaultValue); }

  const close = () => { setOpen(false); setActive(-1); };
  const openService = (slug: string) => { close(); void navigate(`/services/${slug}`, { viewTransition: true }); };
  const search = () => { close(); const q = text.trim(); void navigate(q ? `/services?q=${encodeURIComponent(q)}` : "/services"); };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Escape" && isListOpen) { event.preventDefault(); close(); }
    if (!isListOpen || (event.key !== "ArrowDown" && event.key !== "ArrowUp")) return;
    event.preventDefault();
    const step = event.key === "ArrowDown" ? 1 : -1;
    setActive((current) => (current + step + suggestions.length + (current < 0 && step < 0 ? 1 : 0)) % suggestions.length);
  };

  return (
    <form
      role="search"
      className="relative grid gap-2"
      onSubmit={(event) => { event.preventDefault(); if (isListOpen && active >= 0) openService(suggestions[active].slug); else search(); }}
      onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && close()}
    >
      <label htmlFor={`${id}-input`} className={isLarge ? "text-h4 font-semibold" : "font-semibold"}>{label}</label>
      <span className={`flex items-center gap-2 rounded-control border-2 border-ink bg-surface p-1.5 text-ink has-[input:focus-visible]:outline-3 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-(--focus) ${isLarge ? "sm:p-2" : ""}`}>
        <Icon name="search" className="ms-2 size-5 text-muted" />
        <input
          id={`${id}-input`} name="q" type="search" autoComplete="off" maxLength={80} value={text} placeholder={t.landing.searchPlaceholder}
          role="combobox" aria-expanded={isListOpen} aria-controls={`${id}-list`} aria-autocomplete="list" aria-activedescendant={isListOpen && active >= 0 ? `${id}-${active}` : undefined}
          onFocus={() => { setTouched(true); setOpen(true); }}
          onChange={(event) => { setText(event.target.value); setOpen(true); setActive(-1); }}
          onKeyDown={onKeyDown}
          className={`w-0 min-w-0 flex-1 bg-transparent focus-visible:outline-none placeholder:text-muted ${isLarge ? "min-h-12 text-lead" : "min-h-11"}`}
        />
        <Button type="submit" className={isLarge ? "min-h-12 max-sm:px-4" : "max-sm:px-4"}><Icon name="search" className="size-5 min-[26rem]:hidden" /><span className="max-[26rem]:sr-only">{t.landing.search}</span></Button>
      </span>
      <ul id={`${id}-list`} role="listbox" aria-label={t.services.suggestions} hidden={!isListOpen} className="absolute inset-x-0 top-full z-30 mt-1.5 max-h-[min(26rem,60vh)] overflow-y-auto rounded-control border border-line bg-surface p-1.5 text-ink shadow-float">
        {isListOpen && suggestions.map(({ id: serviceId, slug, name, category }, index) => (
          // The keyboard stays in the field, which points at the active option.
          <li key={serviceId} id={`${id}-${index}`} role="option" aria-selected={index === active} onPointerDown={(event) => event.preventDefault()} onClick={() => openService(slug)} onPointerMove={() => setActive(index)} className="flex min-h-13 cursor-pointer items-center gap-3 rounded-control px-3 py-2 aria-selected:bg-brand-soft">
            <TopicTile slug={category.slug} icon={category.icon} size="sm" />
            <span className="grid min-w-0"><span className="font-semibold">{pick(name)}</span><span className="text-small text-muted">{pick(category.name)}</span></span>
          </li>
        ))}
      </ul>
      <p role="status" className="sr-only">{isListOpen ? t.services.suggestionCount(suggestions.length) : ""}</p>
    </form>
  );
}
