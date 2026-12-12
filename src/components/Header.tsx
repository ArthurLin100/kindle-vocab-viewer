import { Download, Globe, Moon, Sun, Upload } from 'lucide-react';
import { useI18n } from '../i18n/LocaleContext';
import { UI_LOCALE_OPTIONS, type UiLocale } from '../i18n/translations';

interface HeaderProps {
  hasDataset: boolean;
  fileName?: string;
  exportCount: number;
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenUpload: () => void;
  onOpenExport: () => void;
}

export function Header({
  hasDataset,
  fileName,
  exportCount,
  isDark,
  onToggleTheme,
  onOpenUpload,
  onOpenExport,
}: HeaderProps) {
  const { locale, setLocale, t } = useI18n();

  return (
    <header className="kv-surface border-b sticky top-0 z-20 px-3 sm:px-6 h-14 flex items-center justify-between gap-2 sm:gap-3">
      <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center kv-btn-primary shrink-0 font-bold text-sm">
          K
        </div>
        <div className="min-w-0">
          <div className="font-semibold text-sm sm:text-base leading-tight truncate">
            {t.appName}
          </div>
          <div className="text-xs kv-muted truncate hidden sm:block">
            {t.appSubtitle}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        {hasDataset && (
          <>
            <button
              type="button"
              onClick={onOpenUpload}
              className="inline-flex items-center justify-center gap-1.5 px-2 sm:px-3 py-1.5 rounded-lg border kv-border text-xs kv-muted hover:opacity-80 transition min-h-[36px] min-w-[36px]"
              title={t.loadOrUpdateTooltip}
              aria-label={t.loadOrUpdateTooltip}
            >
              <Upload className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden md:inline max-w-[140px] truncate">
                {fileName || 'vocab.db'}
              </span>
              <span className="hidden sm:inline md:hidden">{t.load}</span>
            </button>

            <button
              type="button"
              onClick={onOpenExport}
              disabled={exportCount === 0}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-lg text-xs font-semibold kv-btn-primary hover:opacity-90 disabled:opacity-45 transition shadow-sm min-h-[36px]"
            >
              <Download className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">{t.exportAnki}</span>
              <span className="sm:hidden">{t.ankiShort}</span>
              <span className="px-1.5 py-0.5 rounded-full bg-black/15 text-xs tabular-nums">
                {exportCount}
              </span>
            </button>
          </>
        )}

        {/* UI Language Switcher */}
        <div className="relative inline-flex items-center">
          <Globe className="w-3.5 h-3.5 kv-muted absolute left-2 pointer-events-none hidden sm:block" />
          <select
            value={locale}
            onChange={(e) => setLocale(e.target.value as UiLocale)}
            aria-label={t.uiLanguage}
            title={t.uiLanguage}
            className="kv-input pl-2 sm:pl-7 pr-1.5 sm:pr-2 py-1.5 rounded-lg border text-xs min-h-[36px] cursor-pointer"
          >
            {UI_LOCALE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Theme Toggle */}
        <button
          type="button"
          onClick={onToggleTheme}
          className="inline-flex items-center justify-center gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-lg border kv-border text-xs hover:opacity-80 transition min-h-[36px] min-w-[36px]"
          title={isDark ? t.switchToLight : t.switchToDark}
          aria-label={isDark ? t.switchToLight : t.switchToDark}
        >
          {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          <span className="hidden md:inline">{isDark ? t.light : t.dark}</span>
        </button>
      </div>
    </header>
  );
}
