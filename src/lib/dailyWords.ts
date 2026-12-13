import type { DisplayVocabWord, FlipHistory } from '../types/vocab';

export const DAILY_BATCH_SIZE = 5;
export const MAX_DAILY_BONUS = 2;
const DAY_MS = 24 * 60 * 60 * 1000;
const SEVEN_DAYS_MS = 7 * DAY_MS;

export function getWordActivityTimestamp(
  word: DisplayVocabWord,
  flipHistory: FlipHistory
): number {
  return Math.max(flipHistory[word.id] ?? 0, word.latestTimestamp || 0);
}

/**
 * Selects up to `count` learning words for Today's Words:
 * 1. Priority tier: last flipped or added >= 7 days ago, ordered closest to 7 days ago first.
 * 2. Fallback tier (if fewer than `count`): within the last 7 days, also closest to 7 days ago first.
 */
export function pickDailyWordIds(
  words: DisplayVocabWord[],
  flipHistory: FlipHistory,
  excludeIds: Set<string> = new Set(),
  nowMs: number = Date.now(),
  count: number = DAILY_BATCH_SIZE
): string[] {
  const sevenDaysAgo = nowMs - SEVEN_DAYS_MS;

  const candidates = words.filter(
    (w) => w.effectiveStatus === 'learning' && !excludeIds.has(w.id)
  );

  const olderOrEqual7d: Array<{ id: string; activityTs: number }> = [];
  const within7d: Array<{ id: string; activityTs: number }> = [];

  for (const w of candidates) {
    const activityTs = getWordActivityTimestamp(w, flipHistory);
    if (activityTs <= sevenDaysAgo) {
      olderOrEqual7d.push({ id: w.id, activityTs });
    } else {
      within7d.push({ id: w.id, activityTs });
    }
  }

  // Closest to 7 days ago first:
  // - For >= 7 days ago (activityTs <= sevenDaysAgo): larger activityTs is closer to 7 days ago
  olderOrEqual7d.sort((a, b) => b.activityTs - a.activityTs);
  // - For < 7 days ago (activityTs > sevenDaysAgo): smaller activityTs is closer to 7 days ago
  within7d.sort((a, b) => a.activityTs - b.activityTs);

  return [...olderOrEqual7d, ...within7d].slice(0, count).map((item) => item.id);
}

export function getDaysAgo(timestampMs: number, nowMs: number = Date.now()): number {
  if (!timestampMs || timestampMs <= 0) return 0;
  return Math.max(0, Math.floor((nowMs - timestampMs) / DAY_MS));
}
