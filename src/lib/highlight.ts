import type { UiLocale } from '../i18n/translations';

export function getGoogleSearchUrl(
  word: string,
  uiLocale: UiLocale = 'en',
  wordLang?: string
): string {
  const cleanWord = word.trim();
  const baseWordLang = (wordLang ?? '').toLowerCase().split('-')[0];

  let suffix = '';
  if (uiLocale === 'zh-TW') {
    suffix = baseWordLang === 'zh' ? '意思' : '中文';
  } else if (uiLocale === 'ja') {
    suffix = baseWordLang === 'ja' ? '意味' : '日本語';
  } else {
    suffix = baseWordLang === 'en' ? 'meaning' : 'English';
  }

  const query = suffix ? `${cleanWord} ${suffix}` : cleanWord;
  return `https://www.google.com/search?q=${encodeURIComponent(query)}`;
}

export function formatDate(timestamp: number): string {
  if (!timestamp || timestamp <= 0) return '—';
  const d = new Date(timestamp);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function formatLanguageLabel(
  lang: string,
  langNames?: Record<string, string>,
  unknownLabel = 'Unknown'
): string {
  const code = lang.toLowerCase().split('-')[0];
  if (langNames && langNames[code]) {
    return langNames[code];
  }
  return lang ? lang.toUpperCase() : unknownLabel;
}

export function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (ch) => {
    switch (ch) {
      case '&':
        return '&amp;';
      case '<':
        return '&lt;';
      case '>':
        return '&gt;';
      case '"':
        return '&quot;';
      case "'":
        return '&#39;';
      default:
        return ch;
    }
  });
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export interface TextSegment {
  text: string;
  highlighted: boolean;
}

/**
 * Splits a usage sentence into segments so the matched word (or stem fallback)
 * can be highlighted safely in React without dangerouslySetInnerHTML.
 */
export function splitHighlightedSegments(
  usage: string,
  word: string,
  stem?: string
): TextSegment[] {
  if (!usage) return [];

  const candidates = [word.trim(), stem?.trim()].filter(
    (v): v is string => Boolean(v && v.length > 0)
  );

  for (const target of candidates) {
    const regex = new RegExp(`(${escapeRegExp(target)})`, 'gi');
    if (regex.test(usage)) {
      const parts = usage.split(new RegExp(`(${escapeRegExp(target)})`, 'gi'));
      return parts
        .filter((part) => part.length > 0)
        .map((part) => ({
          text: part,
          highlighted: part.toLowerCase() === target.toLowerCase(),
        }));
    }
  }

  return [{ text: usage, highlighted: false }];
}

/**
 * Builds an HTML string with the target word wrapped in <mark class="hl">...</mark>
 * for Anki exports.
 */
export function buildHighlightedHtml(
  usage: string,
  word: string,
  stem?: string,
  tag: 'mark' | 'b' = 'mark'
): string {
  const segments = splitHighlightedSegments(usage, word, stem);
  return segments
    .map((seg) => {
      const safe = escapeHtml(seg.text);
      if (!seg.highlighted) return safe;
      return tag === 'mark' ? `<mark class="hl">${safe}</mark>` : `<b>${safe}</b>`;
    })
    .join('');
}
