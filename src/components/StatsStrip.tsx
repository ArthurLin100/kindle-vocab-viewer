import type { StatusCounts } from './Sidebar';
import { useI18n } from '../i18n/LocaleContext';

interface StatsStripProps {
  counts: StatusCounts;
}

export function StatsStrip({ counts }: StatsStripProps) {
  const { t } = useI18n();

  return (
    <section className="grid grid-cols-3 gap-2.5 sm:gap-3">
      <div className="kv-surface border rounded-xl p-3 sm:p-3.5">
        <div className="text-xs kv-muted">{t.totalWords}</div>
        <div className="text-lg sm:text-xl font-bold mt-0.5 sm:mt-1 tabular-nums">
          {counts.all}
        </div>
      </div>
      <div className="kv-surface border rounded-xl p-3 sm:p-3.5">
        <div className="text-xs kv-muted flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
          <span>{t.statusLearning}</span>
        </div>
        <div className="text-lg sm:text-xl font-bold mt-0.5 sm:mt-1 tabular-nums">
          {counts.learning}
        </div>
      </div>
      <div className="kv-surface border rounded-xl p-3 sm:p-3.5">
        <div className="text-xs kv-muted flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
          <span>{t.statusMastered}</span>
        </div>
        <div className="text-lg sm:text-xl font-bold mt-0.5 sm:mt-1 tabular-nums">
          {counts.mastered}
        </div>
      </div>
    </section>
  );
}
