import { loadLastFileHandle, saveLastFileHandle } from './storage';

interface OpenFilePickerOptions {
  id?: string;
  multiple?: boolean;
  startIn?: FileSystemHandle | 'desktop' | 'documents' | 'downloads' | 'music' | 'pictures' | 'videos';
  excludeAcceptAllOption?: boolean;
  types?: Array<{
    description?: string;
    accept: Record<string, string[]>;
  }>;
}

interface WindowWithFilePicker extends Window {
  showOpenFilePicker?: (
    options?: OpenFilePickerOptions
  ) => Promise<FileSystemFileHandle[]>;
}

export function supportsFileSystemPicker(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof (window as WindowWithFilePicker).showOpenFilePicker === 'function'
  );
}

/**
 * Opens the native file picker using the File System Access API when available,
 * remembering the user's previously used directory via `id` and persisted `startIn` handle.
 * Returns:
 *  - `File` when a file was selected
 *  - `'cancelled'` when the user closed the picker
 *  - `'unsupported'` when the caller should fall back to `<input type="file">`
 */
export async function pickVocabDbFile(): Promise<File | 'cancelled' | 'unsupported'> {
  const picker = (window as WindowWithFilePicker).showOpenFilePicker;
  if (typeof picker !== 'function') {
    return 'unsupported';
  }

  const lastHandle = await loadLastFileHandle();
  const baseOptions: OpenFilePickerOptions = {
    id: 'kindle-vocab-db',
    multiple: false,
    excludeAcceptAllOption: false,
    types: [
      {
        description: 'Kindle Vocabulary Database',
        accept: {
          'application/x-sqlite3': ['.db', '.sqlite', '.sqlite3'],
        },
      },
    ],
  };

  try {
    let handles: FileSystemFileHandle[];
    try {
      handles = await picker(
        lastHandle ? { ...baseOptions, startIn: lastHandle } : baseOptions
      );
    } catch (err) {
      // If a stale handle causes a TypeError/NotFoundError, retry using picker id only
      if (lastHandle && (err as DOMException)?.name !== 'AbortError') {
        handles = await picker(baseOptions);
      } else {
        throw err;
      }
    }

    const handle = handles[0];
    if (!handle) return 'cancelled';

    void saveLastFileHandle(handle);
    return await handle.getFile();
  } catch (err) {
    if ((err as DOMException)?.name === 'AbortError') {
      return 'cancelled';
    }
    return 'unsupported';
  }
}
