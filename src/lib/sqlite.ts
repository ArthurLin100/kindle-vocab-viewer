import initSqlJs, { type Database, type SqlJsStatic } from 'sql.js';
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

const NON_LATIN_LANGS = new Set(['zh', 'ja', 'ko', 'ru', 'ar', 'he', 'th', 'hi', 'el']);

function detectLanguageFromText(word: string, context: string): string {
  const kanaRegex = /[\u3040-\u30ff]/;
  const hangulRegex = /[\uac00-\ud7af]/;
  const cjkRegex = /[\u4e00-\u9fff]/;
  const cyrillicRegex = /[\u0400-\u04ff]/;
  const latinRegex = /[A-Za-z]/;

  if (kanaRegex.test(word)) return 'ja';
  if (hangulRegex.test(word)) return 'ko';
  if (cjkRegex.test(word)) {
    return kanaRegex.test(context) ? 'ja' : 'zh';
  }
  if (cyrillicRegex.test(word)) return 'ru';
  if (latinRegex.test(word)) return 'en';
  return 'unknown';
}

/**
 * Corrects mismatched Kindle `WORDS.lang` metadata (e.g., an English sideloaded
 * book mistakenly tagged as `zh`, or a Chinese/Japanese book defaulted to `en`),
 * while preserving valid Latin-script languages such as `de`, `fr`, or `es`.
 */
function resolveKindleWordLang(
  rawLang: string,
  word: string,
  usage: string,
  dictLangIn?: string
): string {
  const normalized = rawLang.trim().toLowerCase();
  const baseLang = normalized.split('-')[0];

  const hasKana = /[\u3040-\u30ff]/.test(word);
  const hasHangul = /[\uac00-\ud7af]/.test(word);
  const hasCjk = /[\u4e00-\u9fff]/.test(word);
  const hasCyrillic = /[\u0400-\u04ff]/.test(word);
  const hasLatin = /[A-Za-z]/.test(word);

  const isPureLatin = hasLatin && !hasKana && !hasHangul && !hasCjk && !hasCyrillic;
  const hasNonLatin = hasKana || hasHangul || hasCjk || hasCyrillic;

  if (isPureLatin && (!baseLang || baseLang === 'unknown' || NON_LATIN_LANGS.has(baseLang))) {
    const dictBase = (dictLangIn ?? '').trim().toLowerCase().split('-')[0];
    if (dictBase && dictBase !== 'unknown' && !NON_LATIN_LANGS.has(dictBase)) {
      return dictBase;
    }
    return 'en';
  }

  if (hasNonLatin && !hasLatin && (!baseLang || !NON_LATIN_LANGS.has(baseLang))) {
    return detectLanguageFromText(word, usage);
  }

  return normalized || detectLanguageFromText(word, usage);
}

function joinKoreaderContext(prev: string, word: string, next: string): string {
  const isAlnum = (ch: string) => /[A-Za-z0-9]/.test(ch);
  let result = prev;
  if (
    result.length > 0 &&
    isAlnum(result[result.length - 1]) &&
    word.length > 0 &&
    isAlnum(word[0])
  ) {
    result += ' ';
  }
  result += word;
  if (
    word.length > 0 &&
    isAlnum(word[word.length - 1]) &&
    next.length > 0 &&
    isAlnum(next[0])
  ) {
    result += ' ';
  }
  result += next;
  return result.replace(/\s+/g, ' ').trim();
}

function parseKindleSchema(
  db: Database,
  tableNames: Set<string>,
  fileName: string
): VocabDataset {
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
        if (existing.title === 'Unknown Book' && title) existing.title = title;
        if (!existing.authors && authors) existing.authors = authors;
        if (!existing.lang && lang) existing.lang = lang;
      }
    }
  }

  // 1b. Parse DICT_INFO (optional lookup dictionary input language map)
  const dictLangMap = new Map<string, string>();
  if (tableNames.has('DICT_INFO')) {
    const dictColsRes = db.exec('PRAGMA table_info(DICT_INFO)');
    const dictCols = new Set(
      (dictColsRes[0]?.values ?? []).map((row) => asString(row[1]).toLowerCase())
    );
    if (dictCols.has('id') && dictCols.has('langin')) {
      const dictRes = db.exec('SELECT id, langin FROM DICT_INFO');
      for (const row of dictRes[0]?.values ?? []) {
        const dictId = asString(row[0]).trim();
        const langIn = asString(row[1]).trim().toLowerCase();
        if (dictId && langIn) {
          dictLangMap.set(dictId, langIn);
        }
      }
    }
  }

  // 2. Parse LOOKUPS grouped by word_key
  const lookupsByWord = new Map<string, LookupEntry[]>();
  const dictLangByWord = new Map<string, string>();
  if (tableNames.has('LOOKUPS')) {
    const lookupColsRes = db.exec('PRAGMA table_info(LOOKUPS)');
    const lookupCols = new Set(
      (lookupColsRes[0]?.values ?? []).map((row) => asString(row[1]).toLowerCase())
    );
    const dictKeyExpr = lookupCols.has('dict_key') ? 'dict_key' : "'' AS dict_key";
    const lookupRes = db.exec(
      `SELECT id, word_key, book_key, usage, timestamp, pos, ${dictKeyExpr} FROM LOOKUPS ORDER BY timestamp DESC`
    );
    for (const row of lookupRes[0]?.values ?? []) {
      const id = asString(row[0]);
      const wordKey = asString(row[1]);
      const rawBookKey = asString(row[2]);
      const bookKey = bookIdToCanonical.get(rawBookKey) ?? rawBookKey;
      const dictKey = asString(row[6]).trim();
      if (!wordKey) continue;

      if (dictKey && !dictLangByWord.has(wordKey)) {
        const mappedDictLang = dictLangMap.get(dictKey);
        if (mappedDictLang) {
          dictLangByWord.set(wordKey, mappedDictLang);
        }
      }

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
    const rawLang = asString(row[3]).trim().toLowerCase();
    const category = Number(row[4] ?? 0);
    const timestamp = normalizeTimestamp(row[5]);
    const lookups = (lookupsByWord.get(id) ?? []).sort(
      (a, b) => b.timestamp - a.timestamp
    );
    const latestUsage = lookups[0]?.usage ?? '';
    const lang = resolveKindleWordLang(
      rawLang,
      word,
      latestUsage,
      dictLangByWord.get(id)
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
}

function parseKoreaderSchema(
  db: Database,
  tableNames: Set<string>,
  fileName: string
): VocabDataset {
  const books: Record<string, BookInfo> = {};
  if (tableNames.has('TITLE')) {
    const titleRes = db.exec('SELECT id, name FROM title');
    for (const row of titleRes[0]?.values ?? []) {
      const rawId = asString(row[0]);
      if (!rawId) continue;
      const bookKey = `koreader-book:${rawId}`;
      books[bookKey] = {
        id: bookKey,
        title: asString(row[1]).trim() || 'Unknown Book',
        authors: '',
        lang: '',
      };
    }
  }

  const colInfoRes = db.exec('PRAGMA table_info(vocabulary)');
  const vocabCols = new Set(
    (colInfoRes[0]?.values ?? []).map((row) => asString(row[1]).toLowerCase())
  );

  const selectCols = [
    'word',
    vocabCols.has('title_id') ? 'title_id' : 'NULL AS title_id',
    vocabCols.has('create_time') ? 'create_time' : '0 AS create_time',
    vocabCols.has('review_time') ? 'review_time' : '0 AS review_time',
    vocabCols.has('prev_context') ? 'prev_context' : "'' AS prev_context",
    vocabCols.has('next_context') ? 'next_context' : "'' AS next_context",
  ];

  const orderCol = vocabCols.has('create_time') ? 'ORDER BY create_time DESC' : '';
  const vocabRes = db.exec(
    `SELECT ${selectCols.join(', ')} FROM vocabulary ${orderCol}`
  );

  const words: RawVocabWord[] = [];
  for (const row of vocabRes[0]?.values ?? []) {
    const word = asString(row[0]).trim();
    if (!word) continue;

    const rawTitleId = asString(row[1]).trim();
    const bookKey = rawTitleId ? `koreader-book:${rawTitleId}` : '';
    if (bookKey && !books[bookKey]) {
      books[bookKey] = {
        id: bookKey,
        title: 'Unknown Book',
        authors: '',
        lang: '',
      };
    }

    const createTs = normalizeTimestamp(row[2]);
    const reviewTs = normalizeTimestamp(row[3]);
    const timestamp = createTs || reviewTs;

    const prevCtx = asString(row[4]);
    const nextCtx = asString(row[5]);
    const usage =
      prevCtx || nextCtx ? joinKoreaderContext(prevCtx, word, nextCtx) : '';
    const lang = detectLanguageFromText(word, usage);
    const id = `koreader:${word}`;

    const lookups: LookupEntry[] =
      usage || bookKey
        ? [
            {
              id: `${id}-lookup-0`,
              bookKey,
              usage,
              timestamp,
              pos: '',
            },
          ]
        : [];

    words.push({
      id,
      word,
      stem: word,
      lang,
      originalStatus: 'learning',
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
}

/**
 * Parses either a Kindle `vocab.db` or a KOReader `vocabulary_builder.sqlite3`
 * database completely client-side via sql.js.
 */
export async function parseKindleVocabDb(
  buffer: ArrayBuffer,
  fileName: string
): Promise<VocabDataset> {
  const SQL = await getSqlJs();
  let db: Database;
  try {
    db = new SQL.Database(new Uint8Array(buffer));
  } catch {
    throw new Error('ERR_INVALID_SQLITE');
  }

  try {
    const tablesRes = db.exec("SELECT name FROM sqlite_master WHERE type='table'");
    const tableNames = new Set(
      (tablesRes[0]?.values ?? []).map((row) => asString(row[0]).toUpperCase())
    );

    if (tableNames.has('WORDS')) {
      return parseKindleSchema(db, tableNames, fileName);
    }

    if (tableNames.has('VOCABULARY')) {
      return parseKoreaderSchema(db, tableNames, fileName);
    }

    throw new Error('ERR_MISSING_WORDS_TABLE');
  } finally {
    db.close();
  }
}
