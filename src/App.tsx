import { useCallback, useEffect, useMemo, useState } from 'react';
import { RefreshCw, X } from 'lucide-react';
import type {
  BookInfo,
  DailyWordsState,
  DisplayVocabWord,
  FlipHistory,
  ProgressHistory,
  SortOption,
  StatusFilter,
  StatusOverrides,
  ViewMode,
  VocabDataset,
  WordStatus,
} from './types/vocab';
import { parseKindleVocabDb } from './lib/sqlite';
import {
  clearSavedDataset,
  loadDailyWords,
  loadFlipHistory,
  loadProgressHistory,
  loadSavedDataset,
  loadStatusOverrides,
  saveDailyWords,
  saveDataset,
  saveFlipHistory,
  saveProgressHistory,
  saveStatusOverrides,
} from './lib/storage';
import {
  DAILY_BATCH_SIZE,
  MAX_DAILY_BONUS,
  pickDailyWordIds,
} from './lib/dailyWords';
import { formatLanguageLabel } from './lib/highlight';
import { useI18n } from './i18n/LocaleContext';
import { Header } from './components/Header';
import { Sidebar, type StatusCounts } from './components/Sidebar';
import { MobileStatusTabs } from './components/MobileStatusTabs';
import { ProgressDashboard } from './components/ProgressDashboard';
import { DailyWordsSection } from './components/DailyWordsSection';
import { Toolbar } from './components/Toolbar';
import { WordFlipCard } from './components/WordFlipCard';
import { WordTable } from './components/WordTable';
import { WelcomeUpload } from './components/WelcomeUpload';
import { UploadModal } from './components/UploadModal';
import { ExportAnkiModal } from './components/ExportAnkiModal';
import { Footer } from './components/Footer';
import { AboutModal } from './components/AboutModal';

const PAGE_SIZE = 48;
const THEME_STORAGE_KEY = 'kindle-vocab-theme';

function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function buildSampleProgressHistory(currentMastered: number, total: number): ProgressHistory {
  const history: ProgressHistory = {};
  const offsets = [6, 5, 4, 3, 2, 1, 0];
  const baseSteps = [34, 37, 40, 43, 46, 48, currentMastered];
  const now = new Date();
  offsets.forEach((daysAgo, idx) => {
    const dt = new Date(now);
    dt.setDate(now.getDate() - daysAgo);
    const key = getLocalDateKey(dt);
    const val = idx === offsets.length - 1 ? currentMastered : Math.min(baseSteps[idx], currentMastered);
    history[key] = {
      mastered: val,
      total,
      ...(daysAgo === 0 ? { baselineMastered: Math.min(50, currentMastered) } : {}),
    };
  });
  return history;
}

function getInitialDarkMode(): boolean {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark') return true;
    if (saved === 'light') return false;
  } catch {
    // ignore storage errors
  }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
}

export function App() {
  const { t } = useI18n();

  const [isDark, setIsDark] = useState<boolean>(getInitialDarkMode);
  const [initializing, setInitializing] = useState(true);
  const [dataset, setDataset] = useState<VocabDataset | null>(null);
  const [overrides, setOverrides] = useState<StatusOverrides>({});
  const [sampleOverrides, setSampleOverrides] = useState<StatusOverrides>({});
  const [progressHistory, setProgressHistory] = useState<ProgressHistory>({});
  const [flipHistory, setFlipHistory] = useState<FlipHistory>({});
  const [sampleFlipHistory, setSampleFlipHistory] = useState<FlipHistory>({});
  const [frozenFlipSnapshot, setFrozenFlipSnapshot] = useState<FlipHistory>({});
  const [hasPendingFlipReorder, setHasPendingFlipReorder] = useState(false);
  const [dailyWordsState, setDailyWordsState] = useState<DailyWordsState | null>(null);
  const [sampleDailyWordsState, setSampleDailyWordsState] = useState<DailyWordsState | null>(null);

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('learning');
  const [langFilter, setLangFilter] = useState<string>('all');
  const [bookFilter, setBookFilter] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<SortOption>('time-desc');
  const [viewMode, setViewMode] = useState<ViewMode>('card');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const [flippedIds, setFlippedIds] = useState<Set<string>>(() => new Set());
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [aboutModalOpen, setAboutModalOpen] = useState(false);

  const [isParsingFile, setIsParsingFile] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [isDark]);

  useEffect(() => {
    let cancelled = false;
    async function restore() {
      try {
        const [savedDb, savedOverrides, savedProgress, savedFlips, savedDaily] =
          await Promise.all([
            loadSavedDataset(),
            loadStatusOverrides(),
            loadProgressHistory(),
            loadFlipHistory(),
            loadDailyWords(),
          ]);
        if (cancelled) return;
        if (savedDb) setDataset(savedDb);
        setOverrides(savedOverrides);
        setProgressHistory(savedProgress);
        setFlipHistory(savedFlips);
        setFrozenFlipSnapshot(savedFlips);
        setDailyWordsState(savedDaily);
      } finally {
        if (!cancelled) setInitializing(false);
      }
    }
    restore();
    return () => {
      cancelled = true;
    };
  }, []);

  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [statusFilter, langFilter, bookFilter, search, sort, dataset]);

  const activeOverrides = dataset?.isSample ? sampleOverrides : overrides;
  const activeFlipHistory = dataset?.isSample ? sampleFlipHistory : flipHistory;
  const activeDailyState = dataset?.isSample ? sampleDailyWordsState : dailyWordsState;

  // Refresh the frozen flip-order snapshot whenever filters or dataset change
  useEffect(() => {
    if (sort === 'recent-flipped') {
      setFrozenFlipSnapshot(activeFlipHistory);
      setHasPendingFlipReorder(false);
    }
    // Intentionally exclude activeFlipHistory so flipping a card doesn't jump mid-review
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sort, statusFilter, langFilter, bookFilter, search, dataset]);

  const displayWords: DisplayVocabWord[] = useMemo(() => {
    if (!dataset) return [];
    return dataset.words.map((w) => {
      const override = activeOverrides[w.id];
      const latestLookup = w.lookups[0] ?? null;
      const latestTimestamp = latestLookup?.timestamp || w.timestamp || 0;
      return {
        ...w,
        effectiveStatus: override ?? w.originalStatus,
        hasOverride: override !== undefined,
        latestLookup,
        latestTimestamp,
        lookupCount: Math.max(w.lookups.length, 1),
      };
    });
  }, [dataset, activeOverrides]);

  // Ensure Today's Words state is initialized for today and automatically replaces any hidden/removed words
  useEffect(() => {
    if (initializing || !dataset) return;
    const todayKey = getLocalDateKey();
    const wordMap = new Map(displayWords.map((w) => [w.id, w]));

    const reconcile = (prev: DailyWordsState | null): DailyWordsState | null => {
      if (prev && prev.date === todayKey) {
        const skippedSet = new Set(prev.skippedIds ?? []);
        const keptSet = new Set<string>();
        const slots: Array<string | null> = prev.wordIds.map((id) => {
          const w = wordMap.get(id);
          if (w && w.effectiveStatus !== 'hidden') {
            keptSet.add(id);
            return id;
          }
          return null;
        });

        const missingSlots = slots.filter((s) => s === null).length;
        const shortCount = Math.max(0, DAILY_BATCH_SIZE - slots.length);
        const needMore = missingSlots + shortCount;

        let nextIds: string[];
        if (needMore > 0) {
          const excludeWithSkipped = new Set([...keptSet, ...skippedSet]);
          let fill = pickDailyWordIds(
            displayWords,
            activeFlipHistory,
            excludeWithSkipped,
            Date.now(),
            needMore
          );
          if (fill.length < needMore) {
            const fallbackExclude = new Set([...keptSet, ...fill]);
            const extra = pickDailyWordIds(
              displayWords,
              activeFlipHistory,
              fallbackExclude,
              Date.now(),
              needMore - fill.length
            );
            fill = [...fill, ...extra];
          }

          let fillIdx = 0;
          nextIds = [];
          for (const slot of slots) {
            if (slot !== null) {
              nextIds.push(slot);
            } else if (fillIdx < fill.length) {
              nextIds.push(fill[fillIdx++]);
            }
          }
          while (fillIdx < fill.length) {
            nextIds.push(fill[fillIdx++]);
          }
        } else {
          nextIds = slots.filter((s): s is string => s !== null);
        }

        const unchanged =
          nextIds.length === prev.wordIds.length &&
          nextIds.every((id, i) => id === prev.wordIds[i]);
        if (unchanged) return prev;

        return { ...prev, wordIds: nextIds };
      }

      const freshIds = pickDailyWordIds(
        displayWords,
        activeFlipHistory,
        new Set(),
        Date.now(),
        DAILY_BATCH_SIZE
      );
      return { date: todayKey, wordIds: freshIds, bonusCount: 0, skippedIds: [] };
    };

    if (dataset.isSample) {
      setSampleDailyWordsState((prev) => reconcile(prev));
    } else {
      setDailyWordsState((prev) => {
        const next = reconcile(prev);
        if (next && next !== prev) {
          void saveDailyWords(next);
        }
        return next;
      });
    }
    // Intentionally omit activeFlipHistory so flipping cards doesn't reshuffle today's batch
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initializing, dataset, displayWords]);

  const dailyWords: DisplayVocabWord[] = useMemo(() => {
    if (!activeDailyState) return [];
    const wordMap = new Map(displayWords.map((w) => [w.id, w]));
    return activeDailyState.wordIds
      .map((id) => wordMap.get(id))
      .filter((w): w is DisplayVocabWord => Boolean(w && w.effectiveStatus !== 'hidden'));
  }, [activeDailyState, displayWords]);

  const hasMoreLearningWordsForDaily = useMemo(() => {
    const currentSet = new Set(activeDailyState?.wordIds ?? []);
    return displayWords.some(
      (w) => w.effectiveStatus === 'learning' && !currentSet.has(w.id)
    );
  }, [displayWords, activeDailyState]);

  const handleSwapDailyWord = useCallback(
    (wordId: string) => {
      if (!dataset) return;
      const todayKey = getLocalDateKey();
      const current = dataset.isSample ? sampleDailyWordsState : dailyWordsState;
      if (!current || current.date !== todayKey) return;

      const idx = current.wordIds.indexOf(wordId);
      if (idx === -1) return;

      const prevSkipped = current.skippedIds ?? [];
      const nextSkippedSet = new Set([...prevSkipped, wordId]);
      const excludeWithSkipped = new Set([...current.wordIds, ...nextSkippedSet]);

      let picked = pickDailyWordIds(
        displayWords,
        activeFlipHistory,
        excludeWithSkipped,
        Date.now(),
        1
      );

      let nextSkipped = Array.from(nextSkippedSet);
      // If all other learning words were already swapped once today, cycle cleanly
      if (picked.length === 0) {
        picked = pickDailyWordIds(
          displayWords,
          activeFlipHistory,
          new Set(current.wordIds),
          Date.now(),
          1
        );
        nextSkipped = [wordId];
      }

      if (picked.length === 0) {
        showToast(t.dailyNoMoreToSwap);
        return;
      }

      const replacementId = picked[0];
      const nextWordIds = [...current.wordIds];
      nextWordIds[idx] = replacementId;

      const nextState: DailyWordsState = {
        ...current,
        wordIds: nextWordIds,
        skippedIds: nextSkipped,
      };

      setFlippedIds((prev) => {
        const copy = new Set(prev);
        copy.delete(replacementId);
        return copy;
      });

      if (dataset.isSample) {
        setSampleDailyWordsState(nextState);
      } else {
        setDailyWordsState(nextState);
        void saveDailyWords(nextState);
      }
    },
    [
      dataset,
      sampleDailyWordsState,
      dailyWordsState,
      displayWords,
      activeFlipHistory,
      showToast,
      t.dailyNoMoreToSwap,
    ]
  );

  const handleStartBonusRound = useCallback(() => {
    if (!dataset) return;
    const todayKey = getLocalDateKey();
    const current = dataset.isSample ? sampleDailyWordsState : dailyWordsState;
    const currentBonus = current?.date === todayKey ? current.bonusCount : 0;
    if (currentBonus >= MAX_DAILY_BONUS) return;

    const prevSkipped = current?.skippedIds ?? [];
    const excludeWithSkipped = new Set([...(current?.wordIds ?? []), ...prevSkipped]);
    let nextIds = pickDailyWordIds(
      displayWords,
      activeFlipHistory,
      excludeWithSkipped,
      Date.now(),
      DAILY_BATCH_SIZE
    );
    if (nextIds.length < DAILY_BATCH_SIZE) {
      const fallbackExclude = new Set([...(current?.wordIds ?? []), ...nextIds]);
      const extra = pickDailyWordIds(
        displayWords,
        activeFlipHistory,
        fallbackExclude,
        Date.now(),
        DAILY_BATCH_SIZE - nextIds.length
      );
      nextIds = [...nextIds, ...extra];
    }
    if (nextIds.length === 0) return;

    const nextState: DailyWordsState = {
      date: todayKey,
      wordIds: nextIds,
      bonusCount: currentBonus + 1,
      skippedIds: prevSkipped,
    };

    // Start newly drawn cards face-up
    setFlippedIds((prev) => {
      const copy = new Set(prev);
      nextIds.forEach((id) => copy.delete(id));
      return copy;
    });

    if (dataset.isSample) {
      setSampleDailyWordsState(nextState);
    } else {
      setDailyWordsState(nextState);
      void saveDailyWords(nextState);
    }
  }, [dataset, sampleDailyWordsState, dailyWordsState, displayWords, activeFlipHistory]);

  const statusCounts: StatusCounts = useMemo(() => {
    const c: StatusCounts = { learning: 0, mastered: 0, hidden: 0, all: 0 };
    for (const w of displayWords) {
      c[w.effectiveStatus]++;
      if (w.effectiveStatus !== 'hidden') c.all++;
    }
    return c;
  }, [displayWords]);

  // Automatically record/update today's mastery snapshot in IndexedDB for real datasets
  useEffect(() => {
    if (initializing || !dataset || dataset.isSample) return;
    const todayKey = getLocalDateKey();
    setProgressHistory((prev) => {
      const existing = prev[todayKey];
      if (
        existing &&
        existing.mastered === statusCounts.mastered &&
        existing.total === statusCounts.all
      ) {
        return prev;
      }
      const next: ProgressHistory = {
        ...prev,
        [todayKey]: {
          mastered: statusCounts.mastered,
          total: statusCounts.all,
          baselineMastered: existing?.baselineMastered ?? statusCounts.mastered,
        },
      };
      void saveProgressHistory(next);
      return next;
    });
  }, [initializing, dataset, statusCounts.mastered, statusCounts.all]);

  const activeProgressHistory: ProgressHistory = useMemo(() => {
    if (dataset?.isSample) {
      return buildSampleProgressHistory(statusCounts.mastered, statusCounts.all);
    }
    return progressHistory;
  }, [dataset?.isSample, progressHistory, statusCounts.mastered, statusCounts.all]);

  const todayDelta: number = useMemo(() => {
    const todayKey = getLocalDateKey();
    const earlierKeys = Object.keys(activeProgressHistory)
      .filter((k) => k < todayKey)
      .sort();
    if (earlierKeys.length > 0) {
      const prevEntry = activeProgressHistory[earlierKeys[earlierKeys.length - 1]];
      return Math.max(0, statusCounts.mastered - prevEntry.mastered);
    }
    const todayEntry = activeProgressHistory[todayKey];
    if (todayEntry?.baselineMastered !== undefined) {
      return Math.max(0, statusCounts.mastered - todayEntry.baselineMastered);
    }
    return 0;
  }, [activeProgressHistory, statusCounts.mastered]);

  // Scoped mastery counts for Donut chart (reacts to Book & Language filters)
  const scopedCounts = useMemo(() => {
    let learning = 0;
    let mastered = 0;
    for (const w of displayWords) {
      if (w.effectiveStatus === 'hidden') continue;
      if (langFilter !== 'all' && w.lang !== langFilter) continue;
      if (bookFilter !== 'all' && !w.lookups.some((l) => l.bookKey === bookFilter)) {
        continue;
      }
      if (w.effectiveStatus === 'mastered') mastered++;
      else learning++;
    }
    return { learning, mastered, total: learning + mastered };
  }, [displayWords, langFilter, bookFilter]);

  const languages: string[] = useMemo(() => {
    const set = new Set<string>();
    for (const w of displayWords) {
      if (w.lang && w.lang !== 'unknown') set.add(w.lang);
    }
    return Array.from(set).sort();
  }, [displayWords]);

  const booksWithCounts: Array<BookInfo & { wordCount: number }> = useMemo(() => {
    if (!dataset) return [];
    const countMap = new Map<string, number>();
    for (const w of displayWords) {
      if (w.effectiveStatus === 'hidden') continue;
      const seenBooks = new Set<string>();
      for (const l of w.lookups) {
        if (l.bookKey && !seenBooks.has(l.bookKey)) {
          seenBooks.add(l.bookKey);
          countMap.set(l.bookKey, (countMap.get(l.bookKey) ?? 0) + 1);
        }
      }
    }

    return Object.values(dataset.books)
      .map((b) => ({
        ...b,
        wordCount: countMap.get(b.id) ?? 0,
      }))
      .filter((b) => b.wordCount > 0)
      .sort((a, b) => b.wordCount - a.wordCount || a.title.localeCompare(b.title));
  }, [dataset, displayWords]);

  const filteredWords: DisplayVocabWord[] = useMemo(() => {
    const q = search.trim().toLowerCase();
    const books = dataset?.books ?? {};

    return displayWords
      .filter((w) => {
        if (statusFilter === 'all') {
          if (w.effectiveStatus === 'hidden') return false;
        } else if (w.effectiveStatus !== statusFilter) {
          return false;
        }

        if (langFilter !== 'all' && w.lang !== langFilter) return false;
        if (bookFilter !== 'all' && !w.lookups.some((l) => l.bookKey === bookFilter)) {
          return false;
        }

        if (q) {
          const bookTitles = w.lookups
            .map((l) => {
              const b = books[l.bookKey];
              return b ? `${b.title} ${b.authors}` : '';
            })
            .join(' ');
          const haystack = `${w.word} ${w.stem} ${w.lookups
            .map((l) => l.usage)
            .join(' ')} ${bookTitles}`.toLowerCase();
          if (!haystack.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sort === 'time-desc') return b.latestTimestamp - a.latestTimestamp;
        if (sort === 'time-asc') return a.latestTimestamp - b.latestTimestamp;
        if (sort === 'recent-flipped') {
          const fa = frozenFlipSnapshot[a.id] ?? 0;
          const fb = frozenFlipSnapshot[b.id] ?? 0;
          if (fa !== fb) return fb - fa;
          return b.latestTimestamp - a.latestTimestamp;
        }
        if (sort === 'count-desc') {
          return b.lookupCount - a.lookupCount || b.latestTimestamp - a.latestTimestamp;
        }
        return a.word.localeCompare(b.word);
      });
  }, [
    displayWords,
    dataset,
    statusFilter,
    langFilter,
    bookFilter,
    search,
    sort,
    frozenFlipSnapshot,
  ]);

  const visibleWords = useMemo(
    () => filteredWords.slice(0, visibleCount),
    [filteredWords, visibleCount]
  );

  const handleSelectFile = async (file: File) => {
    setIsParsingFile(true);
    setParseError(null);
    try {
      const buffer = await file.arrayBuffer();
      const parsed = await parseKindleVocabDb(buffer, file.name);
      await saveDataset(parsed);
      setDataset(parsed);
      setLangFilter('all');
      setBookFilter('all');
      setFlippedIds(new Set());
      setUploadModalOpen(false);
      showToast(t.toastLoaded(file.name, parsed.words.length));
    } catch (err) {
      const code = err instanceof Error ? err.message : '';
      if (code === 'ERR_INVALID_SQLITE') {
        setParseError(t.errInvalidSqlite);
      } else if (code === 'ERR_MISSING_WORDS_TABLE') {
        setParseError(t.errMissingWordsTable);
      } else {
        setParseError(t.errParseFailed);
      }
    } finally {
      setIsParsingFile(false);
    }
  };

  const handleLoadSample = async () => {
    setIsParsingFile(true);
    setParseError(null);
    try {
      const response = await fetch('./sample-vocab.db');
      if (!response.ok) {
        throw new Error('ERR_SAMPLE_FETCH');
      }
      const buffer = await response.arrayBuffer();
      const parsed = await parseKindleVocabDb(buffer, 'sample-vocab.db');
      setSampleOverrides({});
      setSampleFlipHistory({});
      setSampleDailyWordsState(null);
      setDataset({ ...parsed, isSample: true });
      setStatusFilter('learning');
      setLangFilter('all');
      setBookFilter('all');
      setFlippedIds(new Set());
      showToast(t.toastSampleLoaded);
    } catch {
      setParseError(t.errParseFailed);
    } finally {
      setIsParsingFile(false);
    }
  };

  const handleClearData = async () => {
    if (!dataset?.isSample) {
      await clearSavedDataset();
    }
    setDataset(null);
    setUploadModalOpen(false);
    setParseError(null);
    showToast(t.toastCleared);
  };

  const handleChangeStatus = useCallback(
    (wordId: string, nextStatus: WordStatus) => {
      if (dataset?.isSample) {
        setSampleOverrides((prev) => ({ ...prev, [wordId]: nextStatus }));
      } else {
        setOverrides((prev) => {
          const updated = { ...prev, [wordId]: nextStatus };
          void saveStatusOverrides(updated);
          return updated;
        });
      }
      const labels: Record<WordStatus, string> = {
        learning: t.statusLearning,
        mastered: t.statusMastered,
        hidden: t.statusHidden,
      };
      showToast(t.toastStatusUpdated(labels[nextStatus]));
    },
    [dataset?.isSample, showToast, t]
  );

  const handleResetStatus = useCallback(
    (wordId: string) => {
      if (dataset?.isSample) {
        setSampleOverrides((prev) => {
          const copy = { ...prev };
          delete copy[wordId];
          return copy;
        });
      } else {
        setOverrides((prev) => {
          const copy = { ...prev };
          delete copy[wordId];
          void saveStatusOverrides(copy);
          return copy;
        });
      }
      showToast(t.toastStatusReset);
    },
    [dataset?.isSample, showToast, t]
  );

  const handleToggleFlip = useCallback(
    (id: string) => {
      setFlippedIds((prev) => {
        const next = new Set(prev);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        return next;
      });

      const now = Date.now();
      if (dataset?.isSample) {
        setSampleFlipHistory((prev) => ({ ...prev, [id]: now }));
      } else {
        setFlipHistory((prev) => {
          const updated = { ...prev, [id]: now };
          void saveFlipHistory(updated);
          return updated;
        });
      }

      if (sort === 'recent-flipped') {
        setHasPendingFlipReorder(true);
      }
    },
    [dataset?.isSample, sort]
  );

  const handleSortChange = useCallback(
    (nextSort: SortOption) => {
      setSort(nextSort);
      if (nextSort === 'recent-flipped') {
        setFrozenFlipSnapshot(activeFlipHistory);
        setHasPendingFlipReorder(false);
      }
    },
    [activeFlipHistory]
  );

  const handleRefreshFlipOrder = useCallback(() => {
    setFrozenFlipSnapshot(activeFlipHistory);
    setHasPendingFlipReorder(false);
  }, [activeFlipHistory]);

  const allVisibleFlipped =
    visibleWords.length > 0 && visibleWords.every((w) => flippedIds.has(w.id));

  const handleToggleFlipAll = () => {
    setFlippedIds((prev) => {
      const next = new Set(prev);
      if (allVisibleFlipped) {
        visibleWords.forEach((w) => next.delete(w.id));
      } else {
        visibleWords.forEach((w) => next.add(w.id));
      }
      return next;
    });
  };

  const activeDrawerFilterCount =
    (langFilter !== 'all' ? 1 : 0) + (bookFilter !== 'all' ? 1 : 0);

  const activeBookTitle =
    bookFilter !== 'all' ? dataset?.books[bookFilter]?.title : undefined;

  const donutScopeLabel = useMemo(() => {
    const parts: string[] = [];
    if (activeBookTitle) parts.push(activeBookTitle);
    if (langFilter !== 'all') {
      parts.push(formatLanguageLabel(langFilter, t.langNames, t.unknownLang));
    }
    return parts.length > 0 ? parts.join(' · ') : undefined;
  }, [activeBookTitle, langFilter, t.langNames, t.unknownLang]);

  const displayFileName = dataset?.isSample
    ? t.sampleFileName
    : dataset?.fileName;

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        hasDataset={Boolean(dataset)}
        fileName={displayFileName}
        exportCount={filteredWords.length}
        isDark={isDark}
        onToggleTheme={() => setIsDark((d) => !d)}
        onOpenUpload={() => {
          setParseError(null);
          setUploadModalOpen(true);
        }}
        onOpenExport={() => setExportModalOpen(true)}
      />

      {initializing ? (
        <div className="flex-1 flex items-center justify-center p-8 text-sm kv-muted">
          {t.loading}
        </div>
      ) : !dataset ? (
        <WelcomeUpload
          isLoading={isParsingFile}
          error={parseError}
          onSelectFile={handleSelectFile}
          onLoadSample={handleLoadSample}
        />
      ) : (
        <div className="flex-1 flex min-w-0">
          <Sidebar
            statusFilter={statusFilter}
            langFilter={langFilter}
            bookFilter={bookFilter}
            counts={statusCounts}
            languages={languages}
            books={booksWithCounts}
            mobileOpen={mobileDrawerOpen}
            onCloseMobile={() => setMobileDrawerOpen(false)}
            onSelectStatus={setStatusFilter}
            onSelectLang={setLangFilter}
            onSelectBook={setBookFilter}
          />

          <main className="flex-1 min-w-0 p-3 sm:p-6 max-w-6xl mx-auto w-full space-y-3.5 sm:space-y-4">
            {/* Sample Mode Banner */}
            {dataset.isSample && (
              <div className="kv-surface-2 border kv-border rounded-xl px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="kv-muted">{t.sampleBannerText}</span>
                <button
                  type="button"
                  onClick={() => setUploadModalOpen(true)}
                  className="font-semibold underline"
                  style={{ color: 'var(--kv-accent-text)' }}
                >
                  {t.loadVocabDbBtn}
                </button>
              </div>
            )}

            {/* Mobile-only quick status strip */}
            <MobileStatusTabs
              statusFilter={statusFilter}
              counts={statusCounts}
              onSelectStatus={setStatusFilter}
            />

            {/* Progress Summary + Collapsible Donut & Trend Charts */}
            <ProgressDashboard
              overallCounts={statusCounts}
              scopedCounts={scopedCounts}
              scopeLabel={donutScopeLabel}
              progressHistory={activeProgressHistory}
              todayDelta={todayDelta}
            />

            {/* Collapsible Today's Words (5 learning cards, closest to 7 days ago first) */}
            <DailyWordsSection
              words={dailyWords}
              books={dataset.books}
              flipHistory={activeFlipHistory}
              flippedIds={flippedIds}
              bonusCount={activeDailyState?.bonusCount ?? 0}
              hasMoreLearningWords={hasMoreLearningWordsForDaily}
              onToggleFlip={handleToggleFlip}
              onChangeStatus={handleChangeStatus}
              onSwapWord={handleSwapDailyWord}
              onStartBonusRound={handleStartBonusRound}
            />

            {/* Search, Sort & View Mode */}
            <Toolbar
              search={search}
              sort={sort}
              viewMode={viewMode}
              activeDrawerFilterCount={activeDrawerFilterCount}
              onSearchChange={setSearch}
              onSortChange={handleSortChange}
              onViewModeChange={setViewMode}
              onOpenMobileDrawer={() => setMobileDrawerOpen(true)}
            />

            {/* Active filter chips & Flip-all helper */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs kv-muted px-0.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="tabular-nums">
                  {t.showingWords(filteredWords.length)}
                </span>
                {sort === 'recent-flipped' && hasPendingFlipReorder && (
                  <button
                    type="button"
                    onClick={handleRefreshFlipOrder}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full kv-nav-active text-xs hover:opacity-85 transition"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>{t.refreshFlipOrder}</span>
                  </button>
                )}
                {langFilter !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setLangFilter('all')}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full kv-nav-active text-xs"
                  >
                    <span>
                      {formatLanguageLabel(langFilter, t.langNames, t.unknownLang)}
                    </span>
                    <X className="w-3 h-3" />
                  </button>
                )}
                {activeBookTitle && (
                  <button
                    type="button"
                    onClick={() => setBookFilter('all')}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full kv-nav-active text-xs max-w-[200px]"
                  >
                    <span className="truncate">{activeBookTitle}</span>
                    <X className="w-3 h-3 shrink-0" />
                  </button>
                )}
              </div>

              {viewMode === 'card' && visibleWords.length > 0 && (
                <div className="flex items-center gap-3">
                  <span className="hidden sm:inline">{t.clickCardToFlip}</span>
                  <button
                    type="button"
                    onClick={handleToggleFlipAll}
                    className="underline hover:opacity-80"
                  >
                    {allVisibleFlipped ? t.flipAllToFront : t.flipAll}
                  </button>
                </div>
              )}
            </div>

            {/* Word List */}
            {filteredWords.length === 0 ? (
              <div className="kv-surface border rounded-xl p-10 text-center space-y-2">
                <div className="text-sm font-medium">{t.noMatchingWords}</div>
                <div className="text-xs kv-muted">{t.noMatchingHint}</div>
              </div>
            ) : viewMode === 'card' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4">
                {visibleWords.map((item) => (
                  <WordFlipCard
                    key={item.id}
                    item={item}
                    books={dataset.books}
                    isFlipped={flippedIds.has(item.id)}
                    onToggleFlip={() => handleToggleFlip(item.id)}
                    onChangeStatus={(st) => handleChangeStatus(item.id, st)}
                    onResetStatus={() => handleResetStatus(item.id)}
                  />
                ))}
              </div>
            ) : (
              <WordTable
                words={visibleWords}
                books={dataset.books}
                onChangeStatus={handleChangeStatus}
                onResetStatus={handleResetStatus}
              />
            )}

            {/* Progressive Load More */}
            {visibleWords.length < filteredWords.length && (
              <div className="flex justify-center pt-2">
                <button
                  type="button"
                  onClick={() => setVisibleCount((n) => n + PAGE_SIZE)}
                  className="px-5 py-2.5 rounded-xl border kv-border kv-surface text-xs sm:text-sm font-medium hover:opacity-85 transition min-h-[40px]"
                >
                  {t.loadMore(filteredWords.length - visibleWords.length)}
                </button>
              </div>
            )}
          </main>
        </div>
      )}

      <Footer onOpenAbout={() => setAboutModalOpen(true)} />

      {/* Modals */}
      <UploadModal
        open={uploadModalOpen}
        isLoading={isParsingFile}
        error={parseError}
        currentFileName={displayFileName}
        isSample={dataset?.isSample}
        onClose={() => setUploadModalOpen(false)}
        onSelectFile={handleSelectFile}
        onClearData={handleClearData}
      />

      <ExportAnkiModal
        open={exportModalOpen}
        words={filteredWords}
        books={dataset?.books ?? {}}
        onClose={() => setExportModalOpen(false)}
        onExportSuccess={showToast}
      />

      <AboutModal
        open={aboutModalOpen}
        onClose={() => setAboutModalOpen(false)}
      />

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 sm:left-auto sm:translate-x-0 sm:right-5 z-50 px-4 py-2.5 rounded-xl kv-surface border text-xs font-medium shadow-lg max-w-[90vw] text-center sm:text-left"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

export default App;
