export interface SavedLocalQuote {
  id: number;
  machineType: string;
  brandPreference: string;
  workshopSize: string;
  city: string;
  contactName: string;
  phone: string;
  notes?: string;
  message: string;
  createdAt: string;
}

export interface SavedLocalRepair {
  id: number;
  symptomId: string;
  symptomLabel: string;
  machineModel: string;
  errorCode: string;
  city: string;
  contactName: string;
  phone: string;
  notes?: string;
  message: string;
  createdAt: string;
}

export const STORAGE_KEYS = {
  favorites: 'alborzjack_favorites',
  quotes: 'alborzjack_local_quotes',
  repairs: 'alborzjack_local_repairs',
} as const;

const MAX_SAVED_ITEMS = 30;

type StorageLike = Pick<Storage, 'getItem' | 'setItem'>;

function getDefaultStorage(): StorageLike | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
}

function readJsonArray<T>(key: string, storage: StorageLike | null = getDefaultStorage()): T[] {
  if (!storage) return [];
  try {
    const raw = storage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function writeJsonArray<T>(
  key: string,
  items: T[],
  storage: StorageLike | null = getDefaultStorage(),
): void {
  if (!storage) return;
  try {
    storage.setItem(key, JSON.stringify(items));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export function loadFavoriteIds(storage?: StorageLike | null): string[] {
  return readJsonArray<unknown>(STORAGE_KEYS.favorites, storage).filter(
    (id): id is string => typeof id === 'string',
  );
}

export function toggleFavoriteId(
  current: string[],
  itemId: string,
  storage?: StorageLike | null,
): string[] {
  const next = current.includes(itemId)
    ? current.filter((id) => id !== itemId)
    : [...current, itemId];
  writeJsonArray(STORAGE_KEYS.favorites, next, storage);
  return next;
}

export function loadLocalQuotes(storage?: StorageLike | null): SavedLocalQuote[] {
  return readJsonArray<SavedLocalQuote>(STORAGE_KEYS.quotes, storage).filter(
    (item) => item && typeof item.id === 'number' && typeof item.contactName === 'string',
  );
}

export function saveLocalQuote(
  quote: Omit<SavedLocalQuote, 'id' | 'createdAt'>,
  storage?: StorageLike | null,
): SavedLocalQuote {
  const entry: SavedLocalQuote = {
    ...quote,
    id: Date.now() + Math.floor(Math.random() * 1000),
    createdAt: new Date().toISOString(),
  };
  const next = [entry, ...loadLocalQuotes(storage)].slice(0, MAX_SAVED_ITEMS);
  writeJsonArray(STORAGE_KEYS.quotes, next, storage);
  return entry;
}

export function deleteLocalQuote(id: number, storage?: StorageLike | null): SavedLocalQuote[] {
  const next = loadLocalQuotes(storage).filter((q) => q.id !== id);
  writeJsonArray(STORAGE_KEYS.quotes, next, storage);
  return next;
}

export function loadLocalRepairs(storage?: StorageLike | null): SavedLocalRepair[] {
  return readJsonArray<SavedLocalRepair>(STORAGE_KEYS.repairs, storage).filter(
    (item) => item && typeof item.id === 'number' && typeof item.contactName === 'string',
  );
}

export function saveLocalRepair(
  repair: Omit<SavedLocalRepair, 'id' | 'createdAt'>,
  storage?: StorageLike | null,
): SavedLocalRepair {
  const entry: SavedLocalRepair = {
    ...repair,
    id: Date.now() + Math.floor(Math.random() * 1000),
    createdAt: new Date().toISOString(),
  };
  const next = [entry, ...loadLocalRepairs(storage)].slice(0, MAX_SAVED_ITEMS);
  writeJsonArray(STORAGE_KEYS.repairs, next, storage);
  return entry;
}

export function deleteLocalRepair(id: number, storage?: StorageLike | null): SavedLocalRepair[] {
  const next = loadLocalRepairs(storage).filter((r) => r.id !== id);
  writeJsonArray(STORAGE_KEYS.repairs, next, storage);
  return next;
}
