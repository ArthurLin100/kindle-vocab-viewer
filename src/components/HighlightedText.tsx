import { splitHighlightedSegments } from '../lib/highlight';
import { useI18n } from '../i18n/LocaleContext';

interface HighlightedTextProps {
  usage: string;
  word: string;
  stem?: string;
}

export function HighlightedText({ usage, word, stem }: HighlightedTextProps) {
  const { t } = useI18n();

  if (!usage) {
    return <span className="kv-muted italic">{t.noContext}</span>;
  }

  const segments = splitHighlightedSegments(usage, word, stem);
  return (
    <>
      {segments.map((seg, idx) =>
        seg.highlighted ? (
          <mark key={idx} className="kv-hl">
            {seg.text}
          </mark>
        ) : (
          <span key={idx}>{seg.text}</span>
        )
      )}
    </>
  );
}
