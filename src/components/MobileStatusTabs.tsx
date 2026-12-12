import type { StatusFilter } from '../types/vocab';
import type { StatusCounts } from './Sidebar';
import { useI18n } from '../i18n/LocaleContext';

interface MobileStatusTabsProps {
  statusFilter: StatusFilter;
  counts: StatusCounts;
  onSelectStatus: (status: StatusFilter) => void;
}

export function MobileStatusTabs({
  statusFilter,
  counts,
  onSelectStatus,
}: MobileStatusTabsProps) {
  const { t } = useI18n();

  const tabs: Array<{ key: StatusFilter; label: string; dot: string; count: number }> = [
    { key: 'learning', label: t.statusLearning, dot: 'bg-amber-500', count: counts.learning },
    { key: 'mastered', label: t.statusMastered, dot: 'bg-emerald-500', count: counts.mastered },
    { key: 'all', label: t.statusAll, dot: 'bg-blue-500', count: counts.all },
    { key: 'hidden', label: t.statusHidden, dot: 'bg-stone-400', count: counts.hidden },
  ];

  return (
    <div className="lg:hidden -mx-3 px-3 overflow-x-auto no-scrollbar">
      <div className="inline-flex items-center gap-1.5 py-0.5 min-w-full">
        {tabs.map((tab) => {
          const active = statusFilter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => onSelectStatus(tab.key)}
              className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-full border text-xs transition min-h-[36px] ${
                active
                  ? 'kv-nav-active border-current'
                  : 'kv-surface kv-border kv-muted'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${tab.dot}`} />
              <span>{tab.label}</span>
              <span className="tabular-nums opacity-75">{tab.count}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
