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

    // 1. Parse BOOK_INFO
    const books: Record<string, BookInfo> = {};
    if (tableNames.has('BOOK_INFO')) {
      const bookRes = db.exec('SELECT id, title, authors, lang FROM BOOK_INFO');
      for (const row of bookRes[0]?.values ?? []) {
        const id = asString(row[0]);
        if (!id) continue;
        books[id] = {
          id,
          title: asString(row[1]).trim() || 'Unknown Book',
          authors: asString(row[2]).trim(),
          lang: asString(row[3]).trim().toLowerCase(),
        };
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
        const bookKey = asString(row[2]);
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
