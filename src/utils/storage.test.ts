import test from 'node:test';
import assert from 'node:assert/strict';
import {
  deleteLocalQuote,
  deleteLocalRepair,
  loadFavoriteIds,
  loadLocalQuotes,
  loadLocalRepairs,
  saveLocalQuote,
  saveLocalRepair,
  STORAGE_KEYS,
  toggleFavoriteId,
} from './storage';

function createMemoryStorage() {
  const map = new Map<string, string>();
  return {
    getItem(key: string) {
      return map.has(key) ? map.get(key)! : null;
    },
    setItem(key: string, value: string) {
      map.set(key, value);
    },
  };
}

test('toggleFavoriteId persists additions and removals', () => {
  const storage = createMemoryStorage();
  const afterAdd = toggleFavoriteId([], 'jack-a4b', storage);
  assert.deepEqual(afterAdd, ['jack-a4b']);
  assert.deepEqual(loadFavoriteIds(storage), ['jack-a4b']);

  const afterRemove = toggleFavoriteId(afterAdd, 'jack-a4b', storage);
  assert.deepEqual(afterRemove, []);
  assert.deepEqual(loadFavoriteIds(storage), []);
});

test('local quote save, load, and delete work cleanly', () => {
  const storage = createMemoryStorage();
  const saved = saveLocalQuote(
    {
      machineType: 'جک A4B دینام سرخود',
      brandPreference: 'JACK',
      workshopSize: 'کارگاه کوچک',
      city: 'سراسیاب ملارد',
      contactName: 'تولیدی بهار',
      phone: '09129607579',
      message: 'متن تست پیش‌فاکتور',
    },
    storage,
  );

  const list = loadLocalQuotes(storage);
  assert.equal(list.length, 1);
  assert.equal(list[0].id, saved.id);
  assert.equal(list[0].contactName, 'تولیدی بهار');

  const afterDelete = deleteLocalQuote(saved.id, storage);
  assert.equal(afterDelete.length, 0);
  assert.equal(loadLocalQuotes(storage).length, 0);
});

test('local repair save, load, delete, and corrupt JSON fallback', () => {
  const storage = createMemoryStorage();
  storage.setItem(STORAGE_KEYS.repairs, '{broken-json');
  assert.deepEqual(loadLocalRepairs(storage), []);

  const saved = saveLocalRepair(
    {
      symptomId: 'board_servo',
      symptomLabel: 'برد و سرووموتور',
      machineModel: 'JACK A4B',
      errorCode: 'E07',
      city: 'کرج',
      contactName: 'مزون نگین',
      phone: '09353441940',
      message: 'متن تست تعمیرات',
    },
    storage,
  );
  assert.equal(loadLocalRepairs(storage).length, 1);

  const afterDelete = deleteLocalRepair(saved.id, storage);
  assert.equal(afterDelete.length, 0);
});
