import { X } from 'lucide-react';
import type { BookInfo, StatusFilter } from '../types/vocab';
import { formatLanguageLabel } from '../lib/highlight';
import { useI18n } from '../i18n/LocaleContext';

export interface StatusCounts {
  learning: number;
  mastered: number;
  hidden: number;
  all: number;
}

interface SidebarProps {
  statusFilter: StatusFilter;
  langFilter: string;
  bookFilter: string;
  counts: StatusCounts;
  languages: string[];
  books: Array<BookInfo & { wordCount: number }>;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onSelectStatus: (status: StatusFilter) => void;
  onSelectLang: (lang: string) => void;
  onSelectBook: (bookId: string) => void;
}

export function Sidebar({
  statusFilter,
  langFilter,
  bookFilter,
  counts,
  languages,
  books,
  mobileOpen,
  onCloseMobile,
  onSelectStatus,
  onSelectLang,
  onSelectBook,
}: SidebarProps) {
  const { t } = useI18n();

  const statusItems: Array<{
    key: StatusFilter;
    label: string;
    dot: string;
    count: number;
  }> = [
    { key: 'learning', label: t.statusLearning, dot: 'bg-amber-500', count: counts.learning },
    { key: 'mastered', label: t.statusMastered, dot: 'bg-emerald-500', count: counts.mastered },
    { key: 'all', label: t.statusAllActive, dot: 'bg-blue-500', count: counts.all },
    { key: 'hidden', label: t.statusHidden, dot: 'bg-stone-400', count: counts.hidden },
  ];

  const renderContent = (isMobile: boolean) => (
    <div className="flex flex-col gap-6">
      <div>
        <div className="text-xs font-semibold kv-muted uppercase tracking-wider mb-2 px-2">
          {t.sectionStatus}
        </div>
        <nav className="space-y-1 text-xs">
          {statusItems.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => {
                onSelectStatus(item.key);
                if (isMobile) onCloseMobile();
              }}
              className={`w-full flex items-center justify-between px-2.5 py-2.5 sm:py-2 rounded-lg transition ${
                statusFilter === item.key ? 'kv-nav-active' : 'hover:opacity-80'
              }`}
            >
              <span className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${item.dot}`} />
                <span>{item.label}</span>
              </span>
              <span className="tabular-nums opacity-75">{item.count}</span>
            </button>
          ))}
        </nav>
      </div>

      {languages.length > 0 && (
        <div>
          <div className="text-xs font-semibold kv-muted uppercase tracking-wider mb-2 px-2">
            {t.sectionLanguage}
          </div>
          <div className="flex flex-wrap gap-1.5 px-1">
            <button
              type="button"
              onClick={() => {
                onSelectLang('all');
                if (isMobile) onCloseMobile();
              }}
              className={`px-3 py-1.5 sm:px-2.5 sm:py-1 rounded-full border text-xs transition ${
                langFilter === 'all'
                  ? 'kv-nav-active border-current'
                  : 'kv-border kv-muted hover:opacity-80'
              }`}
            >
              {t.allLanguages}
            </button>
            {languages.map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => {
                  onSelectLang(lang);
                  if (isMobile) onCloseMobile();
                }}
                className={`px-3 py-1.5 sm:px-2.5 sm:py-1 rounded-full border text-xs transition ${
                  langFilter === lang
                    ? 'kv-nav-active border-current'
                    : 'kv-border kv-muted hover:opacity-80'
                }`}
              >
                {formatLanguageLabel(lang, t.langNames, t.unknownLang)}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="min-h-0">
        <div className="text-xs font-semibold kv-muted uppercase tracking-wider mb-2 px-2">
          {t.sectionBooks(books.length)}
        </div>
        <nav className="space-y-1 text-xs">
          <button
            type="button"
            onClick={() => {
              onSelectBook('all');
              if (isMobile) onCloseMobile();
            }}
            className={`w-full flex items-center justify-between px-2.5 py-2.5 sm:py-2 rounded-lg transition ${
              bookFilter === 'all' ? 'kv-nav-active' : 'hover:opacity-80'
            }`}
          >
            <span className="truncate">{t.allBooks}</span>
            <span className="tabular-nums opacity-75">{counts.all}</span>
          </button>
          {books.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => {
                onSelectBook(b.id);
                if (isMobile) onCloseMobile();
              }}
              className={`w-full flex items-center justify-between gap-2 px-2.5 py-2.5 sm:py-2 rounded-lg transition text-left ${
                bookFilter === b.id ? 'kv-nav-active' : 'hover:opacity-80'
              }`}
            >
              <div className="min-w-0">
                <div className="truncate">{b.title}</div>
                {b.authors && (
                  <div className="text-xs opacity-65 truncate">{b.authors}</div>
                )}
              </div>
              <span className="tabular-nums opacity-75 shrink-0">{b.wordCount}</span>
            </button>
          ))}
        </nav>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:flex lg:flex-col w-64 shrink-0 kv-sidebar border-r p-4 overflow-y-auto">
        {renderContent(false)}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-[1px]"
            onClick={onCloseMobile}
          />
          <div className="relative w-80 max-w-[86vw] h-full kv-sidebar border-r p-4 flex flex-col gap-4 overflow-y-auto pb-safe shadow-2xl">
            <div className="flex items-center justify-between border-b kv-border pb-3">
              <span className="font-semibold text-sm">{t.filtersTitle}</span>
              <button
                type="button"
                onClick={onCloseMobile}
                className="p-1.5 rounded-lg border kv-border kv-muted"
                aria-label={t.close}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {renderContent(true)}
          </div>
        </div>
      )}
    </>
  );
}
