import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';

const ToastContext = createContext({
  toast: () => {},
});

const icons = {
  success: CheckCircle2,
  error: XCircle,
  warning: AlertTriangle,
  info: Info,
};

const toneStyles = {
  success: 'border-emerald-400/35 bg-emerald-950/90 text-emerald-100',
  error: 'border-rose-400/35 bg-rose-950/90 text-rose-100',
  warning: 'border-amber-400/35 bg-amber-950/90 text-amber-100',
  info: 'border-sky-400/35 bg-slate-900/95 text-slate-100',
};

const iconStyles = {
  success: 'text-emerald-400',
  error: 'text-rose-400',
  warning: 'text-amber-400',
  info: 'text-sky-400',
};

export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const idRef = useRef(0);

  const dismiss = useCallback((id) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const toast = useCallback(
    (message, type = 'info', duration = 3000) => {
      idRef.current += 1;
      const id = idRef.current;
      setItems((prev) => [...prev.slice(-3), { id, message, type }]);
      if (duration > 0) {
        window.setTimeout(() => dismiss(id), duration);
      }
    },
    [dismiss]
  );

  const value = useMemo(() => ({ toast, dismiss }), [toast, dismiss]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        className="pointer-events-none fixed bottom-4 right-4 left-4 sm:left-auto sm:w-full sm:max-w-sm z-[120] flex flex-col gap-2 pb-safe"
        aria-live="polite"
        aria-atomic="true"
      >
        {items.map((item) => {
          const Icon = icons[item.type] || Info;
          return (
            <div
              key={item.id}
              role="status"
              className={`pointer-events-auto flex items-start gap-2.5 rounded-xl border px-3.5 py-3 shadow-panel backdrop-blur-md animate-slide-up ${toneStyles[item.type] || toneStyles.info}`}
            >
              <Icon className={`h-4 w-4 mt-0.5 shrink-0 ${iconStyles[item.type] || iconStyles.info}`} />
              <p className="flex-1 text-xs sm:text-sm font-medium leading-snug">{item.message}</p>
              <button
                type="button"
                onClick={() => dismiss(item.id)}
                className="shrink-0 rounded-md p-0.5 opacity-70 hover:opacity-100 transition"
                aria-label="Dismiss notification"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
