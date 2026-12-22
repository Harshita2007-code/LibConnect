import React from 'react';
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from 'lucide-react';
import { useLibrary } from '../context/LibraryContext';

export default function ToastContainer() {
  const { toasts, dismissToast } = useLibrary();

  if (!toasts || toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0"
    >
      {toasts.map((toast) => {
        const iconMap = {
          success: <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />,
          warning: <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />,
          error: <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />,
          info: <Info className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0" />,
        };

        const borderMap = {
          success: 'border-emerald-200 dark:border-emerald-800/70',
          warning: 'border-amber-200 dark:border-amber-800/70',
          error: 'border-rose-200 dark:border-rose-800/70',
          info: 'border-indigo-200 dark:border-indigo-800/70',
        };

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 p-3.5 rounded-xl bg-[#FAF8F4] dark:bg-slate-800 border ${
              borderMap[toast.type] || borderMap.info
            } shadow-lg shadow-slate-900/10 dark:shadow-black/40 transition-all duration-200`}
          >
            <div className="mt-0.5">{iconMap[toast.type] || iconMap.info}</div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {toast.title}
              </p>
              {toast.description && (
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
                  {toast.description}
                </p>
              )}
            </div>
            <button
              onClick={() => dismissToast(toast.id)}
              aria-label="Close notification"
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded-lg"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
