import { useId, useState, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { useI18n } from "@/i18n/i18n";
import { Icon } from "./Icon";

const CONTROL =
  "w-full min-h-12 rounded-control border bg-surface px-3.5 py-2.5 text-body text-ink transition placeholder:text-muted hover:border-brand disabled:bg-sunken disabled:text-muted";
const controlClass = (error?: string, extra = "") => `${CONTROL} ${error ? "border-danger" : "border-line-strong"} ${extra}`;

type Shared = { label: string; name: string; hint?: ReactNode; error?: string; optional?: boolean };

function useField({ hint, error }: Shared) {
  const id = useId();
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  return { id, aria: { id, "aria-invalid": error ? true : undefined, "aria-describedby": describedBy } };
}

function Frame({ id, field, children }: { id: string; field: Shared; children: ReactNode }) {
  const { t } = useI18n();
  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="font-semibold">
        {field.label} {field.optional && <span className="font-normal text-muted">({t.common.optional})</span>}
      </label>
      {field.hint && <p id={`${id}-hint`} className="text-small text-muted">{field.hint}</p>}
      {children}
      {field.error && (
        <p id={`${id}-error`} className="flex items-start gap-1.5 text-small font-semibold text-danger">
          <Icon name="alert" className="mt-0.5 size-4" />
          {field.error}
        </p>
      )}
    </div>
  );
}

export function Input({ label, hint, error, optional, className, ...rest }: Shared & InputHTMLAttributes<HTMLInputElement>) {
  const field = { label, hint, error, optional, name: rest.name };
  const { id, aria } = useField(field);
  return (
    <Frame id={id} field={field}>
      <input className={controlClass(error, className)} {...aria} {...rest} />
    </Frame>
  );
}

export function PasswordInput({ label, hint, error, ...rest }: Shared & InputHTMLAttributes<HTMLInputElement>) {
  const { t } = useI18n();
  const [isVisible, setVisible] = useState(false);
  const field = { label, hint, error, name: rest.name };
  const { id, aria } = useField(field);
  return (
    <Frame id={id} field={field}>
      <span className="relative">
        <input type={isVisible ? "text" : "password"} dir="ltr" className={controlClass(error, "pe-13")} {...aria} {...rest} />
        <button
          type="button"
          aria-label={isVisible ? t.auth.hidePassword : t.auth.showPassword}
          aria-pressed={isVisible}
          onClick={() => setVisible(!isVisible)}
          className="absolute inset-y-0 end-0 grid w-12 place-items-center text-muted hover:text-brand"
        >
          <Icon name="eye" />
        </button>
      </span>
    </Frame>
  );
}

export function Textarea({ label, hint, error, optional, className, ...rest }: Shared & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const field = { label, hint, error, optional, name: rest.name };
  const { id, aria } = useField(field);
  return (
    <Frame id={id} field={field}>
      <textarea rows={5} className={controlClass(error, className)} {...aria} {...rest} />
    </Frame>
  );
}

export function Select({ label, hint, error, optional, className, children, ...rest }: Shared & SelectHTMLAttributes<HTMLSelectElement>) {
  const field = { label, hint, error, optional, name: rest.name };
  const { id, aria } = useField(field);
  return (
    <Frame id={id} field={field}>
      <select className={controlClass(error, className)} {...aria} {...rest}>
        {children}
      </select>
    </Frame>
  );
}

export function Checkbox({ label, ...rest }: { label: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="flex min-h-11 items-center gap-3 font-semibold">
      <input type="checkbox" className="size-5 accent-brand" {...rest} />
      {label}
    </label>
  );
}
