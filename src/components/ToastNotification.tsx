import { CheckCircle2, X } from 'lucide-react';
import React, { useEffect } from 'react';
import { useAppStore } from '../store/useAppStore';

export const ToastNotification: React.FC = () => {
  const toastMessage = useAppStore((s) => s.toastMessage);
  const clearToast = useAppStore((s) => s.clearToast);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => clearToast(), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage, clearToast]);

  if (!toastMessage) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-20 right-4 z-50 flex items-center gap-2.5 max-w-sm rounded-xl bg-[#181818] text-white px-4 py-3 shadow-xl border border-[#FF651D]/40"
    >
      <CheckCircle2 className="w-4 h-4 text-[#FF651D] shrink-0" aria-hidden="true" />
      <p className="text-sm font-medium leading-snug">{toastMessage}</p>
      <button
        type="button"
        onClick={clearToast}
        className="ml-2 p-1 text-neutral-400 hover:text-white cursor-pointer"
        aria-label="Cerrar notificación"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};
