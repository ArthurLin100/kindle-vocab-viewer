import { useEffect, useState } from 'react';
import { Download, ExternalLink, Loader2, X } from 'lucide-react';
import type { BookInfo, DisplayVocabWord, ExportFormat } from '../types/vocab';
import { getGoogleSearchUrl } from '../lib/highlight';
import { formatBookSource, generateAnkiTsv, triggerBlobDownload } from '../lib/ankiTsv';
import { generateAnkiApkg } from '../lib/ankiApkg';
import { useI18n } from '../i18n/LocaleContext';
import { HighlightedText } from './HighlightedText';

interface ExportAnkiModalProps {
  open: boolean;
  words: DisplayVocabWord[];
  books: Record<string, BookInfo>;
  onClose: () => void;
  onExportSuccess: (message: string) => void;
}

export function ExportAnkiModal({
  open,
  words,
  books,
  onClose,
  onExportSuccess,
}: ExportAnkiModalProps) {
  const { locale, t } = useI18n();
  const [format, setFormat] = useState<ExportFormat>('apkg');
  const [deckName, setDeckName] = useState(t.defaultDeckName);
  const [hasEditedDeckName, setHasEditedDeckName] = useState(false);
  const [previewFlipped, setPreviewFlipped] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Sync default deck name with UI locale unless user customized it
  useEffect(() => {
    if (!hasEditedDeckName) {
      setDeckName(t.defaultDeckName);
    }
  }, [t.defaultDeckName, hasEditedDeckName]);

  useEffect(() => {
    if (open) {
      setPreviewFlipped(false);
      setError(null);
    }
  }, [open]);

  if (!open) return null;

  const sample = words[0];
  const sampleBook = sample ? formatBookSource(sample, books) : '';
  const sampleSearchUrl = sample
    ? getGoogleSearchUrl(sample.word, locale, sample.lang)
    : '#';
  const cleanFileName = (deckName.trim() || t.defaultDeckName).replace(/[\\/:*?"<>|]/g, '_');

  const handleExport = async () => {
    if (words.length === 0 || exporting) return;
    setExporting(true);
    setError(null);
    try {
      if (format === 'apkg') {
        const blob = await generateAnkiApkg(words, books, deckName, t, locale);
        const file = `${cleanFileName}.apkg`;
        triggerBlobDownload(blob, file);
        onExportSuccess(t.toastExportSuccess(file, words.length));
      } else {
        const blob = generateAnkiTsv(words, books, t, locale);
        const file = `${cleanFileName}.tsv`;
        triggerBlobDownload(blob, file);
        onExportSuccess(t.toastExportSuccess(file, words.length));
      }
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : t.exportFailed);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div
        className="absolute inset-0 bg-black/55 backdrop-blur-[1px]"
        onClick={onClose}
      />
      <div className="relative kv-surface border-t sm:border rounded-t-2xl sm:rounded-2xl w-full max-w-xl max-h-[90dvh] overflow-y-auto p-5 sm:p-6 pb-safe space-y-5 shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b kv-border pb-3">
          <div>
            <h2 className="text-base font-bold">{t.exportModalTitle}</h2>
            <p className="text-xs kv-muted mt-0.5">
              {t.exportModalSubtitle(words.length)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg border kv-border kv-muted hover:opacity-80"
            aria-label={t.close}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Format & Deck Name */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium mb-1.5">{t.formatLabel}</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setFormat('apkg')}
                className={`px-3 py-2 rounded-lg border text-xs font-medium text-left transition ${
                  format === 'apkg' ? 'kv-nav-active border-current' : 'kv-border'
                }`}
              >
                <div>{t.apkgTitle}</div>
                <div className="text-xs opacity-75 font-normal">{t.apkgDesc}</div>
              </button>
              <button
                type="button"
                onClick={() => setFormat('tsv')}
                className={`px-3 py-2 rounded-lg border text-xs font-medium text-left transition ${
                  format === 'tsv' ? 'kv-nav-active border-current' : 'kv-border'
                }`}
              >
                <div>{t.tsvTitle}</div>
                <div className="text-xs kv-muted font-normal">{t.tsvDesc}</div>
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="deck-name" className="block text-xs font-medium mb-1.5">
              {format === 'apkg' ? t.deckNameLabel : t.fileNameLabel}
            </label>
            <input
              id="deck-name"
              type="text"
              value={deckName}
              onChange={(e) => {
                setHasEditedDeckName(true);
                setDeckName(e.target.value);
              }}
              placeholder={t.defaultDeckName}
              className="kv-input w-full px-3 py-2 rounded-lg border text-base sm:text-sm"
            />
            <div className="text-xs kv-muted mt-1">{t.safeReimportHint}</div>
          </div>
        </div>

        {/* Click-to-Flip Card Preview */}
        {sample && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs kv-muted">
              <span className="font-semibold">{t.cardPreviewTitle}</span>
              <span>{previewFlipped ? t.sideBack : t.sideFront}</span>
            </div>
            <div
              className="flip-scene cursor-pointer select-none touch-manipulation"
              onClick={() => setPreviewFlipped((v) => !v)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setPreviewFlipped((v) => !v);
                }
              }}
            >
              <div
                className={`flip-card min-h-[168px] ${
                  previewFlipped ? 'is-flipped' : ''
                }`}
              >
                {/* Front */}
                <div className="flip-face kv-surface-2 border rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-3">
                  <div className="flex items-center justify-between text-xs kv-muted">
                    <span className="uppercase tracking-wider">{t.frontTag}</span>
                    <span>{t.clickToFlipHint}</span>
                  </div>
                  <div className="space-y-2 py-1">
                    <div className="text-xl font-bold tracking-tight">
                      {sample.word}
                    </div>
                    <p className="text-xs sm:text-sm leading-relaxed">
                      <HighlightedText
                        usage={sample.latestLookup?.usage ?? ''}
                        word={sample.word}
                        stem={sample.stem}
                      />
                    </p>
                  </div>
                  <div className="text-xs kv-muted">{t.recallHint}</div>
                </div>

                {/* Back */}
                <div className="flip-face flip-face-back kv-surface-back border rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-3">
                  <div className="flex items-center justify-between text-xs kv-muted">
                    <span className="uppercase tracking-wider">{t.backTag}</span>
                    <span>{t.flipBackHint}</span>
                  </div>
                  <div className="space-y-1.5 text-xs sm:text-sm">
                    <div>
                      <span className="kv-muted">{t.stemPrefix}</span>
                      <span className="font-semibold">{sample.stem}</span>
                    </div>
                    {sampleBook && (
                      <div>
                        <span className="kv-muted">{t.sourcePrefix}</span>
                        <span className="font-medium">{sampleBook}</span>
                      </div>
                    )}
                  </div>
                  <div className="pt-2 border-t kv-border">
                    <a
                      href={sampleSearchUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold kv-nav-active hover:opacity-85"
                    >
                      <span>{t.searchOnGoogle(sample.word)}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="text-xs text-red-600 dark:text-red-400 bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2">
            {error}
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2 pt-2 border-t kv-border">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-4 py-2.5 sm:py-2 rounded-lg border kv-border text-xs hover:opacity-80 min-h-[40px] sm:min-h-0"
          >
            {t.cancel}
          </button>
          <button
            type="button"
            disabled={exporting || words.length === 0}
            onClick={handleExport}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 sm:py-2 rounded-lg text-xs font-semibold kv-btn-primary hover:opacity-90 disabled:opacity-50 min-h-[40px] sm:min-h-0"
          >
            {exporting ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>{t.exporting}</span>
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5" />
                <span>{t.downloadBtn(`${cleanFileName}.${format}`)}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
