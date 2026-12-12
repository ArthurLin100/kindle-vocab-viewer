import initSqlJs, { type SqlJsStatic } from 'sql.js';
import wasmUrl from 'sql.js/dist/sql-wasm.wasm?url';
import type { BookInfo, LookupEntry, RawVocabWord, VocabDataset } from '../types/vocab';

let sqlJsPromise: Promise<SqlJsStatic> | null = null;

export function getSqlJs(): Promise<SqlJsStatic> {
  if (!sqlJsPromise) {
    sqlJsPromise = initSqlJs({
      locateFile: () => wasmUrl,
    });
  }
  return sqlJsPromise;
}

function normalizeTimestamp(raw: unknown): number {
  const num = Number(raw ?? 0);
  if (!Number.isFinite(num) || num <= 0) return 0;
  return num < 1e12 ? num * 1000 : num;
}

function asString(raw: unknown, fallback = ''): string {
  if (raw === null || raw === undefined) return fallback;
  return String(raw);
}

export async function parseKindleVocabDb(
  buffer: ArrayBuffer,
  fileName: string
): Promise<VocabDataset> {
  const SQL = await getSqlJs();
  let db;
  try {
    db = new SQL.Database(new Uint8Array(buffer));
  } catch {
    throw new Error('ERR_INVALID_SQLITE');
  }

  try {
    const tablesRes = db.exec(
      "SELECT name FROM sqlite_master WHERE type='table' AND name IN ('WORDS', 'LOOKUPS', 'BOOK_INFO')"
    );
    const tableNames = new Set(
      (tablesRes[0]?.values ?? []).map((row) => asString(row[0]).toUpperCase())
    );

    if (!tableNames.has('WORDS')) {
      throw new Error('ERR_MISSING_WORDS_TABLE');
    }

    // 1. Parse BOOK_INFO (merge books sharing the same non-empty ASIN)
    const books: Record<string, BookInfo> = {};
    const bookIdToCanonical = new Map<string, string>();
    if (tableNames.has('BOOK_INFO')) {
      const colInfoRes = db.exec('PRAGMA table_info(BOOK_INFO)');
      const bookCols = new Set(
        (colInfoRes[0]?.values ?? []).map((row) => asString(row[1]).toLowerCase())
      );
      const hasAsinCol = bookCols.has('asin');
      const bookQuery = hasAsinCol
        ? 'SELECT id, asin, title, authors, lang FROM BOOK_INFO'
        : 'SELECT id, NULL AS asin, title, authors, lang FROM BOOK_INFO';

      const bookRes = db.exec(bookQuery);
      for (const row of bookRes[0]?.values ?? []) {
        const rawId = asString(row[0]);
        if (!rawId) continue;

        const asin = asString(row[1]).trim();
        const canonicalId = asin ? `asin:${asin}` : rawId;
        bookIdToCanonical.set(rawId, canonicalId);

        const title = asString(row[2]).trim();
        const authors = asString(row[3]).trim();
        const lang = asString(row[4]).trim().toLowerCase();

        const existing = books[canonicalId];
        if (!existing) {
          books[canonicalId] = {
            id: canonicalId,
            ...(asin ? { asin } : {}),
            title: title || 'Unknown Book',
            authors,
            lang,
          };
        } else {
          // Prefer non-empty metadata when merging multiple BOOK_INFO rows for the same ASIN
          if (existing.title === 'Unknown Book' && title) existing.title = title;
          if (!existing.authors && authors) existing.authors = authors;
          if (!existing.lang && lang) existing.lang = lang;
        }
      }
    }

    // 2. Parse LOOKUPS grouped by word_key
    const lookupsByWord = new Map<string, LookupEntry[]>();
    if (tableNames.has('LOOKUPS')) {
      const lookupRes = db.exec(
        'SELECT id, word_key, book_key, usage, timestamp, pos FROM LOOKUPS ORDER BY timestamp DESC'
      );
      for (const row of lookupRes[0]?.values ?? []) {
        const id = asString(row[0]);
        const wordKey = asString(row[1]);
        const rawBookKey = asString(row[2]);
        const bookKey = bookIdToCanonical.get(rawBookKey) ?? rawBookKey;
        if (!wordKey) continue;

        if (bookKey && !books[bookKey]) {
          books[bookKey] = {
            id: bookKey,
            title: 'Unknown Book',
            authors: '',
            lang: '',
          };
        }

        const entry: LookupEntry = {
          id: id || `${wordKey}-${row[4] ?? Math.random()}`,
          bookKey,
          usage: asString(row[3]).trim(),
          timestamp: normalizeTimestamp(row[4]),
          pos: asString(row[5]),
        };

        const list = lookupsByWord.get(wordKey);
        if (list) {
          list.push(entry);
        } else {
          lookupsByWord.set(wordKey, [entry]);
        }
      }
    }

    // 3. Parse WORDS
    const wordRes = db.exec(
      'SELECT id, word, stem, lang, category, timestamp FROM WORDS ORDER BY timestamp DESC'
    );
    const words: RawVocabWord[] = [];
    for (const row of wordRes[0]?.values ?? []) {
      const id = asString(row[0]);
      const word = asString(row[1]).trim();
      if (!id || !word) continue;

      const stem = asString(row[2]).trim() || word;
      const lang = asString(row[3]).trim().toLowerCase() || 'unknown';
      const category = Number(row[4] ?? 0);
      const timestamp = normalizeTimestamp(row[5]);
      const lookups = (lookupsByWord.get(id) ?? []).sort(
        (a, b) => b.timestamp - a.timestamp
      );

      words.push({
        id,
        word,
        stem,
        lang,
        originalStatus: category === 100 ? 'mastered' : 'learning',
        timestamp,
        lookups,
      });
    }

    return {
      fileName,
      loadedAt: Date.now(),
      isSample: false,
      books,
      words,
    };
  } finally {
    db.close();
  }
}
