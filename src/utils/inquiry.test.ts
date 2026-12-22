import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildQuoteMessage,
  buildRepairMessage,
  buildWhatsAppUrl,
  filterCatalogItems,
  generateRepairTagSvg,
  isValidIranMobileOrPhone,
  moveLayer,
  normalizeIranPhone,
  type TagLayerConfig,
} from './inquiry';

test('filterCatalogItems filters by brand, category, and search query', () => {
  const jackLockstitch = filterCatalogItems(undefined, 'lockstitch', 'JACK', '');
  assert.ok(jackLockstitch.length >= 2);
  assert.ok(jackLockstitch.every((m) => m.brand === 'JACK' && m.category === 'lockstitch'));

  const jukiSearch = filterCatalogItems(undefined, 'all', 'ALL', 'DDL-8700');
  assert.equal(jukiSearch.length, 1);
  assert.equal(jukiSearch[0].brand, 'JUKI');

  const noResult = filterCatalogItems(undefined, 'steam', 'SINSIM', '');
  assert.equal(noResult.length, 0);
});

test('normalizeIranPhone converts Persian and Arabic digits cleanly', () => {
  assert.equal(normalizeIranPhone('۰۹۱۲-۹۶۰ ۷۵۷۹'), '09129607579');
  assert.equal(normalizeIranPhone('٠٩٣٥٣٤٤١٩٤٠'), '09353441940');
  assert.equal(isValidIranMobileOrPhone('۰۹۱۲-۹۶۰۷۵۷۹'), true);
  assert.equal(isValidIranMobileOrPhone('12345'), false);
});

test('buildQuoteMessage includes all selected workshop details and sales contact', () => {
  const msg = buildQuoteMessage({
    machineType: 'چرخ راسته‌دوز',
    brandPreference: 'JACK',
    workshopSize: 'تولیدی بزرگ',
    city: 'کرج',
    contactName: 'تولیدی بهار',
    phone: '۰۹۱۲۹۶۰۷۵۷۹',
  });
  assert.match(msg, /البرز جک/);
  assert.match(msg, /JACK/);
  assert.match(msg, /تولیدی بزرگ/);
  assert.match(msg, /کرج/);
  assert.match(msg, /09129607579/);
  const url = buildWhatsAppUrl(msg);
  assert.ok(url.startsWith('https://wa.me/989129607579?text='));
});

test('buildRepairMessage resolves symptom label and optional error code', () => {
  const msg = buildRepairMessage({
    symptomId: 'board_servo',
    machineModel: 'JACK A4B',
    errorCode: 'E07',
    city: 'سراسیاب ملارد',
    contactName: 'مزون نگین',
    phone: '09353441940',
  });
  assert.match(msg, /برد و سرووموتور/);
  assert.match(msg, /E07/);
  assert.match(msg, /سراسیاب ملارد/);
});

test('moveLayer reorders SVG layers and generateRepairTagSvg escapes untrusted text', () => {
  const layers: TagLayerConfig[] = [
    { id: 'frame', label: 'قاب', visible: true },
    { id: 'brandHeader', label: 'سرلوحه', visible: true },
    { id: 'deviceSlot', label: 'دستگاه', visible: false },
  ];
  const moved = moveLayer(layers, 'brandHeader', 'up');
  assert.equal(moved[0].id, 'brandHeader');

  const svg = generateRepairTagSvg({
    layers,
    brandTitle: 'البرز جک <script>alert(1)</script>',
    subtitle: 'نماینده فروش و تعمیرات',
    deviceModel: 'JACK A4B',
    ticketCode: 'AJ-1042',
    accentColor: '#0284C7',
    surfaceColor: '#0F172A',
  });
  assert.ok(!svg.includes('<script>'));
  assert.ok(svg.includes('&lt;script&gt;'));
  assert.ok(!svg.includes('layer-device-slot'));
});
