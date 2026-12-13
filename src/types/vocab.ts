export type WordStatus = 'learning' | 'mastered' | 'hidden';
export type StatusFilter = 'all' | WordStatus;
export type SortOption =
  | 'time-desc'
  | 'time-asc'
  | 'count-desc'
  | 'alpha-asc'
  | 'recent-flipped';
export type ViewMode = 'card' | 'table';
export type ExportFormat = 'apkg' | 'tsv';

export interface BookInfo {
  id: string;
  asin?: string;
  title: string;
  authors: string;
  lang: string;
}

export interface LookupEntry {
  id: string;
  bookKey: string;
  usage: string;
  timestamp: number;
  pos: string;
}

export interface RawVocabWord {
  id: string;
  word: string;
  stem: string;
  lang: string;
  /** Initial status from Kindle vocab.db WORDS.category (0 = learning, 100 = mastered) */
  originalStatus: 'learning' | 'mastered';
  timestamp: number;
  lookups: LookupEntry[];
}

export interface VocabDataset {
  fileName: string;
  loadedAt: number;
  isSample?: boolean;
  books: Record<string, BookInfo>;
  words: RawVocabWord[];
}

export type StatusOverrides = Record<string, WordStatus>;

export interface ProgressDayEntry {
  mastered: number;
  total: number;
  /** Recorded when today's snapshot is first initialized, used for Day-1 delta */
  baselineMastered?: number;
}

/** Map of local date string (YYYY-MM-DD) -> daily mastery snapshot */
export type ProgressHistory = Record<string, ProgressDayEntry>;

/** Map of word id -> last manually flipped timestamp (ms) */
export type FlipHistory = Record<string, number>;

export interface DailyWordsState {
  /** Local calendar date YYYY-MM-DD */
  date: string;
  /** Fixed word IDs selected for the current round (up to 5) */
  wordIds: string[];
  /** Number of bonus "5 more" rounds started today (max 2) */
  bonusCount: number;
  /** Word IDs manually swapped out today so they aren't immediately picked again */
  skippedIds?: string[];
}

export interface DisplayVocabWord extends RawVocabWord {
  /** Final resolved status: user override if present, otherwise vocab.db originalStatus */
  effectiveStatus: WordStatus;
  /** Whether the user has manually overridden the status (used internally for reset button) */
  hasOverride: boolean;
  latestLookup: LookupEntry | null;
  latestTimestamp: number;
  lookupCount: number;
}
