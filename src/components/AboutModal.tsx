import { X } from 'lucide-react';
import { useI18n } from '../i18n/LocaleContext';

interface AboutModalProps {
  open: boolean;
  onClose: () => void;
}

export function AboutModal({ open, onClose }: AboutModalProps) {
  const { t } = useI18n();

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div
        className="absolute inset-0 bg-black/55 backdrop-blur-[1px]"
        onClick={onClose}
      />
      <div className="relative kv-surface border-t sm:border rounded-t-2xl sm:rounded-2xl w-full max-w-md p-5 sm:p-6 pb-safe space-y-4 shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b kv-border pb-3">
          <div>
            <h2 className="text-base font-bold">{t.aboutTitle}</h2>
            <p className="text-xs kv-muted mt-0.5">{t.appSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg border kv-border kv-muted hover:opacity-80"
            aria-label={t.close}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="text-xs sm:text-sm leading-relaxed space-y-2.5 kv-muted">
          <p>{t.aboutP1}</p>
          <p>{t.aboutP2}</p>
          <p>{t.aboutP3}</p>
        </div>

        <div className="flex justify-end pt-2 border-t kv-border">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-4 py-2 rounded-lg text-xs font-semibold kv-btn-primary hover:opacity-90 min-h-[38px] sm:min-h-0"
          >
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
}
