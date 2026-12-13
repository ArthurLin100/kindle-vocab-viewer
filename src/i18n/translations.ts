export type UiLocale = 'en' | 'zh-TW' | 'ja';

export const UI_LOCALE_OPTIONS: Array<{
  value: UiLocale;
  label: string;
  shortLabel: string;
}> = [
  { value: 'zh-TW', label: '中文', shortLabel: '中' },
  { value: 'en', label: 'English', shortLabel: 'EN' },
  { value: 'ja', label: '日本語', shortLabel: '日' },
];

export interface TranslationStrings {
  htmlLang: string;
  pageTitle: string;
  appName: string;
  appSubtitle: string;

  // Header
  load: string;
  loadOrUpdateTooltip: string;
  exportAnki: string;
  ankiShort: string;
  light: string;
  dark: string;
  switchToLight: string;
  switchToDark: string;
  uiLanguage: string;

  // Statuses
  statusLearning: string;
  statusMastered: string;
  statusAll: string;
  statusAllActive: string;
  statusHidden: string;
  statusHideAction: string;
  resetDefaultTooltip: string;

  // Sidebar & filters
  sectionStatus: string;
  sectionLanguage: string;
  allLanguages: string;
  sectionBooks: (count: number) => string;
  allBooks: string;
  filtersTitle: string;
  close: string;

  // Stats & Progress Charts
  totalWords: string;
  todayDelta: (count: number) => string;
  expandCharts: string;
  collapseCharts: string;
  masteryRatioTitle: string;
  masteryRateLabel: string;
  trendTitle: string;
  trendRangeDelta: (daysLabel: string, delta: number) => string;
  trendFirstDayHint: string;
  trendSinglePointLabel: (count: number) => string;
  range7d: string;
  range30d: string;
  rangeAll: string;
  range7dDesc: string;
  range30dDesc: string;
  rangeAllDesc: string;
  allScopeLabel: string;

  // Today's Words
  dailyTitle: string;
  dailySubtitleDefault: string;
  dailySubtitleBonus: (round: number, max: number) => string;
  dailyCollapse: string;
  dailyExpand: string;
  dailyMarkMastered: string;
  dailySwap: string;
  dailyNoMoreToSwap: string;
  dailySwipeHint: string;
  dailyDaysAgo: (days: number) => string;
  dailyTodayTag: string;
  dailyAllWordsMasteredTitle: string;
  dailyAllWordsMasteredSub: string;
  dailyRoundDoneTitle: (count: number) => string;
  dailyRoundDoneSub: (totalToday: number) => string;
  dailyFinalDoneTitle: (totalToday: number) => string;
  dailyFinalDoneSub: string;
  dailyFiveMoreBtn: string;

  // Toolbar
  searchPlaceholder: string;
  clearSearch: string;
  filterBtn: string;
  sortLabel: string;
  sortNewest: string;
  sortOldest: string;
  sortMostLookups: string;
  sortAlpha: string;
  sortRecentFlipped: string;
  refreshFlipOrder: string;
  viewCards: string;
  viewTable: string;

  // Word list / card / table
  showingWords: (count: number) => string;
  clickCardToFlip: string;
  flipAll: string;
  flipAllToFront: string;
  noMatchingWords: string;
  noMatchingHint: string;
  loadMore: (remaining: number) => string;
  flipCue: string;
  flipBackCue: string;
  stemPrefix: string;
  baseForm: string;
  searchOnGoogle: (word: string) => string;
  lookupCountShort: (count: number) => string;
  lastLookupSummary: (date: string, count: number) => string;
  showMoreSentences: (count: number) => string;
  hidePrevSentences: string;
  noContext: string;
  unknownBook: string;
  colWordStem: string;
  colLatestContext: string;
  colBookDate: string;
  colStatus: string;
  cardAriaLabel: (word: string) => string;

  // Welcome & Upload
  loading: string;
  welcomeTitle: string;
  welcomeDesc: string;
  dropzoneIdle: string;
  dropzoneSubhint: string;
  dropzoneParsing: string;
  kindleSourceTitle: string;
  kindleSourceGuide: string;
  selectVocabDb: string;
  trySampleData: string;
  privacyNote: string;
  sampleBannerText: string;
  loadVocabDbBtn: string;
  uploadModalTitle: string;
  currentFileLabel: string;
  uploadModalDesc: string;
  uploadDropzoneIdle: string;
  uploadDropzoneLastFile: (fileName: string) => string;
  uploadDropzoneDefaultHint: string;
  clearLoadedFile: string;
  cancel: string;
  sampleFileName: string;

  // Anki Export Modal
  exportModalTitle: string;
  exportModalSubtitle: (count: number) => string;
  formatLabel: string;
  apkgTitle: string;
  apkgDesc: string;
  tsvTitle: string;
  tsvDesc: string;
  deckNameLabel: string;
  fileNameLabel: string;
  defaultDeckName: string;
  safeReimportHint: string;
  cardPreviewTitle: string;
  sideFront: string;
  sideBack: string;
  frontTag: string;
  backTag: string;
  clickToFlipHint: string;
  flipBackHint: string;
  recallHint: string;
  sourcePrefix: string;
  downloadBtn: (file: string) => string;
  exporting: string;
  exportFailed: string;

  // About Modal
  aboutTitle: string;
  aboutP1: string;
  aboutP2: string;
  aboutP3: string;

  // Toasts & Errors
  toastLoaded: (fileName: string, count: number) => string;
  toastSampleLoaded: string;
  toastCleared: string;
  toastStatusUpdated: (statusLabel: string) => string;
  toastStatusReset: string;
  toastExportSuccess: (file: string, count: number) => string;
  errInvalidSqlite: string;
  errMissingWordsTable: string;
  errParseFailed: string;

  // Language names
  langNames: Record<string, string>;
  unknownLang: string;
}

export const TRANSLATIONS: Record<UiLocale, TranslationStrings> = {
  en: {
    htmlLang: 'en',
    pageTitle: 'Kindle Vocab — Local vocab.db Viewer & Anki Exporter',
    appName: 'Kindle Vocab',
    appSubtitle: 'Local vocab.db viewer & Anki exporter',

    load: 'Load',
    loadOrUpdateTooltip: 'Load or update vocab.db',
    exportAnki: 'Export Anki',
    ankiShort: 'Anki',
    light: 'Light',
    dark: 'Dark',
    switchToLight: 'Switch to light mode',
    switchToDark: 'Switch to dark mode',
    uiLanguage: 'Interface language',

    statusLearning: 'Learning',
    statusMastered: 'Mastered',
    statusAll: 'All',
    statusAllActive: 'All (Active)',
    statusHidden: 'Hidden',
    statusHideAction: 'Hide',
    resetDefaultTooltip: 'Reset to Kindle default status',

    sectionStatus: 'Status',
    sectionLanguage: 'Language',
    allLanguages: 'All',
    sectionBooks: (count) => `Books (${count})`,
    allBooks: 'All Books',
    filtersTitle: 'Filters',
    close: 'Close',

    totalWords: 'Total Words',
    todayDelta: (count) => `Today +${count}`,
    expandCharts: 'Show charts',
    collapseCharts: 'Hide charts',
    masteryRatioTitle: 'Mastery Ratio',
    masteryRateLabel: 'Mastered',
    trendTitle: 'Mastered Progress',
    trendRangeDelta: (daysLabel, delta) =>
      delta > 0 ? `${daysLabel}: +${delta} mastered` : `${daysLabel} trend`,
    trendFirstDayHint: 'Daily progress is recorded automatically as you study',
    trendSinglePointLabel: (count) => `Today: ${count}`,
    range7d: '7D',
    range30d: '30D',
    rangeAll: 'All',
    range7dDesc: 'Last 7 days',
    range30dDesc: 'Last 30 days',
    rangeAllDesc: 'All time',
    allScopeLabel: 'All words',

    dailyTitle: "Today's Words",
    dailySubtitleDefault: 'Prioritizing words from ~7+ days ago',
    dailySubtitleBonus: (round, max) => `Bonus round ${round} / ${max}`,
    dailyCollapse: 'Collapse',
    dailyExpand: 'Expand',
    dailyMarkMastered: 'Mastered',
    dailySwap: 'Swap',
    dailyNoMoreToSwap: 'No other learning words available to swap',
    dailySwipeHint: 'Swipe left or right to review today’s cards',
    dailyDaysAgo: (days) => `${days}d ago`,
    dailyTodayTag: 'Today',
    dailyAllWordsMasteredTitle: 'Every word is mastered!',
    dailyAllWordsMasteredSub: 'Amazing work — you have no remaining learning words right now.',
    dailyRoundDoneTitle: (count) => `Great job! All ${count} words mastered!`,
    dailyRoundDoneSub: (totalToday) =>
      `You have mastered ${totalToday} daily words so far today. Keep up the momentum!`,
    dailyFinalDoneTitle: (totalToday) =>
      `Fantastic! All ${totalToday} daily challenge words complete!`,
    dailyFinalDoneSub:
      'You completed both bonus rounds today. Give your memory time to consolidate and come back tomorrow!',
    dailyFiveMoreBtn: '5 more',

    searchPlaceholder: 'Search words, stems, sentences, or books...',
    clearSearch: 'Clear search',
    filterBtn: 'Filter',
    sortLabel: 'Sort words',
    sortNewest: 'Newest',
    sortOldest: 'Oldest',
    sortMostLookups: 'Most Lookups',
    sortAlpha: 'A → Z',
    sortRecentFlipped: 'Recently Flipped',
    refreshFlipOrder: 'Refresh order',
    viewCards: 'Cards',
    viewTable: 'Table',

    showingWords: (count) => `Showing ${count} ${count === 1 ? 'word' : 'words'}`,
    clickCardToFlip: 'Click a card to flip',
    flipAll: 'Flip all',
    flipAllToFront: 'Flip all to front',
    noMatchingWords: 'No matching words',
    noMatchingHint:
      'Try switching status filters, clearing your search, or choosing another book.',
    loadMore: (remaining) => `Load more (${remaining} remaining)`,
    flipCue: 'Flip',
    flipBackCue: 'Back ↺',
    stemPrefix: 'Stem: ',
    baseForm: 'Base form',
    searchOnGoogle: (word) => `Search "${word}" on Google`,
    lookupCountShort: (count) => `${count} ${count === 1 ? 'lookup' : 'lookups'}`,
    lastLookupSummary: (date, count) =>
      `Last lookup: ${date} (${count} ${count === 1 ? 'lookup' : 'lookups'})`,
    showMoreSentences: (count) =>
      `Show ${count} more ${count === 1 ? 'sentence' : 'sentences'}`,
    hidePrevSentences: 'Hide previous sentences',
    noContext: '(No context sentence)',
    unknownBook: 'Unknown Book',
    colWordStem: 'Word / Stem',
    colLatestContext: 'Latest Context',
    colBookDate: 'Book / Date',
    colStatus: 'Status',
    cardAriaLabel: (word) => `${word}, click to flip`,

    loading: 'Loading...',
    welcomeTitle: 'Load Your Kindle vocab.db',
    welcomeDesc:
      'Browse and review your Kindle vocabulary lookups with flip cards locally in your browser, and export directly to Anki (.apkg / .tsv).',
    dropzoneIdle: 'Click to choose a file, or drag & drop your vocabulary DB here',
    dropzoneSubhint: 'Supports Kindle vocab.db and KOReader vocabulary_builder.sqlite3',
    dropzoneParsing: 'Parsing database...',
    kindleSourceTitle: 'Where to find your vocabulary database',
    kindleSourceGuide:
      'Kindle: connect via USB, open the Kindle drive (not your computer\'s system folder), enable hidden & protected system files, and copy system → vocabulary → vocab.db. KOReader: copy koreader/settings/vocabulary_builder.sqlite3.',
    selectVocabDb: 'Select vocab.db',
    trySampleData: 'Try Sample Data',
    privacyNote: '100% local in your browser — your file is never uploaded',
    sampleBannerText:
      'Viewing sample data. You can load your own Kindle vocab.db anytime.',
    loadVocabDbBtn: 'Load vocab.db',
    uploadModalTitle: 'Load or Update vocab.db',
    currentFileLabel: 'Current: ',
    uploadModalDesc:
      'Everything runs locally in your browser without uploading files. When loading an updated vocab.db, any word statuses you changed here will be preserved automatically.',
    uploadDropzoneIdle: 'Click to select or drag a new vocab.db here',
    uploadDropzoneLastFile: (fileName) => `Last loaded file: ${fileName}`,
    uploadDropzoneDefaultHint: 'Select your backed-up vocab.db file',
    clearLoadedFile: 'Clear Loaded File',
    cancel: 'Cancel',
    sampleFileName: 'sample-vocab.db (Sample)',

    exportModalTitle: 'Export to Anki (Basic Cards)',
    exportModalSubtitle: (count) =>
      `Packages all ${count} currently filtered ${count === 1 ? 'word' : 'words'} into a single file using the latest context sentence.`,
    formatLabel: 'Format',
    apkgTitle: '.apkg Deck',
    apkgDesc: '1-click import',
    tsvTitle: '.tsv Table',
    tsvDesc: 'Custom fields',
    deckNameLabel: 'Anki Deck Name',
    fileNameLabel: 'File Name',
    defaultDeckName: 'Kindle Vocab',
    safeReimportHint: 'Safe to re-import without duplicates or progress reset',
    cardPreviewTitle: 'Card Preview (click to flip)',
    sideFront: 'Side: Front',
    sideBack: 'Side: Back',
    frontTag: 'Front',
    backTag: 'Back',
    clickToFlipHint: 'Click to flip ↻',
    flipBackHint: 'Flip back ↺',
    recallHint: 'Recall the meaning from context',
    sourcePrefix: 'Source: ',
    downloadBtn: (file) => `Download ${file}`,
    exporting: 'Exporting...',
    exportFailed: 'Export failed. Please try again.',

    aboutTitle: 'About Kindle Vocab',
    aboutP1:
      'This tool parses your Kindle vocab.db entirely inside your browser using WebAssembly (sql.js). Your database and study progress stay locally in your browser and are never uploaded to any server.',
    aboutP2:
      'Review words with flip cards or a compact table, organize statuses (Learning, Mastered, Hidden), and export filtered decks to Anki as .apkg or .tsv files.',
    aboutP3:
      'This app does not include a built-in dictionary and links to Google Search instead. I wish it had one too, yet Google Search keeps the tool simple and works flexibly across any language. From another perspective, although it adds a small step, trying to retrieve a word from memory is what strengthens retention—so delaying the answer by a moment may actually help you remember it better. 😉',

    toastLoaded: (fileName, count) => `Loaded ${fileName} (${count} words)`,
    toastSampleLoaded:
      'Sample data loaded. Load your own vocab.db anytime from the header.',
    toastCleared: 'Loaded database cleared',
    toastStatusUpdated: (label) => `Status updated to ${label}`,
    toastStatusReset: 'Reset to vocab.db default status',
    toastExportSuccess: (file, count) => `Downloaded ${file} (${count} cards)`,
    errInvalidSqlite:
      'Could not read this file. Please select a valid SQLite vocab.db file.',
    errMissingWordsTable:
      'Unrecognized database format (expected Kindle WORDS table or KOReader vocabulary table). Please select Kindle vocab.db or KOReader vocabulary_builder.sqlite3.',
    errParseFailed: 'Failed to parse vocab.db.',

    langNames: {
      en: 'English',
      ja: 'Japanese',
      zh: 'Chinese',
      fr: 'French',
      de: 'German',
      es: 'Spanish',
      it: 'Italian',
      ko: 'Korean',
      pt: 'Portuguese',
      ru: 'Russian',
    },
    unknownLang: 'Unknown',
  },

  'zh-TW': {
    htmlLang: 'zh-Hant',
    pageTitle: 'Kindle 生字本 — vocab.db 檢視與 Anki 匯出',
    appName: 'Kindle 生字本',
    appSubtitle: 'vocab.db 本機檢視與 Anki 匯出',

    load: '更新',
    loadOrUpdateTooltip: '載入或更新 vocab.db',
    exportAnki: '匯出 Anki',
    ankiShort: 'Anki',
    light: '淺色',
    dark: '深色',
    switchToLight: '切換至淺色模式',
    switchToDark: '切換至深色模式',
    uiLanguage: '介面語言',

    statusLearning: '學習中',
    statusMastered: '已掌握',
    statusAll: '全部',
    statusAllActive: '全部（不含隱藏）',
    statusHidden: '已隱藏',
    statusHideAction: '隱藏',
    resetDefaultTooltip: '回復為 Kindle 預設狀態',

    sectionStatus: '學習狀態',
    sectionLanguage: '語言',
    allLanguages: '全部',
    sectionBooks: (count) => `書籍來源（${count}）`,
    allBooks: '全部書籍',
    filtersTitle: '篩選條件',
    close: '關閉',

    totalWords: '總單字數',
    todayDelta: (count) => `今日 +${count}`,
    expandCharts: '展開進度圖表',
    collapseCharts: '收起進度圖表',
    masteryRatioTitle: '掌握比例',
    masteryRateLabel: '掌握率',
    trendTitle: '已掌握累計趨勢',
    trendRangeDelta: (daysLabel, delta) =>
      delta > 0 ? `${daysLabel}共增加 +${delta} 字` : `${daysLabel}趨勢紀錄`,
    trendFirstDayHint: '每日進度會隨學習自動累積記錄',
    trendSinglePointLabel: (count) => `今日：${count}`,
    range7d: '7天',
    range30d: '30天',
    rangeAll: '全部',
    range7dDesc: '近 7 天',
    range30dDesc: '近 30 天',
    rangeAllDesc: '累計至今',
    allScopeLabel: '全部單字',

    dailyTitle: '今日單字',
    dailySubtitleDefault: '優先挑選 7 天前單字',
    dailySubtitleBonus: (round, max) => `今日加碼第 ${round} / ${max} 輪`,
    dailyCollapse: '收起',
    dailyExpand: '展開',
    dailyMarkMastered: '已掌握',
    dailySwap: '換一個',
    dailyNoMoreToSwap: '沒有其他學習中的單字可替換',
    dailySwipeHint: '← 左右滑動瀏覽今日單字卡 →',
    dailyDaysAgo: (days) => `${days} 天前`,
    dailyTodayTag: '今天',
    dailyAllWordsMasteredTitle: '全部單字都已掌握！',
    dailyAllWordsMasteredSub: '太厲害了，目前已經沒有待複習的學習中單字。',
    dailyRoundDoneTitle: (count) => `太棒了！本輪 ${count} 個今日單字已全部掌握！`,
    dailyRoundDoneSub: (totalToday) =>
      `今天已累積完成 ${totalToday} 個今日單字，繼續保持這份好節奏！`,
    dailyFinalDoneTitle: (totalToday) =>
      `太厲害了！今日 ${totalToday} 個單字挑戰全部圓滿完成！`,
    dailyFinalDoneSub:
      '今天已經完成 2 次額外加碼複習，讓大腦好好沉澱一下，明天再來繼續！',
    dailyFiveMoreBtn: '再來 5 個',

    searchPlaceholder: '搜尋單字、原型、例句或書名...',
    clearSearch: '清除搜尋',
    filterBtn: '篩選',
    sortLabel: '排序方式',
    sortNewest: '最新查詢',
    sortOldest: '最舊查詢',
    sortMostLookups: '查詢次數',
    sortAlpha: '字母 A → Z',
    sortRecentFlipped: '最近翻過',
    refreshFlipOrder: '更新排序',
    viewCards: '翻卡',
    viewTable: '表格',

    showingWords: (count) => `顯示 ${count} 個單字`,
    clickCardToFlip: '點一下卡片翻面查詞',
    flipAll: '全部翻面',
    flipAllToFront: '全部翻回正面',
    noMatchingWords: '沒有符合條件的單字',
    noMatchingHint: '試試看切換其他學習狀態、清除搜尋關鍵字或變更書籍篩選。',
    loadMore: (remaining) => `載入更多（剩餘 ${remaining} 個單字）`,
    flipCue: '翻面查詞',
    flipBackCue: '翻回正面 ↺',
    stemPrefix: '原型：',
    baseForm: '原型同單字',
    searchOnGoogle: (word) => `在 Google 搜尋「${word}」`,
    lookupCountShort: (count) => `查 ${count} 次`,
    lastLookupSummary: (date, count) => `最後查詢：${date}（共查 ${count} 次）`,
    showMoreSentences: (count) => `查看其餘 ${count} 條歷史例句`,
    hidePrevSentences: '收起其餘歷史例句',
    noContext: '（無上下文例句）',
    unknownBook: '未知書籍',
    colWordStem: '單字 / 原型',
    colLatestContext: '最新上下文例句',
    colBookDate: '書籍 / 時間',
    colStatus: '狀態',
    cardAriaLabel: (word) => `${word}，點擊翻面`,

    loading: '載入中...',
    welcomeTitle: '載入你的 Kindle vocab.db',
    welcomeDesc:
      '純前端本機解析，以翻卡或表格瀏覽你在 Kindle 查過的生字與例句，並支援匯出 Anki（.apkg / .tsv）。',
    dropzoneIdle: '點擊選擇檔案，或將生字資料庫拖曳到此處',
    dropzoneSubhint: '支援 Kindle vocab.db 與 KOReader vocabulary_builder.sqlite3',
    dropzoneParsing: '正在解析資料庫...',
    kindleSourceTitle: '如何取得生字資料庫？',
    kindleSourceGuide:
      'Kindle：以 USB 連接電腦並開啟「Kindle 磁碟機」（非電腦本機 system 資料夾），顯示隱藏系統檔後從「system → vocabulary」複製 vocab.db。KOReader：從「koreader/settings/vocabulary_builder.sqlite3」複製。',
    selectVocabDb: '選擇 vocab.db 檔案',
    trySampleData: '先載入範例資料體驗',
    privacyNote: '檔案僅在您的瀏覽器本機解析，完全不會上傳至網路',
    sampleBannerText:
      '目前正在瀏覽範例資料，隨時可匯入自己的 Kindle vocab.db。',
    loadVocabDbBtn: '匯入 vocab.db',
    uploadModalTitle: '載入或更新 vocab.db',
    currentFileLabel: '目前檔案：',
    uploadModalDesc:
      '所有解析都在瀏覽器本機完成，檔案不會上傳到伺服器。匯入新版 vocab.db 時，您在網頁上已設定好的單字狀態會自動保留。',
    uploadDropzoneIdle: '點擊選擇或拖曳新的 vocab.db 到此處',
    uploadDropzoneLastFile: (fileName) => `上次載入檔案：${fileName}`,
    uploadDropzoneDefaultHint: '請選擇你備份好的 vocab.db 檔案',
    clearLoadedFile: '清除已載入檔案',
    cancel: '取消',
    sampleFileName: 'sample-vocab.db（範例資料）',

    exportModalTitle: '匯出至 Anki（基本問答卡）',
    exportModalSubtitle: (count) =>
      `將目前篩選出的 ${count} 個單字打包成 1 個檔案，每個單字保留最新一條例句。`,
    formatLabel: '匯出格式',
    apkgTitle: '.apkg 牌組',
    apkgDesc: '雙擊一鍵匯入',
    tsvTitle: '.tsv 表格',
    tsvDesc: '自訂對應欄位',
    deckNameLabel: 'Anki 牌組名稱',
    fileNameLabel: '下載檔名',
    defaultDeckName: 'Kindle生字本',
    safeReimportHint: '重複匯入不重複建卡、不洗複習進度',
    cardPreviewTitle: '卡片預覽（點一下翻頁看答案）',
    sideFront: '目前：正面',
    sideBack: '目前：背面',
    frontTag: '正面',
    backTag: '背面',
    clickToFlipHint: '點一下翻面 ↻',
    flipBackHint: '點一下翻回 ↺',
    recallHint: '從語境回想單字意思',
    sourcePrefix: '出處：',
    downloadBtn: (file) => `下載 ${file}`,
    exporting: '打包中...',
    exportFailed: '匯出失敗，請稍後再試。',

    aboutTitle: '關於 Kindle 生字本',
    aboutP1:
      '本工具完全於瀏覽器本機透過 WebAssembly（sql.js）解析 Kindle 的 vocab.db，您的檔案與學習進度均保存於本機瀏覽器，不會上傳至任何伺服器。',
    aboutP2:
      '支援翻卡複習、表格總覽、單字狀態管理（學習中／已掌握／隱藏），以及一鍵匯出為 Anki 的 .apkg 牌組或 .tsv 表格。',
    aboutP3:
      '本工具未內建字典，改以 Google 搜尋連結替代，這點難免有些遺憾。不過 Google 搜尋既能維持工具簡潔，也能靈活對應各種語言，權衡之下仍保留了這個做法。換個角度看，雖然多了一點小步驟，但「試著提取記憶」正是加深記憶的關鍵——稍微延遲看到答案，或許反而更有助於記住單字。 😉',

    toastLoaded: (fileName, count) => `已載入 ${fileName}（共 ${count} 個單字）`,
    toastSampleLoaded: '已載入範例資料，隨時可點右上角「更新」換成你的 vocab.db',
    toastCleared: '已清除目前載入的資料庫',
    toastStatusUpdated: (label) => `狀態已更新為「${label}」`,
    toastStatusReset: '已回復為 vocab.db 預設狀態',
    toastExportSuccess: (file, count) => `已下載 ${file}（共 ${count} 張卡片）`,
    errInvalidSqlite: '無法讀取此檔案，請確認選擇的是完整的 SQLite 格式 vocab.db 檔案。',
    errMissingWordsTable:
      '無法辨識此資料庫格式（找不到 Kindle 的 WORDS 或 KOReader 的 vocabulary 資料表）。請選擇 Kindle 的 vocab.db 或 KOReader 的 vocabulary_builder.sqlite3。',
    errParseFailed: '解析 vocab.db 時發生未知錯誤。',

    langNames: {
      en: '英文',
      ja: '日文',
      zh: '中文',
      fr: '法文',
      de: '德文',
      es: '西班牙文',
      it: '義大利文',
      ko: '韓文',
      pt: '葡萄牙文',
      ru: '俄文',
    },
    unknownLang: '未知',
  },

  ja: {
    htmlLang: 'ja',
    pageTitle: 'Kindle 単語帳 — vocab.db ビューアー & Anki エクスポート',
    appName: 'Kindle 単語帳',
    appSubtitle: 'vocab.db ローカル閲覧・Anki 書き出し',

    load: '読込',
    loadOrUpdateTooltip: 'vocab.db を読み込む／更新',
    exportAnki: 'Anki 書き出し',
    ankiShort: 'Anki',
    light: 'ライト',
    dark: 'ダーク',
    switchToLight: 'ライトモードに切替',
    switchToDark: 'ダークモードに切替',
    uiLanguage: '表示言語',

    statusLearning: '学習中',
    statusMastered: '習得済み',
    statusAll: 'すべて',
    statusAllActive: 'すべて（非表示除く）',
    statusHidden: '非表示',
    statusHideAction: '非表示',
    resetDefaultTooltip: 'Kindle の初期状態に戻す',

    sectionStatus: '学習ステータス',
    sectionLanguage: '言語',
    allLanguages: 'すべて',
    sectionBooks: (count) => `書籍（${count}）`,
    allBooks: 'すべての書籍',
    filtersTitle: 'フィルター',
    close: '閉じる',

    totalWords: '総単語数',
    todayDelta: (count) => `今日 +${count}`,
    expandCharts: 'グラフを表示',
    collapseCharts: 'グラフを閉じる',
    masteryRatioTitle: '習得割合',
    masteryRateLabel: '習得率',
    trendTitle: '習得済みの推移',
    trendRangeDelta: (daysLabel, delta) =>
      delta > 0 ? `${daysLabel}で +${delta} 語増加` : `${daysLabel}の推移`,
    trendFirstDayHint: '学習に合わせて毎日の進捗が自動で記録されます',
    trendSinglePointLabel: (count) => `今日：${count}`,
    range7d: '7日',
    range30d: '30日',
    rangeAll: '全期間',
    range7dDesc: '過去 7 日間',
    range30dDesc: '過去 30 日間',
    rangeAllDesc: '全期間',
    allScopeLabel: 'すべての単語',

    dailyTitle: '今日の単語',
    dailySubtitleDefault: '7日以上前の単語を優先表示',
    dailySubtitleBonus: (round, max) => `追加チャレンジ ${round} / ${max}`,
    dailyCollapse: '閉じる',
    dailyExpand: '開く',
    dailyMarkMastered: '習得済み',
    dailySwap: '変更',
    dailyNoMoreToSwap: '入れ替え可能な学習中の単語がありません',
    dailySwipeHint: '← 左右にスワイプして今日のカードを確認 →',
    dailyDaysAgo: (days) => `${days}日前`,
    dailyTodayTag: '今日',
    dailyAllWordsMasteredTitle: 'すべての単語を習得しました！',
    dailyAllWordsMasteredSub: '素晴らしいです！現在、学習中の単語はありません。',
    dailyRoundDoneTitle: (count) => `お見事！今日の ${count} 語をすべて習得しました！`,
    dailyRoundDoneSub: (totalToday) =>
      `今日はこれまでに ${totalToday} 語を達成しました。この調子で続けましょう！`,
    dailyFinalDoneTitle: (totalToday) =>
      `素晴らしい！今日の ${totalToday} 語チャレンジを完全制覇しました！`,
    dailyFinalDoneSub:
      '本日の追加チャレンジ2回もすべて完了です。しっかり定着させて、また明日続けましょう！',
    dailyFiveMoreBtn: 'あと 5 語',

    searchPlaceholder: '単語・原形・例文・書名で検索...',
    clearSearch: '検索をクリア',
    filterBtn: '絞込',
    sortLabel: '並び替え',
    sortNewest: '新しい順',
    sortOldest: '古い順',
    sortMostLookups: '検索回数順',
    sortAlpha: 'A → Z',
    sortRecentFlipped: '最近めくった順',
    refreshFlipOrder: '並び順を更新',
    viewCards: 'カード',
    viewTable: '一覧表',

    showingWords: (count) => `${count} 件の単語を表示中`,
    clickCardToFlip: 'カードをクリックして裏返す',
    flipAll: 'すべて裏返す',
    flipAllToFront: 'すべて表に戻す',
    noMatchingWords: '一致する単語がありません',
    noMatchingHint:
      'ステータスや書籍フィルターを切り替えるか、検索キーワードをクリアしてみてください。',
    loadMore: (remaining) => `さらに表示（残り ${remaining} 件）`,
    flipCue: '裏返す',
    flipBackCue: '表に戻す ↺',
    stemPrefix: '原形：',
    baseForm: '原形と同じ',
    searchOnGoogle: (word) => `Google で「${word}」を検索`,
    lookupCountShort: (count) => `${count} 回検索`,
    lastLookupSummary: (date, count) => `最終検索：${date}（計 ${count} 回）`,
    showMoreSentences: (count) => `他 ${count} 件の履歴例文を表示`,
    hidePrevSentences: '履歴例文を閉じる',
    noContext: '（例文なし）',
    unknownBook: '不明な書籍',
    colWordStem: '単語 / 原形',
    colLatestContext: '最新の例文',
    colBookDate: '書籍 / 日付',
    colStatus: 'ステータス',
    cardAriaLabel: (word) => `${word}、クリックして裏返す`,

    loading: '読み込み中...',
    welcomeTitle: 'Kindle の vocab.db を読み込む',
    welcomeDesc:
      'ブラウザ上でローカルに Kindle の単語履歴を解析し、フラッシュカードで復習したり Anki（.apkg / .tsv）へ書き出せます。',
    dropzoneIdle: 'クリックしてファイルを選択、または単語データベースをドラッグ＆ドロップ',
    dropzoneSubhint: 'Kindle の vocab.db および KOReader の vocabulary_builder.sqlite3 に対応',
    dropzoneParsing: 'データベースを解析中...',
    kindleSourceTitle: '単語データベースの取得方法',
    kindleSourceGuide:
      'Kindle：USB 接続で Kindle ドライブ（PC 本体のシステムフォルダではありません）を開き、隠しシステムファイルを表示して「system → vocabulary → vocab.db」をコピー。KOReader：「koreader/settings/vocabulary_builder.sqlite3」をコピーしてください。',
    selectVocabDb: 'vocab.db を選択',
    trySampleData: 'サンプルデータで試す',
    privacyNote: '処理はすべてブラウザ内で完結し、ファイルは一切アップロードされません',
    sampleBannerText:
      'サンプルデータを表示中です。いつでもご自身の Kindle vocab.db に切り替えられます。',
    loadVocabDbBtn: 'vocab.db を読み込む',
    uploadModalTitle: 'vocab.db の読み込み／更新',
    currentFileLabel: '現在のファイル：',
    uploadModalDesc:
      'すべての処理はブラウザ内でローカルに実行されます。新しい vocab.db を読み込んでも、ここで変更した学習ステータスは自動的に保持されます。',
    uploadDropzoneIdle: 'クリックして選択、または新しい vocab.db をドロップ',
    uploadDropzoneLastFile: (fileName) => `前回の読み込みファイル：${fileName}`,
    uploadDropzoneDefaultHint: 'バックアップ済みの vocab.db ファイルを選択してください',
    clearLoadedFile: '読み込みデータを消去',
    cancel: 'キャンセル',
    sampleFileName: 'sample-vocab.db（サンプル）',

    exportModalTitle: 'Anki へ書き出し（基本カード）',
    exportModalSubtitle: (count) =>
      `現在絞り込まれている ${count} 件の単語を 1 つのファイルにまとめます（各単語につき最新の例文 1 件を使用）。`,
    formatLabel: '出力形式',
    apkgTitle: '.apkg デッキ',
    apkgDesc: 'ワンクリック取込',
    tsvTitle: '.tsv 表形式',
    tsvDesc: 'フィールド指定',
    deckNameLabel: 'Anki デッキ名',
    fileNameLabel: 'ファイル名',
    defaultDeckName: 'Kindle単語帳',
    safeReimportHint: '再インポートしても重複せず学習履歴も保持されます',
    cardPreviewTitle: 'カードプレビュー（クリックで裏返し）',
    sideFront: '表示中：表面',
    sideBack: '表示中：裏面',
    frontTag: '表面',
    backTag: '裏面',
    clickToFlipHint: 'クリックで裏返す ↻',
    flipBackHint: 'クリックで表へ ↺',
    recallHint: '文脈から単語の意味を思い出しましょう',
    sourcePrefix: '出典：',
    downloadBtn: (file) => `${file} をダウンロード`,
    exporting: '作成中...',
    exportFailed: '書き出しに失敗しました。もう一度お試しください。',

    aboutTitle: 'Kindle 単語帳について',
    aboutP1:
      'このツールは WebAssembly（sql.js）を使用して、Kindle の vocab.db をブラウザ内で直接解析します。ファイルや学習ステータスが外部サーバーへ送信されることはありません。',
    aboutP2:
      'フラッシュカードや一覧表での復習、ステータス管理（学習中・習得済み・非表示）、および Anki 用の .apkg / .tsv 書き出しに対応しています。',
    aboutP3:
      '本ツールには辞書機能がなく、代わりに Google 検索リンクを提供している点は少し残念に思われるかもしれません。ただ、Google 検索なら仕組みをシンプルに保ちつつ、あらゆる言語に柔軟に対応できるため、検討のうえこの形を選びました。視点を変えれば、ひと手間増える分「思い出そうとする過程」が記憶の定着を促すため、答えを見るタイミングが少し遅れることも案外プラスに働くかもしれません。 😉',

    toastLoaded: (fileName, count) => `${fileName} を読み込みました（${count} 件）`,
    toastSampleLoaded:
      'サンプルデータを読み込みました。右上の「読込」からご自身の vocab.db に変更できます。',
    toastCleared: '読み込み済みデータを消去しました',
    toastStatusUpdated: (label) => `ステータスを「${label}」に変更しました`,
    toastStatusReset: 'vocab.db の初期状態に戻しました',
    toastExportSuccess: (file, count) => `${file} をダウンロードしました（${count} 枚）`,
    errInvalidSqlite:
      'ファイルを読み込めませんでした。正しい SQLite 形式の vocab.db を選択してください。',
    errMissingWordsTable:
      '対応していないデータベース形式です（Kindle の WORDS テーブルまたは KOReader の vocabulary テーブルが見つかりません）。Kindle の vocab.db または KOReader の vocabulary_builder.sqlite3 を選択してください。',
    errParseFailed: 'vocab.db の解析に失敗しました。',

    langNames: {
      en: '英語',
      ja: '日本語',
      zh: '中国語',
      fr: 'フランス語',
      de: 'ドイツ語',
      es: 'スペイン語',
      it: 'イタリア語',
      ko: '韓国語',
      pt: 'ポルトガル語',
      ru: 'ロシア語',
    },
    unknownLang: '不明',
  },
};
