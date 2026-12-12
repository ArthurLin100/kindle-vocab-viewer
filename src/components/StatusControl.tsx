import type { MouseEvent } from 'react';
import { RotateCcw } from 'lucide-react';
import type { WordStatus } from '../types/vocab';
import { useI18n } from '../i18n/LocaleContext';

interface StatusControlProps {
  status: WordStatus;
  hasOverride: boolean;
  onChange: (next: WordStatus) => void;
  onReset: () => void;
}

export function StatusControl({
  status,
  hasOverride,
  onChange,
  onReset,
}: StatusControlProps) {
  const { t } = useI18n();
  const stop = (e: MouseEvent) => e.stopPropagation();

  const options: { key: WordStatus; label: string; activeClass: string }[] = [
    { key: 'learning', label: t.statusLearning, activeClass: 'kv-pill-learning font-semibold' },
    { key: 'mastered', label: t.statusMastered, activeClass: 'kv-pill-mastered font-semibold' },
    { key: 'hidden', label: t.statusHideAction, activeClass: 'kv-pill-hidden font-semibold' },
  ];

  return (
    <div className="flex items-center gap-1 touch-manipulation" onClick={stop}>
      <div className="inline-flex rounded-lg border kv-border p-0.5 kv-surface-2">
        {options.map((opt) => (
          <button
            key={opt.key}
            type="button"
            onClick={() => onChange(opt.key)}
            className={`px-2 py-1 sm:py-0.5 rounded-md text-xs border border-transparent transition min-h-[30px] sm:min-h-[26px] whitespace-nowrap ${
              status === opt.key ? opt.activeClass : 'kv-muted hover:opacity-80'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
      {hasOverride && (
        <button
          type="button"
          onClick={onReset}
          className="p-1.5 rounded-md kv-muted hover:opacity-100 opacity-70 transition min-h-[30px] min-w-[30px] inline-flex items-center justify-center"
          title={t.resetDefaultTooltip}
          aria-label={t.resetDefaultTooltip}
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}
