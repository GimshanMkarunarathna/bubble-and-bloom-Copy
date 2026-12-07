'use client';

import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { CheckCircle2, Info, XCircle } from 'lucide-react';

type ToastKind = 'success' | 'error' | 'info';
type Toast = { id: number; message: string; kind: ToastKind };

type ToastContextValue = {
  toast: (message: string, kind?: ToastKind) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const toast = useCallback((message: string, kind: ToastKind = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((current) => [...current, { id, message, kind }]);
    window.setTimeout(() => {
      setToasts((current) => current.filter((entry) => entry.id !== id));
    }, 4200);
  }, []);

  const value = useMemo(() => ({ toast }), [toast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed bottom-24 right-5 z-[100] flex w-[calc(100%-2.5rem)] max-w-sm flex-col gap-2 sm:bottom-28 sm:right-7">
        {toasts.map((entry) => (
          <div
            key={entry.id}
            role="status"
            className="pointer-events-auto flex items-start gap-3 rounded-2xl border border-white/80 bg-paper/90 px-4 py-3.5 text-sm shadow-lift backdrop-blur-xl animate-fade-up"
          >
            {entry.kind === 'success' && <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />}
            {entry.kind === 'error' && <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-700" />}
            {entry.kind === 'info' && <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold-ink" />}
            <p className="leading-relaxed text-ink-soft">{entry.message}</p>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used inside ToastProvider');
  return context;
}
