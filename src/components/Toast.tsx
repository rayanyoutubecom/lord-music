import React, { createContext, useContext, useState, useCallback } from 'react';
import { Icon } from './Icon';

interface ToastItem {
  id: number;
  message: string;
  tone: 'info' | 'success' | 'warning' | 'error';
}

interface ToastContextValue {
  notify: (message: string, tone?: ToastItem['tone']) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const notify = useCallback((message: string, tone: ToastItem['tone'] = 'info') => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev, { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3200);
  }, []);

  const iconForTone: Record<ToastItem['tone'], { name: string; color: string }> = {
    info: { name: 'info', color: 'text-on-primary-container' },
    success: { name: 'check_circle', color: 'text-success' },
    warning: { name: 'warning', color: 'text-warning' },
    error: { name: 'error', color: 'text-error' },
  };

  return (
    <ToastContext.Provider value={{ notify }}>
      {children}
      <div
        aria-live="polite"
        className="fixed bottom-24 end-4 z-[60] flex flex-col gap-2 max-w-sm w-[calc(100vw-2rem)] pointer-events-none"
      >
        {toasts.map((item) => {
          const meta = iconForTone[item.tone];
          return (
            <div
              key={item.id}
              className="pointer-events-auto bg-surface-container-high border border-outline rounded-lg px-4 py-3 flex items-center gap-3 shadow-lg"
            >
              <Icon name={meta.name} filled className={`text-title-md shrink-0 ${meta.color}`} />
              <p className="text-body-sm text-on-surface flex-1">{item.message}</p>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return ctx;
}
