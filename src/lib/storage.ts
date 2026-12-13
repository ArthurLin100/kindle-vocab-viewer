import type {
  DailyWordsState,
  FlipHistory,
  ProgressHistory,
  StatusOverrides,
  VocabDataset,
} from '../types/vocab';

const DB_NAME = 'kindle-vocab-viewer-db';
const DB_VERSION = 1;
const STORE_NAME = 'kv';
const DATASET_KEY = 'dataset';
const OVERRIDES_KEY = 'status_overrides';
const LAST_FILE_HANDLE_KEY = 'last_file_handle';
const PROGRESS_HISTORY_KEY = 'progress_history';
const FLIP_HISTORY_KEY = 'flip_history';
const DAILY_WORDS_KEY = 'daily_words';

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbGet<T>(key: string): Promise<T | null> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).get(key);
    req.onsuccess = () => resolve((req.result as T | undefined) ?? null);
    req.onerror = () => reject(req.error);
    tx.oncomplete = () => db.close();
  });
}

async function idbSet<T>(key: string, value: T): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(value, key);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error);
    };
  });
}

async function idbDelete(key: string): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(key);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error);
    };
  });
}

export async function loadSavedDataset(): Promise<VocabDataset | null> {
  try {
    return await idbGet<VocabDataset>(DATASET_KEY);
  } catch {
    return null;
  }
}

export async function saveDataset(dataset: VocabDataset): Promise<void> {
  await idbSet(DATASET_KEY, dataset);
}

export async function clearSavedDataset(): Promise<void> {
  await idbDelete(DATASET_KEY);
}

export async function loadStatusOverrides(): Promise<StatusOverrides> {
  try {
    return (await idbGet<StatusOverrides>(OVERRIDES_KEY)) ?? {};
  } catch {
    return {};
  }
}

export async function saveStatusOverrides(overrides: StatusOverrides): Promise<void> {
  await idbSet(OVERRIDES_KEY, overrides);
}

export async function loadLastFileHandle(): Promise<FileSystemFileHandle | null> {
  try {
    return await idbGet<FileSystemFileHandle>(LAST_FILE_HANDLE_KEY);
  } catch {
    return null;
  }
}

export async function saveLastFileHandle(handle: FileSystemFileHandle): Promise<void> {
  try {
    await idbSet(LAST_FILE_HANDLE_KEY, handle);
  } catch {
    // Ignore browsers that cannot clone FileSystemFileHandle into IndexedDB
  }
}

export async function loadProgressHistory(): Promise<ProgressHistory> {
  try {
    return (await idbGet<ProgressHistory>(PROGRESS_HISTORY_KEY)) ?? {};
  } catch {
    return {};
  }
}

export async function saveProgressHistory(history: ProgressHistory): Promise<void> {
  try {
    await idbSet(PROGRESS_HISTORY_KEY, history);
  } catch {
    // ignore storage errors
  }
}

export async function loadFlipHistory(): Promise<FlipHistory> {
  try {
    return (await idbGet<FlipHistory>(FLIP_HISTORY_KEY)) ?? {};
  } catch {
    return {};
  }
}

export async function saveFlipHistory(history: FlipHistory): Promise<void> {
  try {
    await idbSet(FLIP_HISTORY_KEY, history);
  } catch {
    // ignore storage errors
  }
}

export async function loadDailyWords(): Promise<DailyWordsState | null> {
  try {
    return await idbGet<DailyWordsState>(DAILY_WORDS_KEY);
  } catch {
    return null;
  }
}

export async function saveDailyWords(state: DailyWordsState): Promise<void> {
  try {
    await idbSet(DAILY_WORDS_KEY, state);
  } catch {
    // ignore storage errors
  }
}
