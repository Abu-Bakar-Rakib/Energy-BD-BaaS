import React, { createContext, useCallback, useContext, useState } from 'react';
import { Check, AlertCircle, X } from 'lucide-react';

interface ToastItem {
  id: number;
  type: 'success' | 'error';
  message: string;
}

interface ToastContextValue {
  showToast: (message: string, type?: 'success' | 'error') => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="fixed bottom-4 right-4 left-4 sm:left-auto sm:w-96 z-50 flex flex-col gap-2 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            role="status"
            className={`pointer-events-auto flex items-center justify-between gap-3 px-4 py-3 rounded-xl border shadow-[0_8px_24px_rgba(0,0,0,0.08)] text-sm font-medium ${
              t.type === 'success'
                ? 'bg-[#0F3D2E] text-white border-[#08241B]'
                : 'bg-[#FEF2F2] text-[#991B1B] border-[#DC2626]/25'
            }`}
          >
            <span className="flex items-center gap-2 min-w-0">
              {t.type === 'success' ? (
                <Check className="w-4 h-4 text-[#A3E635] shrink-0" strokeWidth={1.75} />
              ) : (
                <AlertCircle className="w-4 h-4 text-[#DC2626] shrink-0" strokeWidth={1.75} />
              )}
              <span className="truncate">{t.message}</span>
            </span>
            <button
              type="button"
              onClick={() => dismiss(t.id)}
              className="p-1 rounded hover:bg-white/10 shrink-0"
              aria-label="Close notification"
            >
              <X className="w-3.5 h-3.5" strokeWidth={1.5} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside ToastProvider');
  return ctx;
}
