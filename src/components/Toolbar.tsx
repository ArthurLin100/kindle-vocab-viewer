import { LayoutGrid, Search, SlidersHorizontal, Table2, X } from 'lucide-react';
import type { SortOption, ViewMode } from '../types/vocab';
import { useI18n } from '../i18n/LocaleContext';

interface ToolbarProps {
  search: string;
  sort: SortOption;
  viewMode: ViewMode;
  activeDrawerFilterCount: number;
  onSearchChange: (value: string) => void;
  onSortChange: (value: SortOption) => void;
  onViewModeChange: (mode: ViewMode) => void;
  onOpenMobileDrawer: () => void;
}

export function Toolbar({
  search,
  sort,
  viewMode,
  activeDrawerFilterCount,
  onSearchChange,
  onSortChange,
  onViewModeChange,
  onOpenMobileDrawer,
}: ToolbarProps) {
  const { t } = useI18n();

  return (
    <section className="kv-surface border rounded-xl p-2.5 sm:p-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
      {/* Display controls (left on desktop, top row on mobile) */}
      <div className="flex items-center justify-between sm:justify-start gap-2 shrink-0">
        <button
          type="button"
          onClick={onOpenMobileDrawer}
          className={`lg:hidden inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg border text-xs min-h-[38px] shrink-0 whitespace-nowrap transition ${
            activeDrawerFilterCount > 0
              ? 'kv-nav-active border-current'
              : 'kv-border kv-muted'
          }`}
        >
          <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
          <span>{t.filterBtn}</span>
          {activeDrawerFilterCount > 0 && (
            <span className="px-1.5 py-0.2 rounded-full bg-current/15 font-semibold">
              {activeDrawerFilterCount}
            </span>
          )}
        </button>

        <select
          value={sort}
          onChange={(e) => onSortChange(e.target.value as SortOption)}
          className="kv-input px-2.5 py-2 sm:py-1.5 rounded-lg border text-xs min-h-[38px] sm:min-h-[34px] flex-1 sm:flex-none min-w-0 whitespace-nowrap"
          aria-label={t.sortLabel}
        >
          <option value="time-desc">{t.sortNewest}</option>
          <option value="time-asc">{t.sortOldest}</option>
          <option value="recent-flipped">{t.sortRecentFlipped}</option>
          <option value="count-desc">{t.sortMostLookups}</option>
          <option value="alpha-asc">{t.sortAlpha}</option>
        </select>

        <div className="inline-flex rounded-lg border kv-border p-0.5 kv-surface-2 shrink-0">
          <button
            type="button"
            onClick={() => onViewModeChange('card')}
            className={`px-2.5 sm:px-3 py-1.5 sm:py-1 rounded-md text-xs font-medium transition inline-flex items-center gap-1.5 min-h-[32px] sm:min-h-[28px] whitespace-nowrap ${
              viewMode === 'card' ? 'kv-surface shadow-sm' : 'kv-muted hover:opacity-80'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>{t.viewCards}</span>
          </button>
          <button
            type="button"
            onClick={() => onViewModeChange('table')}
            className={`px-2.5 sm:px-3 py-1.5 sm:py-1 rounded-md text-xs font-medium transition inline-flex items-center gap-1.5 min-h-[32px] sm:min-h-[28px] whitespace-nowrap ${
              viewMode === 'table' ? 'kv-surface shadow-sm' : 'kv-muted hover:opacity-80'
            }`}
          >
            <Table2 className="w-3.5 h-3.5" />
            <span>{t.viewTable}</span>
          </button>
        </div>
      </div>

      {/* Search input (far right on desktop; 16px on mobile prevents iOS Safari auto-zoom) */}
      <div className="relative w-full sm:w-64 md:w-80 sm:ml-auto">
        <Search className="w-4 h-4 kv-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={t.searchPlaceholder}
          className="kv-input w-full pl-9 pr-8 py-2 sm:py-1.5 rounded-lg border text-base sm:text-sm"
        />
        {search && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-1 kv-muted hover:opacity-80"
            aria-label={t.clearSearch}
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </section>
  );
}
