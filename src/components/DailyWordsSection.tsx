import { useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  RotateCw,
  Sparkles,
} from 'lucide-react';
import type {
  BookInfo,
  DisplayVocabWord,
  FlipHistory,
  WordStatus,
} from '../types/vocab';
import { getGoogleSearchUrl } from '../lib/highlight';
import {
  DAILY_BATCH_SIZE,
  getDaysAgo,
  getWordActivityTimestamp,
  MAX_DAILY_BONUS,
} from '../lib/dailyWords';
import { useI18n } from '../i18n/LocaleContext';
import { HighlightedText } from './HighlightedText';

const DAILY_OPEN_KEY = 'kindle-vocab-daily-open';

function getInitialDailyOpen(): boolean {
  try {
    const saved = localStorage.getItem(DAILY_OPEN_KEY);
    if (saved === 'false') return false;
    if (saved === 'true') return true;
  } catch {
    // ignore storage errors
  }
  return true;
}

interface DailyWordsSectionProps {
  words: DisplayVocabWord[];
  books: Record<string, BookInfo>;
  flipHistory: FlipHistory;
  flippedIds: Set<string>;
  bonusCount: number;
  hasMoreLearningWords: boolean;
  onToggleFlip: (id: string) => void;
  onChangeStatus: (id: string, status: WordStatus) => void;
  onStartBonusRound: () => void;
}

export function DailyWordsSection({
  words,
  books,
  flipHistory,
  flippedIds,
  bonusCount,
  hasMoreLearningWords,
  onToggleFlip,
  onChangeStatus,
  onStartBonusRound,
}: DailyWordsSectionProps) {
  const { t } = useI18n();
  const [expanded, setExpanded] = useState<boolean>(getInitialDailyOpen);

  const toggleExpanded = () => {
    setExpanded((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(DAILY_OPEN_KEY, String(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const doneCount = words.filter((w) => w.effectiveStatus === 'mastered').length;
  const totalInRound = words.length;
  const allDone = totalInRound > 0 && doneCount === totalInRound;
  const canStartBonus = bonusCount < MAX_DAILY_BONUS && hasMoreLearningWords;
  const totalMasteredInDaily = bonusCount * DAILY_BATCH_SIZE + doneCount;

  return (
    <section className="kv-surface border rounded-xl p-3.5 sm:p-4 space-y-3">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Sparkles
            className="w-4 h-4 shrink-0"
            style={{ color: 'var(--kv-chart-amber)' }}
            aria-hidden="true"
          />
          <h2 className="text-sm sm:text-base font-bold">{t.dailyTitle}</h2>
          {totalInRound > 0 && (
            <span
              className={`text-xs font-semibold px-2 py-0.5 rounded-full border tabular-nums ${
                allDone ? 'kv-pill-mastered' : 'kv-pill-learning'
              }`}
            >
              {doneCount} / {totalInRound}
            </span>
          )}
          <span className="text-xs kv-muted hidden sm:inline truncate">
            {bonusCount === 0
              ? t.dailySubtitleDefault
              : t.dailySubtitleBonus(bonusCount, MAX_DAILY_BONUS)}
          </span>
        </div>

        <button
          type="button"
          onClick={toggleExpanded}
          className="inline-flex items-center gap-1 text-xs font-medium kv-muted hover:opacity-80 transition shrink-0 py-0.5"
          aria-expanded={expanded}
        >
          <span>{expanded ? t.dailyCollapse : t.dailyExpand}</span>
          {expanded ? (
            <ChevronUp className="w-3.5 h-3.5" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5" />
          )}
        </button>
      </div>

      {/* Collapsible Body */}
      {expanded && (
        <div className="space-y-2.5">
          {totalInRound === 0 ? (
            <div className="rounded-xl border kv-pill-mastered p-5 text-center space-y-1.5">
              <div className="text-2xl" aria-hidden="true">
                🌟
              </div>
              <div className="text-sm font-bold">{t.dailyAllWordsMasteredTitle}</div>
              <p className="text-xs kv-muted">{t.dailyAllWordsMasteredSub}</p>
            </div>
          ) : allDone ? (
            <div className="rounded-xl border kv-pill-mastered p-5 sm:p-6 space-y-3">
              <div className="text-center space-y-2">
                <div className="text-2xl" aria-hidden="true">
                  {canStartBonus ? '🎉' : '🌟'}
                </div>
                <div className="space-y-1">
                  <div className="text-sm sm:text-base font-bold">
                    {canStartBonus
                      ? t.dailyRoundDoneTitle(totalInRound)
                      : t.dailyFinalDoneTitle(totalMasteredInDaily)}
                  </div>
                  <p className="text-xs kv-muted">
                    {canStartBonus
                      ? t.dailyRoundDoneSub(totalMasteredInDaily)
                      : t.dailyFinalDoneSub}
                  </p>
                </div>
              </div>
              {canStartBonus && (
                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={onStartBonusRound}
                    className="px-2.5 py-1 rounded-lg border kv-border kv-surface text-xs kv-muted hover:opacity-80 transition"
                  >
                    {t.dailyFiveMoreBtn}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <div className="flex md:grid md:grid-cols-2 lg:grid-cols-3 gap-3 overflow-x-auto md:overflow-visible snap-x snap-mandatory pb-1 md:pb-0 no-scrollbar -mx-1 px-1 md:mx-0 md:px-0">
                {words.map((item, idx) => {
                  const isMastered = item.effectiveStatus === 'mastered';
                  const isFlipped = flippedIds.has(item.id);
                  const latest = item.latestLookup;
                  const book = latest ? books[latest.bookKey] : undefined;
                  const searchUrl = getGoogleSearchUrl(item.word);
                  const daysAgo = getDaysAgo(
                    getWordActivityTimestamp(item, flipHistory)
                  );
                  const ageLabel =
                    daysAgo > 0 ? t.dailyDaysAgo(daysAgo) : t.dailyTodayTag;

                  const toggleMastered = () =>
                    onChangeStatus(item.id, isMastered ? 'learning' : 'mastered');

                  return (
                    <div
                      key={item.id}
                      className="flip-scene w-[82vw] max-w-[310px] md:w-auto md:max-w-none shrink-0 snap-start"
                    >
                      <article
                        onClick={() => onToggleFlip(item.id)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            onToggleFlip(item.id);
                          }
                        }}
                        aria-label={t.cardAriaLabel(item.word)}
                        className={`flip-card cursor-pointer select-none touch-manipulation min-h-[192px] focus:outline-none ${
                          isFlipped ? 'is-flipped' : ''
                        }`}
                      >
                        {/* FRONT */}
                        <div
                          className={`flip-face border rounded-xl p-4 flex flex-col justify-between gap-2.5 ${
                            isMastered ? 'kv-pill-mastered' : 'kv-surface-2'
                          }`}
                        >
                          <div className="space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-1.5 min-w-0">
                                <span
                                  className="text-lg font-bold tracking-tight truncate"
                                  style={{ color: 'var(--kv-text)' }}
                                >
                                  {item.word}
                                </span>
                                {item.lang && item.lang !== 'unknown' && (
                                  <span className="text-xs px-1.5 py-0.5 rounded kv-surface kv-muted uppercase font-mono shrink-0">
                                    {item.lang}
                                  </span>
                                )}
                              </div>
                              <span className="text-xs kv-muted shrink-0 tabular-nums">
                                <span className="md:hidden">
                                  {idx + 1}/{totalInRound} ·{' '}
                                </span>
                                {ageLabel}
                              </span>
                            </div>

                            <p
                              className="text-xs sm:text-sm leading-relaxed select-text"
                              style={{ color: 'var(--kv-text)' }}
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

                          <div
                            className="pt-2 border-t kv-border flex items-center justify-between gap-2"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <span className="text-xs kv-muted inline-flex items-center gap-1">
                              <span>{t.flipCue}</span>
                              <RotateCw className="w-3 h-3" />
                            </span>
                            <button
                              type="button"
                              onClick={toggleMastered}
                              className={`px-2.5 py-1 rounded-lg border text-xs font-semibold transition min-h-[30px] whitespace-nowrap ${
                                isMastered
                                  ? 'kv-pill-mastered'
                                  : 'kv-pill-learning hover:opacity-85'
                              }`}
                            >
                              {isMastered ? t.dailyMasteredDone : t.dailyMarkMastered}
                            </button>
                          </div>
                        </div>

                        {/* BACK */}
                        <div
                          className={`flip-face flip-face-back border rounded-xl p-4 flex flex-col justify-between gap-2.5 ${
                            isMastered ? 'kv-pill-mastered' : 'kv-surface-back'
                          }`}
                        >
                          <div className="space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className="text-sm font-bold truncate"
                                style={{ color: 'var(--kv-text)' }}
                              >
                                {item.word}
                              </span>
                              <span className="text-xs kv-muted shrink-0">
                                {t.flipBackCue}
                              </span>
                            </div>

                            <div className="text-xs kv-muted">
                              {item.stem && item.stem !== item.word
                                ? `${t.stemPrefix}${item.stem}`
                                : t.baseForm}
                            </div>

                            {book && (
                              <div className="text-xs kv-muted flex items-center gap-1.5 min-w-0">
                                <BookOpen className="w-3.5 h-3.5 shrink-0" />
                                <span className="truncate">{book.title}</span>
                              </div>
                            )}

                            <div className="pt-0.5">
                              <a
                                href={searchUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold kv-nav-active hover:opacity-85 transition"
                              >
                                <span>{t.searchOnGoogle(item.word)}</span>
                                <ExternalLink className="w-3 h-3 shrink-0" />
                              </a>
                            </div>
                          </div>

                          <div
                            className="pt-2 border-t kv-border flex justify-end"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              type="button"
                              onClick={toggleMastered}
                              className={`px-2.5 py-1 rounded-lg border text-xs font-semibold transition min-h-[30px] whitespace-nowrap ${
                                isMastered
                                  ? 'kv-pill-mastered'
                                  : 'kv-pill-learning hover:opacity-85'
                              }`}
                            >
                              {isMastered ? t.dailyMasteredDone : t.dailyMarkMastered}
                            </button>
                          </div>
                        </div>
                      </article>
                    </div>
                  );
                })}
              </div>

              <div className="md:hidden text-center text-xs kv-muted">
                {t.dailySwipeHint}
              </div>
            </>
          )}
        </div>
      )}
    </section>
  );
}
