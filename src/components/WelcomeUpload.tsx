import { useRef, useState, type DragEvent } from 'react';
import { BookMarked, FileUp, Info, ShieldCheck, Sparkles } from 'lucide-react';
import { useI18n } from '../i18n/LocaleContext';
import { pickVocabDbFile } from '../lib/filePicker';

interface WelcomeUploadProps {
  isLoading: boolean;
  error: string | null;
  onSelectFile: (file: File) => void;
  onLoadSample: () => void;
}

export function WelcomeUpload({
  isLoading,
  error,
  onSelectFile,
  onLoadSample,
}: WelcomeUploadProps) {
  const { t } = useI18n();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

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

  return (
    <div className="flex-1 flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-xl kv-surface border rounded-2xl p-6 sm:p-8 space-y-6 text-center">
        <div className="w-14 h-14 rounded-2xl kv-nav-active mx-auto flex items-center justify-center">
          <BookMarked className="w-7 h-7" />
        </div>

        <div className="space-y-2">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
            {t.welcomeTitle}
          </h1>
          <p className="text-xs sm:text-sm kv-muted leading-relaxed">
            {t.welcomeDesc}
          </p>
        </div>

        {/* Dropzone */}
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
          className={`border-2 border-dashed rounded-xl p-6 sm:p-8 cursor-pointer transition space-y-3 ${
            dragging ? 'kv-nav-active border-current' : 'kv-border kv-surface-2 hover:opacity-90'
          }`}
        >
          <FileUp className="w-7 h-7 mx-auto kv-muted" />
          <div className="space-y-1">
            <div className="text-sm font-semibold">
              {isLoading ? t.dropzoneParsing : t.dropzoneIdle}
            </div>
            <div className="text-xs kv-muted">{t.dropzoneSubhint}</div>
          </div>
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
          <div className="text-xs text-red-600 dark:text-red-400 bg-red-500/10 border border-red-500/30 rounded-lg px-3.5 py-2.5 text-left">
            {error}
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-1">
          <button
            type="button"
            disabled={isLoading}
            onClick={handleOpenPicker}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl text-sm font-semibold kv-btn-primary hover:opacity-90 disabled:opacity-50 transition min-h-[42px]"
          >
            {t.selectVocabDb}
          </button>
          <button
            type="button"
            disabled={isLoading}
            onClick={onLoadSample}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border kv-border text-xs sm:text-sm kv-muted hover:opacity-80 transition min-h-[42px]"
          >
            <Sparkles className="w-4 h-4" />
            <span>{t.trySampleData}</span>
          </button>
        </div>

        {/* Accurate Kindle USB drive instructions */}
        <div className="kv-surface-2 border kv-border rounded-xl p-3.5 text-left text-xs space-y-1">
          <div className="font-semibold flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 shrink-0 kv-muted" />
            <span>{t.kindleSourceTitle}</span>
          </div>
          <p className="kv-muted leading-relaxed">{t.kindleSourceGuide}</p>
        </div>

        <div className="pt-2 border-t kv-border flex items-center justify-center gap-1.5 text-xs kv-muted">
          <ShieldCheck className="w-4 h-4 shrink-0" />
          <span>{t.privacyNote}</span>
        </div>
      </div>
    </div>
  );
}
