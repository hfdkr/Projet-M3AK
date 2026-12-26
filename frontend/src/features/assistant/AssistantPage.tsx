import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Feedback";
import { Icon } from "@/components/ui/Icon";
import { Khatam } from "@/components/ui/Khatam";
import { PageHeader } from "@/components/ui/PageHeader";
import { useI18n } from "@/i18n/i18n";
import { api } from "@/lib/api";
import { Link } from "@/lib/navigation";
import type { Localized } from "@/types/api";
import { useErrorText } from "@/lib/errors";
import { useAction } from "@/lib/useAction";

type Turn = { question: string; answer: string; mode: "ai" | "offline"; services: { slug: string; name: Localized }[] };
const HISTORY_TURNS = 5;
const QUESTION_MAX = 500;

function Question({ text }: { text: string }) {
  const { t } = useI18n();
  return <p dir="auto" className="max-w-[85%] justify-self-end rounded-card bg-brand px-4 py-3 text-on-brand"><span className="sr-only">{t.assistant.you}: </span>{text}</p>;
}

/** The conversation lives in this component only. Leaving the page deletes it. */
export default function AssistantPage() {
  const { t, lang, pick } = useI18n();
  const errorText = useErrorText();
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const end = useRef<HTMLDivElement>(null);
  const ask = useAction({
    mutationFn: (question: string) =>
      api.post<Pick<Turn, "answer" | "mode" | "services">>("/assistant", { question, lang, history: turns.slice(-HISTORY_TURNS).map(({ question: q, answer }) => ({ question: q, answer })) }),
    onSuccess: (reply, question) => {
      setTurns((current) => [...current, { question, ...reply }]);
      setDraft("");
    },
  });
  const pendingQuestion = ask.isPending ? ask.variables : null;

  useEffect(() => {
    if (turns.length > 0 || pendingQuestion) end.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [turns.length, pendingQuestion]);

  const submit = (question: string) => question.trim() && !ask.isPending && ask.mutate(question.trim());

  return (
    <div className="shell page max-w-3xl">
      <PageHeader title={t.assistant.title} lead={t.assistant.lead} action={turns.length > 0 && <Button variant="quiet" onClick={() => { setTurns([]); ask.reset(); }}>{t.assistant.clear}</Button>} />
      <div aria-live="polite" className="grid gap-4">
        {turns.map(({ question, answer, mode, services }, index) => (
          <div key={index} className="grid gap-4">
            <Question text={question} />
            <div className="flex gap-3">
              <Khatam className="size-9 text-brand"><Icon name="chat" className="size-4 text-on-brand" /></Khatam>
              <div className="card max-w-[85%] px-4 py-3">
                <p dir="auto" className="whitespace-pre-line">{answer}</p>
                {services.length > 0 && <ul className="mt-3 border-t border-line pt-2">{services.map(({ slug, name }) => <li key={slug}><Link to={`/services/${slug}`} viewTransition className="text-link inline-flex min-h-11 items-center">{pick(name)}</Link></li>)}</ul>}
                {mode === "offline" && <p className="mt-2 text-caption text-muted">{t.assistant.builtIn}</p>}
              </div>
            </div>
          </div>
        ))}
        {pendingQuestion && <><Question text={pendingQuestion} /><p className="text-muted">{t.assistant.thinking}</p></>}
        <div ref={end} />
      </div>
      {turns.length === 0 && !ask.isPending && (
        <section className="grid gap-3">
          <h2>{t.assistant.empty}</h2>
          <div className="flex flex-wrap gap-2">{t.assistant.suggestions.map((text) => <Button key={text} variant="secondary" onClick={() => submit(text)}>{text}</Button>)}</div>
        </section>
      )}
      {ask.error && <Alert tone="danger">{errorText(ask.error)}</Alert>}
      <form onSubmit={(event) => { event.preventDefault(); submit(draft); }} className="grid gap-2">
        <label htmlFor="question" className="font-semibold">{t.assistant.label}</label>
        <span className="flex gap-2 rounded-card border border-line-strong bg-surface p-1.5 has-[input:focus-visible]:outline-3 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-(--focus)">
          <input id="question" dir="auto" autoComplete="off" maxLength={QUESTION_MAX} value={draft} onChange={(event) => setDraft(event.target.value)} placeholder={t.assistant.placeholder} className="min-h-11 w-0 min-w-0 flex-1 bg-transparent px-3 focus-visible:outline-none placeholder:text-muted" />
          <Button type="submit" disabled={!draft.trim() || ask.isPending}>{t.assistant.send}</Button>
        </span>
        <p className="text-small text-muted">{t.assistant.note}</p>
      </form>
    </div>
  );
}
