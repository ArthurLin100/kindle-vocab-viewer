import { useRef, useState, type DragEvent } from 'react';
import { FileUp, Trash2, X } from 'lucide-react';
import { useI18n } from '../i18n/LocaleContext';
import { pickVocabDbFile } from '../lib/filePicker';

interface UploadModalProps {
  open: boolean;
  isLoading: boolean;
  error: string | null;
  currentFileName?: string;
  isSample?: boolean;
  onClose: () => void;
  onSelectFile: (file: File) => void;
  onClearData: () => void;
}

export function UploadModal({
  open,
  isLoading,
  error,
  currentFileName,
  isSample,
  onClose,
  onSelectFile,
  onClearData,
}: UploadModalProps) {
  const { t } = useI18n();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  if (!open) return null;

  const handleOpenPicker = async () => {
    if (isLoading) return;
    const result = await pickVocabDbFile();
    if (result === 'unsupported') {
      inputRef.current?.click();
    } else if (result instanceof File) {
      onSelectFile(result);
    }
  };

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) onSelectFile(file);
  };

  const dropzoneSubtext =
    currentFileName && !isSample
      ? t.uploadDropzoneLastFile(currentFileName)
      : t.uploadDropzoneDefaultHint;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div
        className="absolute inset-0 bg-black/55 backdrop-blur-[1px]"
        onClick={onClose}
      />
      <div className="relative kv-surface border-t sm:border rounded-t-2xl sm:rounded-2xl w-full max-w-md p-5 sm:p-6 pb-safe space-y-4 shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b kv-border pb-3">
          <div>
            <h2 className="text-base font-bold">{t.uploadModalTitle}</h2>
            {currentFileName && (
              <p className="text-xs kv-muted mt-0.5 truncate max-w-[260px]">
                {t.currentFileLabel}
                {currentFileName}
              </p>
            )}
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

        <p className="text-xs kv-muted leading-relaxed">{t.uploadModalDesc}</p>

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={handleOpenPicker}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              void handleOpenPicker();
            }
          }}
          className={`border-2 border-dashed rounded-xl p-6 cursor-pointer text-center space-y-2 transition ${
            dragging ? 'kv-nav-active border-current' : 'kv-border kv-surface-2 hover:opacity-90'
          }`}
        >
          <FileUp className="w-6 h-6 mx-auto kv-muted" />
          <div className="text-xs sm:text-sm font-medium">
            {isLoading ? t.dropzoneParsing : t.uploadDropzoneIdle}
          </div>
          <div className="text-xs kv-muted truncate">{dropzoneSubtext}</div>
          <input
            ref={inputRef}
            type="file"
            className="hidden"
            disabled={isLoading}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onSelectFile(file);
              e.target.value = '';
            }}
          />
        </div>

        {error && (
          <div className="text-xs text-red-600 dark:text-red-400 bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2">
            {error}
          </div>
        )}

        <div className="flex items-center justify-between gap-2 pt-2 border-t kv-border">
          <button
            type="button"
            onClick={onClearData}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs text-red-600 dark:text-red-400 hover:bg-red-500/10 transition"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{t.clearLoadedFile}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border kv-border text-xs hover:opacity-80"
          >
            {t.cancel}
          </button>
        </div>
      </div>
    </div>
  );
}
