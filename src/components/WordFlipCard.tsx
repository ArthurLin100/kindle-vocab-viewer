import { useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp, ExternalLink, RotateCw } from 'lucide-react';
import type { BookInfo, DisplayVocabWord, WordStatus } from '../types/vocab';
import { formatDate, getGoogleSearchUrl } from '../lib/highlight';
import { useI18n } from '../i18n/LocaleContext';
import { HighlightedText } from './HighlightedText';
import { StatusControl } from './StatusControl';

interface WordFlipCardProps {
  item: DisplayVocabWord;
  books: Record<string, BookInfo>;
  isFlipped: boolean;
  onToggleFlip: () => void;
  onChangeStatus: (status: WordStatus) => void;
  onResetStatus: () => void;
}

export function WordFlipCard({
  item,
  books,
  isFlipped,
  onToggleFlip,
  onChangeStatus,
  onResetStatus,
}: WordFlipCardProps) {
  const { locale, t } = useI18n();
  const [historyOpen, setHistoryOpen] = useState(false);

  const latest = item.latestLookup;
  const book = latest ? books[latest.bookKey] : undefined;
  const searchUrl = getGoogleSearchUrl(item.word, locale, item.lang);
  const olderLookups = item.lookups.slice(1);

  return (
    <div className="flip-scene">
      <article
        onClick={onToggleFlip}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onToggleFlip();
          }
        }}
        className={`flip-card cursor-pointer select-none touch-manipulation min-h-[215px] sm:min-h-[224px] focus:outline-none ${
          isFlipped ? 'is-flipped' : ''
        }`}
        aria-label={t.cardAriaLabel(item.word)}
      >
        {/* FRONT: Word + Latest Context Sentence */}
        <div className="flip-face kv-surface border rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-3">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <h3 className="text-xl font-bold tracking-tight break-words">
                  {item.word}
                </h3>
                {item.lang && item.lang !== 'unknown' && (
                  <span className="text-xs px-1.5 py-0.5 rounded kv-surface-2 kv-muted uppercase font-mono shrink-0">
                    {item.lang}
                  </span>
                )}
              </div>
              <span className="text-xs kv-muted inline-flex items-center gap-1 shrink-0">
                <span>{t.flipCue}</span>
                <RotateCw className="w-3 h-3" />
              </span>
            </div>

            <p
              className="text-sm leading-relaxed select-text"
              onClick={(e) => {
                const sel = window.getSelection()?.toString();
                if (sel) e.stopPropagation();
              }}
            >
              <HighlightedText
                usage={latest?.usage ?? ''}
                word={item.word}
                stem={item.stem}
              />
            </p>
          </div>

          <div className="pt-3 border-t kv-border flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs kv-muted tabular-nums">
              {t.lookupCountShort(item.lookupCount)} · {formatDate(item.latestTimestamp)}
            </span>
            <StatusControl
              status={item.effectiveStatus}
              hasOverride={item.hasOverride}
              onChange={onChangeStatus}
              onReset={onResetStatus}
            />
          </div>
        </div>

        {/* BACK: Google Search Link + Stem + Book + History */}
        <div className="flip-face flip-face-back kv-surface-back border rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-3">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <span className="text-base font-bold break-words">{item.word}</span>
                {item.stem && item.stem !== item.word ? (
                  <span className="text-xs px-1.5 py-0.5 rounded kv-surface-2 border kv-border kv-muted">
                    {t.stemPrefix}
                    {item.stem}
                  </span>
                ) : (
                  <span className="text-xs kv-muted">{t.baseForm}</span>
                )}
              </div>
              <span className="text-xs kv-muted shrink-0">{t.flipBackCue}</span>
            </div>

            <div>
              <a
                href={searchUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold kv-nav-active hover:opacity-85 transition min-h-[38px]"
              >
                <span>{t.searchOnGoogle(item.word)}</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              </a>
            </div>

            <div className="text-xs kv-muted space-y-1">
              {book && (
                <div className="flex items-start gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                  <span>
                    <span className="font-medium" style={{ color: 'var(--kv-text)' }}>
                      {book.title}
                    </span>
                    {book.authors ? ` — ${book.authors}` : ''}
                  </span>
                </div>
              )}
              <div className="tabular-nums">
                {t.lastLookupSummary(formatDate(item.latestTimestamp), item.lookupCount)}
              </div>
            </div>

            {olderLookups.length > 0 && (
              <div onClick={(e) => e.stopPropagation()}>
                <button
                  type="button"
                  onClick={() => setHistoryOpen((v) => !v)}
                  className="inline-flex items-center gap-1 text-xs kv-muted hover:underline py-1"
                >
                  <span>
                    {historyOpen
                      ? t.hidePrevSentences
                      : t.showMoreSentences(olderLookups.length)}
                  </span>
                  {historyOpen ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>
                {historyOpen && (
                  <div className="mt-2 space-y-2 pl-3 border-l-2 kv-border max-h-40 overflow-y-auto">
                    {olderLookups.map((l) => {
                      const b = books[l.bookKey];
                      return (
                        <div key={l.id} className="text-xs space-y-0.5">
                          <p className="leading-relaxed">
                            <HighlightedText
                              usage={l.usage}
                              word={item.word}
                              stem={item.stem}
                            />
                          </p>
                          <div className="kv-muted">
                            {b?.title ?? t.unknownBook} · {formatDate(l.timestamp)}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="pt-2.5 border-t kv-border flex items-center justify-end">
            <StatusControl
              status={item.effectiveStatus}
              hasOverride={item.hasOverride}
              onChange={onChangeStatus}
              onReset={onResetStatus}
            />
          </div>
        </div>
      </article>
    </div>
  );
}
