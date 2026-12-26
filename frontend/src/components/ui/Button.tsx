import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Link, type LinkProps } from "@/lib/navigation";

const BASE =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-control px-5 py-2.5 text-center font-semibold transition duration-150 active:scale-[0.98] disabled:opacity-60 disabled:active:scale-100";
const VARIANTS = {
  primary: "bg-brand text-on-brand hover:bg-brand-strong",
  secondary: "border border-line-strong bg-surface text-ink hover:border-brand hover:text-brand",
  quiet: "text-brand hover:bg-brand-soft",
  danger: "border border-danger bg-surface text-danger hover:bg-danger-soft",
};
export type ButtonVariant = keyof typeof VARIANTS;

export const buttonClass = (variant: ButtonVariant = "primary", className = "") => `${BASE} ${VARIANTS[variant]} ${className}`;

export function Spinner() {
  return <span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-current border-e-transparent" />;
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  /** While set, the button shows this text and ignores presses. */
  pendingText?: string | false;
  children: ReactNode;
};

export function Button({ variant, pendingText, className, children, type = "button", disabled, ...rest }: ButtonProps) {
  return (
    <button type={type} className={buttonClass(variant, className)} disabled={disabled || Boolean(pendingText)} {...rest}>
      {pendingText ? <><Spinner />{pendingText}</> : children}
    </button>
  );
}

export function ButtonLink({ variant, className, ...rest }: LinkProps & { variant?: ButtonVariant; className?: string }) {
  return <Link viewTransition className={buttonClass(variant, className)} {...rest} />;
}
