# Kindle Vocab (`vocab.db` Viewer & Anki Exporter)

A pure client-side web app for browsing, reviewing, and exporting your Kindle `vocab.db` vocabulary list to Anki. Powered by WebAssembly (`sql.js`), your SQLite database is parsed locally in your browser and cached in `IndexedDB`—nothing is ever uploaded to a server.

## Features

- **100% Client-Side SQLite Parsing**: Drag and drop or select `/system/vocabulary/vocab.db` directly in your browser to read `WORDS`, `LOOKUPS`, and `BOOK_INFO`.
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
