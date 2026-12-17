import JSZip from 'jszip';
import type { BookInfo, DisplayVocabWord } from '../types/vocab';
import type { TranslationStrings, UiLocale } from '../i18n/translations';
import { getSqlJs } from './sqlite';
import { buildHighlightedHtml, getGoogleSearchUrl } from './highlight';
import {
  ankiFieldChecksum,
  deterministicAnkiGuid,
  deterministicDeckId,
} from './sha1';
import { buildCardTags, formatBookSource } from './ankiTsv';

const KINDLE_MODEL_ID = 1712000001001;
const UNIT_SEPARATOR = '\x1f';

const CARD_CSS = `
.card {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans TC", sans-serif;
  font-size: 16px;
  line-height: 1.65;
  text-align: left;
  color: #1c1917;
  background-color: #faf9f6;
  padding: 20px;
}
.nightMode .card {
  color: #f1f5f9;
  background-color: #171a21;
}
.kv-word {
  font-size: 26px;
  font-weight: 700;
  margin-bottom: 14px;
  letter-spacing: -0.01em;
}
.kv-usage {
  font-size: 16px;
  line-height: 1.75;
}
.kv-usage .hl {
  background: #fef08a;
  color: #713f12;
  padding: 1px 5px;
  border-radius: 4px;
  font-weight: 600;
}
.nightMode .kv-usage .hl {
  background: rgba(250, 204, 21, 0.24);
  color: #fde047;
}
.kv-divider {
  border: 0;
  border-top: 1px solid #e5e2da;
  margin: 18px 0;
}
.nightMode .kv-divider {
  border-top-color: #2c3342;
}
.kv-meta {
  font-size: 14px;
  color: #6b655e;
  margin-bottom: 6px;
}
.nightMode .kv-meta {
  color: #94a3b8;
}
.kv-link {
  display: inline-block;
  margin-top: 12px;
  padding: 8px 14px;
  border-radius: 8px;
  background: #eff6ff;
  color: #1d4ed8;
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
}
.nightMode .kv-link {
  background: rgba(96, 165, 250, 0.16);
  color: #93c5fd;
}
`.trim();

const FRONT_TEMPLATE = `
<div class="kv-word">{{Word}}</div>
{{#Usage}}<div class="kv-usage">{{Usage}}</div>{{/Usage}}
`.trim();

function buildBackTemplate(t: TranslationStrings): string {
  const searchLabel = t.searchOnGoogle('{{Word}}');
  return `
{{FrontSide}}
<hr id="answer" class="kv-divider">
{{#Stem}}<div class="kv-meta">${t.stemPrefix}{{Stem}}</div>{{/Stem}}
{{#Book}}<div class="kv-meta">${t.sourcePrefix}{{Book}}</div>{{/Book}}
{{#SearchUrl}}
<div>
  <a class="kv-link" href="{{SearchUrl}}">${searchLabel} ↗</a>
</div>
{{/SearchUrl}}
`.trim();
}

function createAnkiSchemaSql(): string {
  return [
    'CREATE TABLE col (id integer primary key, crt integer not null, mod integer not null, scm integer not null, ver integer not null, dty integer not null, usn integer not null, ls integer not null, conf text not null, models text not null, decks text not null, dconf text not null, tags text not null);',
    'CREATE TABLE notes (id integer primary key, guid text not null, mid integer not null, mod integer not null, usn integer not null, tags text not null, flds text not null, sfld integer not null, csum integer not null, flags integer not null, data text not null);',
    'CREATE TABLE cards (id integer primary key, nid integer not null, did integer not null, ord integer not null, mod integer not null, usn integer not null, type integer not null, queue integer not null, due integer not null, ivl integer not null, factor integer not null, reps integer not null, lapses integer not null, left integer not null, odue integer not null, odid integer not null, flags integer not null, data text not null);',
    'CREATE TABLE revlog (id integer primary key, cid integer not null, usn integer not null, ease integer not null, ivl integer not null, lastIvl integer not null, factor integer not null, time integer not null, type integer not null);',
    'CREATE TABLE graves (usn integer not null, oid integer not null, type integer not null);',
    'CREATE INDEX ix_notes_usn ON notes (usn);',
    'CREATE INDEX ix_cards_usn ON cards (usn);',
    'CREATE INDEX ix_revlog_usn ON revlog (usn);',
    'CREATE INDEX ix_cards_nid ON cards (nid);',
    'CREATE INDEX ix_cards_sched ON cards (did, queue, due);',
    'CREATE INDEX ix_revlog_cid ON revlog (cid);',
    'CREATE INDEX ix_notes_csum ON notes (csum);',
  ].join('\n');
}

function buildCollectionMetadata(
  deckId: number,
  deckName: string,
  nowSec: number,
  nowMs: number,
  t: TranslationStrings
) {
  const fieldNames = ['Word', 'Usage', 'Stem', 'Book', 'SearchUrl'];
  const flds = fieldNames.map((name, ord) => ({
    name,
    ord,
    sticky: false,
    rtl: false,
    font: 'Arial',
    size: 20,
    media: [],
  }));

  const models = {
    [String(KINDLE_MODEL_ID)]: {
      id: KINDLE_MODEL_ID,
      name: 'Kindle Vocab Basic',
      type: 0,
      mod: nowSec,
      usn: -1,
      sortf: 0,
      did: deckId,
      tmpls: [
        {
          name: 'Card 1',
          ord: 0,
          qfmt: FRONT_TEMPLATE,
          afmt: buildBackTemplate(t),
          bqfmt: '',
          bafmt: '',
          did: null,
        },
      ],
      flds,
      css: CARD_CSS,
      latexPre: '\\documentclass[12pt]{article}\n\\special{papersize=3in,5in}\n\\begin{document}\n',
      latexPost: '\\end{document}',
      req: [[0, 'any', [0]]],
      tags: [],
      vers: [],
    },
  };

  const makeDeck = (id: number, name: string) => ({
    id,
    name,
    mod: nowSec,
    usn: -1,
    lrnToday: [0, 0],
    revToday: [0, 0],
    newToday: [0, 0],
    timeToday: [0, 0],
    collapsed: false,
    browserCollapsed: false,
    desc: '',
    dyn: 0,
    conf: 1,
    extendNew: 0,
    extendRev: 0,
  });

  const decks: Record<string, ReturnType<typeof makeDeck>> = {
    '1': makeDeck(1, 'Default'),
    [String(deckId)]: makeDeck(deckId, deckName),
  };

  const conf = {
    nextPos: 1,
    estTimes: true,
    activeDecks: [deckId],
    sortType: 'noteFld',
    timeLim: 0,
    sortBackwards: false,
    addToCur: true,
    curDeck: deckId,
    newBury: true,
    newSpread: 0,
    dueCounts: true,
    curModel: String(KINDLE_MODEL_ID),
    collapseTime: 1200,
  };

  const dconf = {
    '1': {
      id: 1,
      name: 'Default',
      mod: 0,
      usn: 0,
      maxTaken: 60,
      autoplay: true,
      timer: 0,
      replayq: true,
      new: {
        bury: false,
        delays: [1, 10],
        initialFactor: 2500,
        ints: [1, 4, 7],
        order: 1,
        perDay: 20,
      },
      rev: {
        bury: false,
        ease4: 1.3,
        fuzz: 0.05,
        ivlFct: 1,
        maxIvl: 36500,
        minSpace: 1,
        perDay: 200,
      },
      lapse: {
        delays: [10],
        leechAction: 0,
        leechFails: 8,
        minInt: 1,
        mult: 0,
      },
    },
  };

  return {
    crt: nowSec,
    mod: nowMs,
    scm: nowMs,
    conf: JSON.stringify(conf),
    models: JSON.stringify(models),
    decks: JSON.stringify(decks),
    dconf: JSON.stringify(dconf),
    tags: '{}',
  };
}

/**
 * Builds a valid Anki `.apkg` archive purely in the browser using sql.js + JSZip.
 * Each word receives a deterministic `guid` based on its Kindle `WORDS.id`, so
 * re-importing updated exports into Anki never creates duplicates or resets progress.
 */
export async function generateAnkiApkg(
  words: DisplayVocabWord[],
  books: Record<string, BookInfo>,
  rawDeckName: string,
  t: TranslationStrings,
  uiLocale: UiLocale = 'en'
): Promise<Blob> {
  const deckName = rawDeckName.trim() || t.defaultDeckName;
  const deckId = deterministicDeckId(deckName);
  const nowMs = Date.now();
  const nowSec = Math.floor(nowMs / 1000);

  const SQL = await getSqlJs();
  const db = new SQL.Database();

  try {
    db.run(createAnkiSchemaSql());

    const meta = buildCollectionMetadata(deckId, deckName, nowSec, nowMs, t);
    db.run(
      'INSERT INTO col (id, crt, mod, scm, ver, dty, usn, ls, conf, models, decks, dconf, tags) VALUES (1, ?, ?, ?, 11, 0, 0, 0, ?, ?, ?, ?, ?)',
      [
        meta.crt,
        meta.mod,
        meta.scm,
        meta.conf,
        meta.models,
        meta.decks,
        meta.dconf,
        meta.tags,
      ]
    );

    const insertNote = db.prepare(
      'INSERT INTO notes (id, guid, mid, mod, usn, tags, flds, sfld, csum, flags, data) VALUES (?, ?, ?, ?, -1, ?, ?, ?, ?, 0, ?)'
    );
    const insertCard = db.prepare(
      'INSERT INTO cards (id, nid, did, ord, mod, usn, type, queue, due, ivl, factor, reps, lapses, left, odue, odid, flags, data) VALUES (?, ?, ?, 0, ?, -1, 0, 0, ?, 0, 0, 0, 0, 0, 0, 0, 0, ?)'
    );

    const baseId = nowMs * 10;
    words.forEach((item, index) => {
      const noteId = baseId + index * 2 + 1;
      const cardId = baseId + index * 2 + 2;
      const guid = deterministicAnkiGuid(item.id);
      const latestUsage = item.latestLookup?.usage ?? '';
      const usageHtml = latestUsage
        ? buildHighlightedHtml(latestUsage, item.word, item.stem, 'mark')
        : '';
      const bookLabel = formatBookSource(item, books);
      const searchUrl = getGoogleSearchUrl(item.word, uiLocale, item.lang);
      const fieldsJoined = [
        item.word,
        usageHtml,
        item.stem,
        bookLabel,
        searchUrl,
      ].join(UNIT_SEPARATOR);

      const tagList = buildCardTags(item, books);
      const tagsField = tagList.length > 0 ? ` ${tagList.join(' ')} ` : '';
      const csum = ankiFieldChecksum(item.word);

      insertNote.run([
        noteId,
        guid,
        KINDLE_MODEL_ID,
        nowSec,
        tagsField,
        fieldsJoined,
        item.word,
        csum,
        '',
      ]);

      insertCard.run([cardId, noteId, deckId, nowSec, index + 1, '']);
    });

    insertNote.free();
    insertCard.free();

    const sqliteBytes = db.export();
    const zip = new JSZip();
    zip.file('collection.anki2', sqliteBytes);
    zip.file('media', '{}');

    return await zip.generateAsync({
      type: 'blob',
      compression: 'DEFLATE',
      compressionOptions: { level: 6 },
    });
  } finally {
    db.close();
  }
}
