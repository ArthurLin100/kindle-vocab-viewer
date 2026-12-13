# Kindle Vocab (`vocab.db` Viewer & Anki Exporter)

A pure client-side web app for browsing, reviewing, and exporting your Kindle `vocab.db` vocabulary list to Anki. Powered by WebAssembly (`sql.js`), your SQLite database is parsed locally in your browser and cached in `IndexedDB`—nothing is ever uploaded to a server.

## Background

Kindle e-readers include a built-in feature called **Vocabulary Builder**. Whenever you tap a word to look it up in the dictionary while reading on your Kindle, the device automatically records the word, its dictionary stem/reading, the full context sentence from the book, the book metadata, and your learning status (`Learning` / `Mastered`) inside an internal SQLite database named **`vocab.db`**.

While Vocabulary Builder is handy on the Kindle itself, browsing a large lookup history, reviewing on a phone or computer, or turning those words into spaced-repetition flashcards in Anki is inconvenient on an e-ink screen. This tool lets you open your backed-up `vocab.db` directly in any browser to review words with flip cards, organize their learning status, and export them to Anki.

### How to Get `vocab.db` from Your Kindle

> **Note:** `vocab.db` is stored inside a hidden folder on the **Kindle USB drive itself**—**not** in your computer's local system folder.

1. Connect your Kindle e-reader to your computer using a USB cable.
2. Open the mounted **Kindle drive** in your file manager.
3. **Enable showing hidden and protected system files** (the `system` folder on the Kindle drive is hidden by default):
   - **Windows (File Explorer):** Open **Folder Options → View**, enable **Show hidden files, folders, and drives**, and uncheck **Hide protected operating system files (Recommended)** (you can re-enable it afterward).
   - **macOS (Finder):** Inside the Kindle drive window, press **`Cmd + Shift + .`** (period) to toggle hidden files.
4. Navigate to **`<Kindle Drive>/system/vocabulary/vocab.db`** and copy `vocab.db` to a folder on your computer (or phone).
5. Open this web app and select or drag in your copied `vocab.db` file.

## Features

- **100% Client-Side SQLite Parsing**: Drag and drop or select your backed-up `vocab.db` directly in your browser to read `WORDS`, `LOOKUPS`, and `BOOK_INFO` (automatically merging duplicate Kindle store book entries that share the same ASIN).
- **Flip Cards & Table Views**:
  - **Cards View**: Front shows the word and its latest highlighted context sentence; click to flip for a Google Search link, word stem, book source, and lookup history.
  - **Table View**: Compact overview for quick scanning, searching, and status management.
- **Persistent Status Management**: Organize words as **Learning**, **Mastered**, or **Hidden**. Initial statuses come from `vocab.db`, while any manual change takes permanent precedence across future `vocab.db` updates (with a one-click reset to default).
- **Anki Export (`.apkg` & `.tsv`)**: Export all currently filtered words as a single file (Basic card type with the latest context sentence). `.apkg` exports use deterministic GUIDs so re-importing never creates duplicate cards or resets your Anki review progress.
- **Responsive, Multilingual & Themeable**: Mobile-friendly navigation, touch-friendly flip cards, switchable UI language (**Traditional Chinese / English / Japanese**), and Light / Dark mode toggle.

## Local Development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

## Deploying to GitHub Pages

1. If your GitHub repository uses a different name than `kindle-vocab-viewer`, update `githubRepoUrl` in `src/config/site.ts`.
2. Push this project to your GitHub `main` branch:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/ArthurLin100/kindle-vocab-viewer.git
   git push -u origin main
   ```
3. In your GitHub repository, go to **Settings → Pages → Source** and select **GitHub Actions**. Every push to `main` will automatically build and publish the site.
