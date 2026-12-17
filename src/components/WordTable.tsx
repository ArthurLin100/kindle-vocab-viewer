import { ExternalLink } from 'lucide-react';
import type { BookInfo, DisplayVocabWord, WordStatus } from '../types/vocab';
import { formatDate, getGoogleSearchUrl } from '../lib/highlight';
import { useI18n } from '../i18n/LocaleContext';
import { HighlightedText } from './HighlightedText';
import { StatusControl } from './StatusControl';

interface WordTableProps {
  words: DisplayVocabWord[];
  books: Record<string, BookInfo>;
  onChangeStatus: (id: string, status: WordStatus) => void;
  onResetStatus: (id: string) => void;
}

export function WordTable({
  words,
  books,
  onChangeStatus,
  onResetStatus,
}: WordTableProps) {
  const { locale, t } = useI18n();

  return (
    <div className="kv-surface border rounded-xl overflow-x-auto">
      <table className="w-full text-left border-collapse min-w-[740px]">
        <thead>
          <tr className="border-b kv-border kv-surface-2 text-xs kv-muted">
            <th className="py-2.5 px-4 font-semibold w-44">{t.colWordStem}</th>
            <th className="py-2.5 px-4 font-semibold">{t.colLatestContext}</th>
            <th className="py-2.5 px-4 font-semibold w-44">{t.colBookDate}</th>
            <th className="py-2.5 px-4 font-semibold w-52">{t.colStatus}</th>
          </tr>
        </thead>
        <tbody className="divide-y kv-border text-xs">
          {words.map((item) => {
            const latest = item.latestLookup;
            const book = latest ? books[latest.bookKey] : undefined;
            const searchUrl = getGoogleSearchUrl(item.word, locale, item.lang);
            return (
              <tr key={item.id} className="hover:opacity-95 transition">
                <td className="py-3 px-4 align-top">
                  <a
                    href={searchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-bold hover:underline inline-flex items-center gap-1 break-words"
                    style={{ color: 'var(--kv-accent-text)' }}
                    title={t.searchOnGoogle(item.word)}
                  >
                    <span>{item.word}</span>
                    <ExternalLink className="w-3 h-3 shrink-0 opacity-70" />
                  </a>
                  <div className="flex flex-wrap items-center gap-1.5 mt-1 kv-muted">
                    {item.stem && item.stem !== item.word && (
                      <span>
                        {t.stemPrefix}
                        {item.stem}
                      </span>
                    )}
                    {item.lang && item.lang !== 'unknown' && (
                      <span className="uppercase font-mono">{item.lang}</span>
                    )}
                    <span>· {item.lookupCount}×</span>
                  </div>
                </td>
                <td className="py-3 px-4 align-top leading-relaxed text-xs sm:text-sm">
                  <HighlightedText
                    usage={latest?.usage ?? ''}
                    word={item.word}
                    stem={item.stem}
                  />
                </td>
                <td className="py-3 px-4 align-top kv-muted">
                  <div className="font-medium" style={{ color: 'var(--kv-text)' }}>
                    {book?.title ?? '—'}
                  </div>
                  {book?.authors && <div className="mt-0.5">{book.authors}</div>}
                  <div className="mt-0.5 tabular-nums">
                    {formatDate(item.latestTimestamp)}
                  </div>
                </td>
                <td className="py-3 px-4 align-top">
                  <StatusControl
                    status={item.effectiveStatus}
                    hasOverride={item.hasOverride}
                    onChange={(st) => onChangeStatus(item.id, st)}
                    onReset={() => onResetStatus(item.id)}
                  />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
