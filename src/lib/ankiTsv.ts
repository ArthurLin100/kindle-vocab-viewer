import type { BookInfo, DisplayVocabWord } from '../types/vocab';
import type { TranslationStrings, UiLocale } from '../i18n/translations';
import { buildHighlightedHtml, escapeHtml, getGoogleSearchUrl } from './highlight';

function sanitizeTag(raw: string): string {
  return raw
    .trim()
    .replace(/\s+/g, '_')
    .replace(/[^\p{L}\p{N}_:-]/gu, '')
    .slice(0, 60);
}

export function buildCardTags(
  item: DisplayVocabWord,
  books: Record<string, BookInfo>
): string[] {
  const tags = ['kindle'];
  if (item.lang && item.lang !== 'unknown') {
    tags.push(`lang::${sanitizeTag(item.lang)}`);
  }
  const book = item.latestLookup ? books[item.latestLookup.bookKey] : undefined;
  if (book?.title) {
    const cleanTitle = sanitizeTag(book.title);
    if (cleanTitle) tags.push(`book::${cleanTitle}`);
  }
  return tags;
}

export function formatBookSource(
  item: DisplayVocabWord,
  books: Record<string, BookInfo>
): string {
  const book = item.latestLookup ? books[item.latestLookup.bookKey] : undefined;
  if (!book) return '';
  return book.authors ? `${book.title} — ${book.authors}` : book.title;
}

function cleanTsvCell(value: string): string {
  return value.replace(/\t/g, ' ').replace(/\r?\n/g, '<br>');
}

/**
 * Generates an Anki-ready UTF-8 TSV file (with Anki 2.1 header directives).
 * Columns:
 * 1. Front (Word + Latest Context Sentence HTML)
 * 2. Back (Stem + Book Source + Google Search Link HTML)
 * 3. Tags
 */
export function generateAnkiTsv(
  words: DisplayVocabWord[],
  books: Record<string, BookInfo>,
  t: TranslationStrings,
  uiLocale: UiLocale = 'en'
): Blob {
  const lines: string[] = [
    '#separator:tab',
    '#html:true',
    '#tags column:3',
  ];

  for (const item of words) {
    const latestUsage = item.latestLookup?.usage ?? '';
    const highlightedUsage = latestUsage
      ? buildHighlightedHtml(latestUsage, item.word, item.stem, 'b')
      : '';
    const frontHtml = highlightedUsage
      ? `<div style="font-size:1.35em;font-weight:700;margin-bottom:8px;">${escapeHtml(item.word)}</div><div>${highlightedUsage}</div>`
      : `<div style="font-size:1.35em;font-weight:700;">${escapeHtml(item.word)}</div>`;

    const bookLabel = formatBookSource(item, books);
    const searchUrl = getGoogleSearchUrl(item.word, uiLocale, item.lang);
    const backParts: string[] = [];
    if (item.stem && item.stem !== item.word) {
      backParts.push(`<div>${escapeHtml(t.stemPrefix)}${escapeHtml(item.stem)}</div>`);
    }
    if (bookLabel) {
      backParts.push(`<div>${escapeHtml(t.sourcePrefix)}${escapeHtml(bookLabel)}</div>`);
    }
    backParts.push(
      `<div style="margin-top:8px;"><a href="${escapeHtml(searchUrl)}">${escapeHtml(t.searchOnGoogle(item.word))} ↗</a></div>`
    );

    const tags = buildCardTags(item, books).join(' ');
    lines.push(
      [
        cleanTsvCell(frontHtml),
        cleanTsvCell(backParts.join('')),
        cleanTsvCell(tags),
      ].join('\t')
    );
  }

  return new Blob([lines.join('\n')], { type: 'text/tab-separated-values;charset=utf-8' });
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
