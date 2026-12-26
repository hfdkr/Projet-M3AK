import { createContext, use, useCallback, useEffect, useState, type ReactNode } from "react";

const DURATION_MS = 4_000;
const ToastContext = createContext<(message: string) => void>(() => undefined);

/** Short confirmations. Errors never go here: they stay next to what failed. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<{ id: number; message: string } | null>(null);
  const show = useCallback((message: string) => setToast({ id: Date.now(), message }), []);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), DURATION_MS);
    return () => clearTimeout(timer);
  }, [toast]);
  return (
    <ToastContext value={show}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-24 z-50 grid place-items-center px-4 md:bottom-8">
        {toast && <p key={toast.id} className="rounded-full bg-ink px-5 py-3 font-semibold text-canvas shadow-float">{toast.message}</p>}
      </div>
    </ToastContext>
  );
}

export const useToast = () => use(ToastContext);
