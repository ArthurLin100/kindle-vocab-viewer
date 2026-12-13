# Kindle Vocab (`vocab.db` Viewer & Anki Exporter)

A pure client-side web app for browsing, reviewing, and exporting your Kindle `vocab.db` (or KOReader `vocabulary_builder.sqlite3`) vocabulary list to Anki. Powered by WebAssembly (`sql.js`), your SQLite database is parsed locally in your browser and cached in `IndexedDB`—nothing is ever uploaded to a server.

**Live Demo:** https://arthurlin100.github.io/kindle-vocab-viewer/

## Background

Kindle e-readers include a built-in feature called **Vocabulary Builder**. Whenever you tap a word to look it up in the dictionary while reading on your Kindle, the device automatically records the word, its dictionary stem/reading, the full context sentence from the book, the book metadata, and your learning status (`Learning` / `Mastered`) inside an internal SQLite database named **`vocab.db`**.

While Vocabulary Builder is handy on the Kindle itself, it is difficult reviewing on a phone or computer. This tool lets you open your backed-up `vocab.db` directly in any browser to review words with flip cards, organize their learning status, and export them to Anki.

### How to Get `vocab.db` from Your Kindle

1. Connect your Kindle e-reader to your computer using a USB cable.
2. Open the mounted **Kindle drive** in your file manager.
3. **Enable showing hidden and protected system files** (the `system` folder on the Kindle drive is hidden by default):
   - **Windows (File Explorer):** Open **Folder Options → View**, enable **Show hidden files, folders, and drives**, and uncheck **Hide protected operating system files (Recommended)** (you can re-enable it afterward).
   - **macOS (Finder):** Inside the Kindle drive window, press **`Cmd + Shift + .`** (period) to toggle hidden files.
4. Navigate to **`<Kindle Drive>/system/vocabulary/vocab.db`** and copy `vocab.db` to a folder on your computer (or phone).
5. Open this web app and select or drag in your copied `vocab.db` file.

*(Using **KOReader**? You can also load `koreader/settings/vocabulary_builder.sqlite3` directly—all entries default to **Learning** and are automatically detected.)*

### Sample `vocab.db`

A sample database ([sample-vocab.db](https://arthurlin100.github.io/kindle-vocab-viewer/sample-vocab.db)) is provided for testing, with entries drawn from public-domain classic literature.

## Features

- **100% Client-Side SQLite Parsing**: Auto-detects and parses both Kindle `vocab.db` (merging duplicate Kindle store books by ASIN) and KOReader `vocabulary_builder.sqlite3` locally via WebAssembly (`sql.js`), remembering your last-used folder in supported desktop browsers.
- **Today's Words**: Collapsible daily batch of 5 learning cards prioritizing words closest to 7+ days since last flipped or added, with **Mastered**, **Hide**, and **Swap** actions, completion encouragement, and up to 2 optional bonus rounds per day.
- **Progress Visualization**: Collapsible mastery donut chart (synced with book/language filters), daily cumulative mastery trend chart (7D / 30D / All), and live daily `+N` badge.
- **Flip Cards, Table View & Flexible Sorting**: Review with 3D flip cards (front: word + highlighted context; back: stem, book source, lookup history, Google Search) or a compact table; sort by newest, oldest, **recently flipped**, most lookups, or A–Z.
- **Persistent Status Management**: Organize words as **Learning**, **Mastered**, or **Hidden**; manual changes persist in `IndexedDB` across future `vocab.db` updates with one-click reset.
- **Anki Export (`.apkg` & `.tsv`)**: Export filtered words as a single file (Basic card type, latest context sentence) with deterministic GUIDs so re-importing never creates duplicates or resets Anki progress.
- **Responsive, Multilingual & Themeable**: Mobile-friendly UI (including a swipeable Today's Words carousel), Light / Dark mode, and **Traditional Chinese / English / Japanese** interface.

### Why No Built-in Dictionary?

This app does not include a built-in dictionary and links to Google Search instead. I wish it had one too, yet Google Search keeps the tool simple and works flexibly across any language. From another perspective, although it adds a small step, trying to retrieve a word from memory is what strengthens retention—so delaying the answer by a moment may actually help you remember it better.

## Local Development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

## License

[MIT](LICENSE) © Arthur Lin
