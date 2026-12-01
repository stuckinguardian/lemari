import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { ToastType, useToastStore } from '../../store/useToastStore';

const STYLE_BY_TYPE: Record<
  ToastType,
  { container: string; Icon: typeof CheckCircle2 }
> = {
  success: {
    container: 'bg-lemari-primary text-white border-lemari-primary-dark',
    Icon: CheckCircle2,
  },
  error: {
    container: 'bg-lemari-accent-dark text-white border-[#8E381F]',
    Icon: AlertCircle,
  },
  info: {
    container: 'bg-lemari-walnut text-white border-lemari-oak/40',
    Icon: Info,
  },
};

export function ToastContainer() {
  const toasts = useToastStore((s) => s.toasts);
  const dismissToast = useToastStore((s) => s.dismissToast);

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="fixed bottom-20 md:bottom-6 right-4 left-4 sm:left-auto sm:w-96 z-50 pointer-events-none space-y-2"
    >
      {toasts.map((toast) => {
        const { container, Icon } = STYLE_BY_TYPE[toast.type];
        return (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto rounded-2xl border shadow-lg px-4 py-3 flex items-start gap-3 text-xs sm:text-sm ${container}`}
          >
            <Icon className="w-4 h-4 sm:w-5 sm:h-5 shrink-0 mt-0.5" />
            <p className="flex-1 min-w-0 leading-snug font-medium">{toast.message}</p>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Tutup notifikasi"
              className="p-1 -m-1 rounded-lg hover:bg-white/15 transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
