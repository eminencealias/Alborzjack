import {
  CATALOG_ITEMS,
  CONTACT_INFO,
  REPAIR_SYMPTOMS,
  type BrandName,
  type CategoryId,
  type MachineItem,
} from '../data/catalog';

export type WorkshopSize = 'مزون خانگی' | 'کارگاه کوچک' | 'تولیدی بزرگ';
export type ServiceCity = 'سراسیاب ملارد' | 'مارلیک' | 'کرج' | 'تهران' | 'سایر شهرها';

export interface QuoteDraft {
  machineType: string;
  brandPreference: BrandName | 'پیشنهاد کارشناس';
  workshopSize: WorkshopSize;
  city: ServiceCity;
  contactName: string;
  phone: string;
  notes?: string;
}

export interface RepairDraft {
  symptomId: string;
  machineModel: string;
  errorCode?: string;
  city: ServiceCity;
  contactName: string;
  phone: string;
  notes?: string;
}

export function filterCatalogItems(
  items: MachineItem[] = CATALOG_ITEMS,
  category: CategoryId = 'all',
  brand: BrandName | 'ALL' = 'ALL',
  searchQuery = '',
): MachineItem[] {
  const q = searchQuery.trim().toLowerCase();
  return items.filter((item) => {
    const matchCategory = category === 'all' || item.category === category;
    const matchBrand = brand === 'ALL' || item.brand === brand;
    const matchSearch =
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.sku.toLowerCase().includes(q) ||
      item.brand.toLowerCase().includes(q) ||
      item.subtitle.toLowerCase().includes(q) ||
      item.specs.some((s) => s.toLowerCase().includes(q));
    return matchCategory && matchBrand && matchSearch;
  });
}

export function normalizeIranPhone(input: string): string {
  const persianDigits = '۰۱۲۳۴۵۶۷۸۹';
  const arabicDigits = '٠١٢٣٤٥٦٧٨٩';
  const ascii = input
    .split('')
    .map((ch) => {
      const pIdx = persianDigits.indexOf(ch);
      if (pIdx !== -1) return String(pIdx);
      const aIdx = arabicDigits.indexOf(ch);
      if (aIdx !== -1) return String(aIdx);
      return ch;
    })
    .join('')
    .replace(/[\s\-()]+/g, '');
  return ascii;
}

export function isValidIranMobileOrPhone(input: string): boolean {
  const cleaned = normalizeIranPhone(input);
  return /^(\+98|0)?9\d{9}$/.test(cleaned) || /^0\d{10}$/.test(cleaned);
}

export function buildQuoteMessage(draft: QuoteDraft): string {
  const lines = [
    `سلام، درخواست استعلام قیمت و مشاوره خرید از «${CONTACT_INFO.brandFa}» دارم:`,
    `- دستگاه / دسته: ${draft.machineType || 'تعیین نشده'}`,
    `- برند مورد نظر: ${draft.brandPreference}`,
    `- مقیاس کارگاه: ${draft.workshopSize}`,
    `- محدوده / شهر: ${draft.city}`,
  ];
  if (draft.contactName.trim()) {
    lines.push(`- نام / کارگاه: ${draft.contactName.trim()}`);
  }
  if (draft.phone.trim()) {
    lines.push(`- شماره تماس: ${normalizeIranPhone(draft.phone)}`);
  }
  if (draft.notes?.trim()) {
    lines.push(`- توضیحات تکمیلی: ${draft.notes.trim()}`);
  }
  lines.push(`(ارجاع به واحد فروش: ${CONTACT_INFO.phones.sales.display})`);
  return lines.join('\n');
}

export function buildRepairMessage(draft: RepairDraft): string {
  const symptom =
    REPAIR_SYMPTOMS.find((s) => s.id === draft.symptomId)?.label ?? draft.symptomId;
  const lines = [
    `سلام، درخواست اعزام تعمیرکار / عیب‌یابی فوری از «${CONTACT_INFO.brandFa}» دارم:`,
    `- نشانه خرابی: ${symptom}`,
    `- مدل دستگاه: ${draft.machineModel.trim() || 'ثبت نشده'}`,
  ];
  if (draft.errorCode?.trim()) {
    lines.push(`- کد خطا روی پنل: ${draft.errorCode.trim()}`);
  }
  lines.push(`- محدوده / شهر: ${draft.city}`);
  if (draft.contactName.trim()) {
    lines.push(`- نام / کارگاه: ${draft.contactName.trim()}`);
  }
  if (draft.phone.trim()) {
    lines.push(`- شماره تماس: ${normalizeIranPhone(draft.phone)}`);
  }
  if (draft.notes?.trim()) {
    lines.push(`- توضیحات: ${draft.notes.trim()}`);
  }
  lines.push(`(واحد تعمیرات: ${CONTACT_INFO.phones.repair.display})`);
  return lines.join('\n');
}

export function buildWhatsAppUrl(message: string, targetNumber?: string): string {
  const phone = targetNumber || CONTACT_INFO.whatsappNumber;
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export function buildSmsUrl(message: string, phoneNumber?: string): string {
  const phone = phoneNumber || CONTACT_INFO.phones.sales.raw;
  return `sms:${phone}?body=${encodeURIComponent(message)}`;
}

export interface TagLayerConfig {
  id: 'frame' | 'brandHeader' | 'deviceSlot' | 'phonesBlock' | 'qrFooter';
  label: string;
  visible: boolean;
}

export function moveLayer<T extends { id: string }>(
  layers: T[],
  id: string,
  direction: 'up' | 'down',
): T[] {
  const idx = layers.findIndex((l) => l.id === id);
  if (idx === -1) return layers;
  const nextIdx = direction === 'up' ? idx - 1 : idx + 1;
  if (nextIdx < 0 || nextIdx >= layers.length) return layers;
  const copy = [...layers];
  const [item] = copy.splice(idx, 1);
  copy.splice(nextIdx, 0, item);
  return copy;
}

export function escapeXml(raw: string): string {
  return raw
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function generateRepairTagSvg(params: {
  layers: TagLayerConfig[];
  brandTitle: string;
  subtitle: string;
  deviceModel: string;
  ticketCode: string;
  accentColor: string;
  surfaceColor: string;
}): string {
  const accent = /^#[0-9a-fA-F]{6}$/.test(params.accentColor)
    ? params.accentColor
    : '#0284C7';
  const surface = /^#[0-9a-fA-F]{6}$/.test(params.surfaceColor)
    ? params.surfaceColor
    : '#0F172A';

  const brand = escapeXml(params.brandTitle.slice(0, 48));
  const subtitle = escapeXml(params.subtitle.slice(0, 72));
  const device = escapeXml(params.deviceModel.slice(0, 48));
  const ticket = escapeXml(params.ticketCode.slice(0, 24));

  const layerMarkup: Record<TagLayerConfig['id'], string> = {
    frame: `<g id="layer-frame" data-layer-name="پس‌زمینه و قاب">
      <rect x="16" y="16" width="568" height="328" rx="18" fill="${surface}" stroke="${accent}" stroke-width="3" />
      <rect x="16" y="16" width="568" height="10" rx="5" fill="${accent}" />
    </g>`,
    brandHeader: `<g id="layer-brand-header" data-layer-name="سرلوحه برند">
      <text x="556" y="76" text-anchor="end" fill="#FFFFFF" font-family="Vazirmatn, sans-serif" font-size="32" font-weight="800">${brand}</text>
      <text x="556" y="106" text-anchor="end" fill="#CBD5E1" font-family="Vazirmatn, sans-serif" font-size="13" font-weight="500">${subtitle}</text>
      <rect x="44" y="54" width="136" height="44" rx="8" fill="${accent}" />
      <text x="112" y="81" text-anchor="middle" fill="#FFFFFF" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="600">${ticket}</text>
      <line x1="44" y1="128" x2="556" y2="128" stroke="#334155" stroke-width="1" />
    </g>`,
    deviceSlot: `<g id="layer-device-slot" data-layer-name="مشخصات دستگاه">
      <rect x="44" y="148" width="512" height="64" rx="10" fill="#1E293B" stroke="#334155" stroke-width="1" />
      <text x="536" y="173" text-anchor="end" fill="#94A3B8" font-family="Vazirmatn, sans-serif" font-size="12">دستگاه / سفارش</text>
      <text x="536" y="198" text-anchor="end" fill="#F8FAFC" font-family="Vazirmatn, sans-serif" font-size="17" font-weight="700">${device}</text>
    </g>`,
    phonesBlock: `<g id="layer-phones" data-layer-name="شماره‌های تماس">
      <text x="556" y="242" text-anchor="end" fill="#E2E8F0" font-family="Vazirmatn, sans-serif" font-size="12.5">فروش: ${CONTACT_INFO.phones.sales.display}  |  تعمیرات: ${CONTACT_INFO.phones.repair.display}</text>
      <text x="556" y="266" text-anchor="end" fill="#CBD5E1" font-family="Vazirmatn, sans-serif" font-size="12.5">مدیریت (مدیح): ${CONTACT_INFO.phones.management.display}  |  فروشگاه: ${CONTACT_INFO.phones.store.display}</text>
    </g>`,
    qrFooter: `<g id="layer-footer" data-layer-name="نشانی و برندها">
      <line x1="44" y1="286" x2="556" y2="286" stroke="#334155" stroke-width="1" />
      <text x="556" y="308" text-anchor="end" fill="#94A3B8" font-family="Vazirmatn, sans-serif" font-size="11.5">${escapeXml(CONTACT_INFO.address)}</text>
      <text x="44" y="328" text-anchor="start" fill="${accent}" font-family="IBM Plex Mono, monospace" font-size="11" font-weight="600">JACK · JUKI · ZUSUN · SUPREME · SINSIM</text>
    </g>`,
  };

  const body = params.layers
    .filter((l) => l.visible)
    .map((l) => layerMarkup[l.id])
    .join('\n  ');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 360" width="600" height="360" direction="ltr">
  ${body}
</svg>`;
}
