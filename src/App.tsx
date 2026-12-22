import { useMemo, useState } from 'react';
import {
  Bookmark,
  ChevronDown,
  Mail,
  MapPin,
  Menu,
  MessageSquare,
  Phone,
  Search,
  Wrench,
  X,
} from 'lucide-react';
import {
  CATALOG_ITEMS,
  CATEGORIES,
  CONTACT_INFO,
  FAQ_ITEMS,
  REGIONAL_ZONES,
  type BrandName,
  type CategoryId,
  type MachineItem,
} from './data/catalog';
import { buildWhatsAppUrl, filterCatalogItems } from './utils/inquiry';
import { loadFavoriteIds, toggleFavoriteId } from './utils/storage';
import ThreeMachineViewer from './components/ThreeMachineViewer';
import EditableTagDesigner from './components/EditableTagDesigner';
import QuoteRepairModal from './components/QuoteRepairModal';
import AccountHistoryDrawer from './components/AccountHistoryDrawer';
import { ErrorBoundary } from './components/ErrorBoundary';

const HERO_IMAGE = '/src/assets/images/hero_alborz_showroom_1797798862041.jpg';

function MachineCardVisual({ item }: { item: MachineItem }) {
  const [imgFailed, setImgFailed] = useState(false);

  if (!item.image || imgFailed) {
    return (
      <div className="flex aspect-[4/3] w-full flex-col items-center justify-center bg-gradient-to-br from-slate-100 via-sky-50 to-slate-200 p-6 text-center">
        <svg
          viewBox="0 0 120 72"
          className="h-16 w-24 text-[#0284C7]"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          aria-hidden="true"
        >
          <rect x="14" y="48" width="92" height="12" rx="4" />
          <path d="M84 48V20a6 6 0 0 0-6-6H32a6 6 0 0 0-6 6v14h14V26h30v22" />
          <line x1="33" y1="34" x2="33" y2="48" />
          <circle cx="94" cy="24" r="6" />
        </svg>
        <span className="mt-2 font-mono text-xs font-medium text-slate-600">{item.sku}</span>
      </div>
    );
  }

  return (
    <div className="aspect-[4/3] w-full overflow-hidden bg-[#F1F5F9]">
      <img
        src={item.image}
        alt={item.imageAlt}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
      />
    </div>
  );
}

function Storefront() {
  const [category, setCategory] = useState<CategoryId>('all');
  const [brand, setBrand] = useState<BrandName | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeRegionId, setActiveRegionId] = useState(REGIONAL_ZONES[0].id);
  const [openFaqId, setOpenFaqId] = useState<string>(FAQ_ITEMS[0].id);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'quote' | 'repair'>('quote');
  const [modalMachineName, setModalMachineName] = useState('');
  const [modalBrand, setModalBrand] = useState<BrandName | undefined>(undefined);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [historyRefreshToken, setHistoryRefreshToken] = useState(0);
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => loadFavoriteIds());

  const filteredItems = useMemo(
    () => filterCatalogItems(CATALOG_ITEMS, category, brand, searchQuery),
    [category, brand, searchQuery],
  );

  const activeRegion =
    REGIONAL_ZONES.find((r) => r.id === activeRegionId) ?? REGIONAL_ZONES[0];

  const openQuoteModal = (machineName = '', itemBrand?: BrandName) => {
    setModalMode('quote');
    setModalMachineName(machineName);
    setModalBrand(itemBrand);
    setModalOpen(true);
  };

  const openRepairModal = (machineName = '', itemBrand?: BrandName) => {
    setModalMode('repair');
    setModalMachineName(machineName);
    setModalBrand(itemBrand);
    setModalOpen(true);
  };

  const handleToggleFavorite = (itemId: string) => {
    setFavoriteIds((prev) => toggleFavoriteId(prev, itemId));
  };

  return (
    <div dir="rtl" className="min-h-screen bg-[#F8FAFC] pb-16 text-[#0F172A] md:pb-0">
      {/* Clean 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/90 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Single-line Brand wordmark */}
          <a
            href="#top"
            className="shrink-0 whitespace-nowrap text-xl font-extrabold tracking-tight text-[#0F172A]"
          >
            البرز جک
          </a>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav
            aria-label="ناوبری اصلی"
            className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex"
          >
            <a href="#catalog" className="shrink-0 whitespace-nowrap hover:text-[#0F172A]">
              کاتالوگ
            </a>
            <a href="#showroom-3d" className="shrink-0 whitespace-nowrap hover:text-[#0F172A]">
              نمای سه‌بعدی
            </a>
            <a href="#regions" className="shrink-0 whitespace-nowrap hover:text-[#0F172A]">
              مناطق خدمات
            </a>
            <a href="#tag-studio" className="shrink-0 whitespace-nowrap hover:text-[#0F172A]">
              برچسب تعمیر
            </a>
            <a href="#faq" className="shrink-0 whitespace-nowrap hover:text-[#0F172A]">
              پرسش‌ها
            </a>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => openQuoteModal()}
              className="shrink-0 whitespace-nowrap rounded-lg bg-[#0284C7] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0369A1]"
            >
              پیش‌فاکتور سریع
            </button>
            <button
              type="button"
              aria-label="باز کردن منو"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 md:hidden"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Nav */}
        {mobileMenuOpen && (
          <nav className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
            <div className="flex flex-col gap-2 text-sm font-medium text-slate-700">
              <a href="#catalog" onClick={() => setMobileMenuOpen(false)} className="py-1.5">
                کاتالوگ ماشین‌آلات
              </a>
              <a href="#showroom-3d" onClick={() => setMobileMenuOpen(false)} className="py-1.5">
                نمای سه‌بعدی
              </a>
              <a href="#regions" onClick={() => setMobileMenuOpen(false)} className="py-1.5">
                مناطق تحت پوشش
              </a>
              <a href="#tag-studio" onClick={() => setMobileMenuOpen(false)} className="py-1.5">
                طراح برچسب تعمیر
              </a>
              <a href="#faq" onClick={() => setMobileMenuOpen(false)} className="py-1.5">
                پرسش‌های متداول
              </a>
            </div>
          </nav>
        )}
      </header>

      <main id="top">
        {/* Hero Section */}
        <section className="border-b border-slate-200 bg-white">
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-stretch gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-16">
            <div className="flex flex-col justify-center lg:col-span-6">
              <p className="text-xs font-semibold text-[#0369A1]">
                ۲۰ سال سابقه معتبر · سراسیاب ملارد، مارلیک، کرج و تهران
              </p>
              <h1 className="mt-3 text-3xl font-extrabold leading-[1.3] text-[#0F172A] sm:text-4xl lg:text-[2.65rem]">
                نماینده فروش و تعمیر تخصصی ماشین‌آلات دوخت و برش صنعتی
              </h1>
              <p className="mt-4 max-w-xl text-base leading-8 text-slate-600">
                تامین مستقیم، تست حضوری و تعمیر تخصصی چرخ‌های راسته‌دوز، سردوز، برش و اتوبخار از برندهای معتبر{' '}
                <span dir="ltr" className="inline-block font-mono font-semibold text-slate-900">
                  JACK · JUKI · ZUSUN · SUPREME · SINSIM
                </span>
                .
              </p>

              {/* Primary Dual CTAs */}
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => openQuoteModal()}
                  className="inline-flex items-center justify-center whitespace-nowrap rounded-lg bg-[#0284C7] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0369A1]"
                >
                  درخواست مشاوره خرید
                </button>
                <button
                  type="button"
                  onClick={() => openRepairModal()}
                  className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#D97706] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#B45309]"
                >
                  <Wrench className="h-4 w-4" />
                  ثبت درخواست تعمیر
                </button>
              </div>

              {/* Secondary Utility Links */}
              <div className="mt-6 flex flex-wrap items-center gap-5 border-t border-slate-200 pt-5 text-xs font-medium text-slate-600">
                <a
                  href={buildWhatsAppUrl(
                    'سلام، برای انتخاب یا عیب‌یابی چرخ خیاطی صنعتی از البرز جک مشاوره می‌خواهم.',
                    CONTACT_INFO.whatsappNumber,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-slate-800 hover:text-[#0284C7]"
                >
                  <MessageSquare className="h-4 w-4 text-[#0284C7]" />
                  مشاوره فوری در واتس‌اپ
                </a>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(true)}
                  className="inline-flex items-center gap-1.5 text-slate-800 hover:text-[#0284C7]"
                >
                  <Bookmark className="h-4 w-4 text-slate-600" />
                  سوابق و نشان‌شده‌ها
                  {favoriteIds.length > 0 && (
                    <span className="font-mono text-[11px] tabular-nums text-[#0369A1]">
                      ({favoriteIds.length})
                    </span>
                  )}
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[280px] overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
                <img
                  src={HERO_IMAGE}
                  alt="نمایشگاه و مرکز فنی البرز جک با ردیف چرخ‌های راسته‌دوز صنعتی"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0F172A]/85 via-[#0F172A]/40 to-transparent p-5 text-white">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold">فروشگاه و تعمیرگاه خیابان کسری ملارد</span>
                    <a
                      href={CONTACT_INFO.phones.sales.href}
                      dir="ltr"
                      className="font-mono font-semibold tabular-nums text-sky-200 hover:text-white"
                    >
                      {CONTACT_INFO.phones.sales.display}
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Balanced 4-Column Trust Strip */}
          <div className="border-t border-slate-200 bg-[#F8FAFC]">
            <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-x-reverse divide-slate-200 px-4 sm:px-6 md:grid-cols-4 lg:px-8">
              {[
                { title: '۲۰ سال سابقه', desc: 'تجربه مستقیم در تجهیز کارگاه‌ها' },
                { title: 'تامین قطعه اصلی', desc: 'ماکو، تیغه، سنسور و برد اصلی' },
                { title: 'تست حضوری', desc: 'امتحان دوخت روی پارچه کارگاه شما' },
                { title: 'پشتیبانی فنی', desc: 'تعمیرات تخصصی و اعزام تعمیرکار' },
              ].map((stat) => (
                <div key={stat.title} className="px-4 py-5 text-center md:text-right">
                  <p className="text-sm font-bold text-[#0F172A]">{stat.title}</p>
                  <p className="mt-1 text-xs text-slate-600">{stat.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Catalog Section */}
        <section id="catalog" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-18">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="text-2xl font-bold text-[#0F172A] sm:text-3xl">
                کاتالوگ ماشین‌آلات دوخت، برش و اتو بخار
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                تمام قیمت‌ها به دلیل نوسان بازار به صورت «استعلام قیمت روز» ارائه می‌شوند.
              </p>
            </div>

            <div className="relative w-full md:w-72">
              <Search className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <label htmlFor="catalog-search" className="sr-only">
                جستجو در کاتالوگ
              </label>
              <input
                id="catalog-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="جستجوی مدل یا کد (مثلاً A4B)"
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-9 pl-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0284C7] focus:outline-none"
              />
            </div>
          </div>

          {/* Filter Bar: Categories & Brands */}
          <div className="mt-6 flex flex-col gap-3 border-y border-slate-200 py-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="فیلتر دسته‌بندی">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={category === cat.id}
                  onClick={() => setCategory(cat.id)}
                  className={`whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    category === cat.id
                      ? 'bg-[#0F172A] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5" aria-label="فیلتر برند">
              <button
                type="button"
                onClick={() => setBrand('ALL')}
                className={`whitespace-nowrap rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition-colors ${
                  brand === 'ALL'
                    ? 'bg-[#0284C7] text-white'
                    : 'border border-slate-300 bg-white text-slate-700 hover:border-slate-400'
                }`}
              >
                همه برندها
              </button>
              {CONTACT_INFO.brands.map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => setBrand(b)}
                  className={`whitespace-nowrap rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition-colors ${
                    brand === b
                      ? 'bg-[#0284C7] text-white'
                      : 'border border-slate-300 bg-white text-slate-700 hover:border-slate-400'
                  }`}
                >
                  {b}
                </button>
              ))}
            </div>
          </div>

          {/* Product Grid */}
          {filteredItems.length === 0 ? (
            <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-10 text-center">
              <p className="text-base font-semibold text-slate-900">
                مدلی با این فیلتر پیدا نشد.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCategory('all');
                  setBrand('ALL');
                  setSearchQuery('');
                }}
                className="mt-3 rounded-lg bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
              >
                نمایش همه مدل‌ها
              </button>
            </div>
          ) : (
            <div
              data-testid="catalog-grid"
              className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
            >
              {filteredItems.map((item) => {
                const isFav = favoriteIds.includes(item.id);
                return (
                  <article
                    key={item.id}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-transform duration-200 hover:-translate-y-0.5"
                  >
                    <MachineCardVisual item={item} />
                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                        <span className="font-mono font-semibold text-[#0369A1]">
                          {item.brand} · {item.sku}
                        </span>
                        <button
                          type="button"
                          aria-label={
                            isFav ? `حذف نشان ${item.name}` : `نشان‌کردن ${item.name}`
                          }
                          onClick={() => handleToggleFavorite(item.id)}
                          className={`rounded-md p-1 transition-colors ${
                            isFav
                              ? 'text-[#0284C7]'
                              : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
                          }`}
                        >
                          <Bookmark className="h-4 w-4" fill={isFav ? 'currentColor' : 'none'} />
                        </button>
                      </div>

                      <h3 className="mt-2 text-base font-bold text-[#0F172A]">{item.name}</h3>
                      <p className="mt-1 text-xs leading-6 text-slate-600">{item.subtitle}</p>

                      <ul className="mt-3 space-y-1 text-xs text-slate-700">
                        {item.specs.map((spec) => (
                          <li key={spec} className="flex items-start gap-1.5">
                            <span className="text-[#0284C7]">—</span>
                            <span>{spec}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="mt-auto pt-5">
                        <div className="mb-3 flex items-baseline justify-between border-t border-slate-100 pt-3">
                          <span className="text-sm font-bold text-[#0F172A]">
                            {item.priceLabel}
                          </span>
                          <span className="text-[11px] text-slate-500">{item.availability}</span>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => openQuoteModal(item.name, item.brand)}
                            className="rounded-lg bg-[#0284C7] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0369A1]"
                          >
                            استعلام قیمت
                          </button>
                          <button
                            type="button"
                            onClick={() => openRepairModal(item.name, item.brand)}
                            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50"
                          >
                            درخواست تعمیر
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Interactive 3D Showroom */}
        <section id="showroom-3d" className="border-y border-slate-200 bg-white py-14 lg:py-18">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-6 flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
              <div>
                <h2 className="text-2xl font-bold text-[#0F172A] sm:text-3xl">
                  بررسی سه‌بعدی ساختار راسته‌دوز دینام سرخود
                </h2>
                <p className="mt-1.5 text-sm text-slate-600">
                  از نوار پایین برای جداسازی اجزا (نمای انفجاری)، تغییر رنگ بدنه و زاویه دید استفاده کنید.
                </p>
              </div>
              <button
                type="button"
                onClick={() => openQuoteModal('جک A4B دینام سرخود', 'JACK')}
                className="self-start whitespace-nowrap rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-900 hover:bg-slate-50 md:self-auto"
              >
                درخواست تست حضوری این مدل
              </button>
            </div>
            <ThreeMachineViewer />
          </div>
        </section>

        {/* Regional Coverage Grid */}
        <section id="regions" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-18">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold text-[#0F172A] sm:text-3xl">
              پوشش خدمات از سراسیاب ملارد تا مارلیک، کرج و تهران
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              بر اساس موقعیت کارگاه شما، برنامه تحویل، تست و تعمیرات تخصصی متناسب‌سازی می‌شود.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            {REGIONAL_ZONES.map((zone) => (
              <button
                key={zone.id}
                type="button"
                onClick={() => setActiveRegionId(zone.id)}
                className={`whitespace-nowrap rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                  activeRegionId === zone.id
                    ? 'bg-[#0F172A] text-white'
                    : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {zone.title}
              </button>
            ))}
          </div>

          <div className="mt-6 grid grid-cols-1 gap-8 rounded-2xl border border-slate-200 bg-white p-6 lg:grid-cols-12 lg:p-8">
            <div className="lg:col-span-7">
              <h3 className="text-xl font-bold text-[#0F172A]">{activeRegion.headline}</h3>
              <p className="mt-3 text-sm leading-8 text-slate-600">{activeRegion.description}</p>
              <p className="mt-4 text-xs font-semibold text-[#0369A1]">
                {activeRegion.responseNote}
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={CONTACT_INFO.phones.repair.href}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#D97706] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#B45309]"
                >
                  <Phone className="h-4 w-4" />
                  تماس تعمیرات: {CONTACT_INFO.phones.repair.display}
                </a>
                <button
                  type="button"
                  onClick={() => openQuoteModal()}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-900 hover:bg-slate-50"
                >
                  استعلام برای {activeRegion.title}
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-5 lg:col-span-5">
              <h4 className="text-sm font-bold text-[#0F172A]">
                چالش‌های رایج کارگاه‌های {activeRegion.title}
              </h4>
              <ul className="mt-3 space-y-2.5 text-sm text-slate-700">
                {activeRegion.workshopPainPoints.map((pt) => (
                  <li key={pt} className="flex items-start gap-2">
                    <span className="mt-1 text-[#0284C7]">•</span>
                    <span className="leading-6">{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Editable Layered SVG Repair Tag Designer */}
        <section id="tag-studio" className="border-y border-slate-200 bg-white py-14 lg:py-18">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-6 max-w-2xl">
              <h2 className="text-2xl font-bold text-[#0F172A] sm:text-3xl">
                طراحی و چاپ برچسب تعمیر و قبض سفارش (SVG لایه‌بندی‌شده)
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                متن قبض را ویرایش کنید، ترتیب و نمایش لایه‌های گرافیکی را تغییر دهید و فایل SVG آماده چاپ دانلود کنید.
              </p>
            </div>
            <EditableTagDesigner />
          </div>
        </section>

        {/* FAQ Accordion */}
        <section id="faq" className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8 lg:py-18">
          <h2 className="text-center text-2xl font-bold text-[#0F172A] sm:text-3xl">
            پرسش‌های متداول خرید و تعمیرات
          </h2>
          <div className="mt-8 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
            {FAQ_ITEMS.map((faq) => {
              const expanded = openFaqId === faq.id;
              return (
                <div key={faq.id}>
                  <button
                    type="button"
                    aria-expanded={expanded}
                    onClick={() => setOpenFaqId(expanded ? '' : faq.id)}
                    className="flex w-full items-center justify-between gap-4 px-6 py-4 text-right text-sm font-semibold text-[#0F172A] transition-colors hover:bg-slate-50"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-200 ${
                        expanded ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {expanded && (
                    <div className="px-6 pb-5 text-sm leading-7 text-slate-600">{faq.answer}</div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* Footer with all 4 real phone numbers, email, and Kasri Rd. address */}
      <footer className="bg-[#0F172A] text-slate-200">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-12 sm:px-6 md:grid-cols-12 lg:px-8">
          <div className="md:col-span-5">
            <p className="text-xl font-extrabold text-white">{CONTACT_INFO.brandFa}</p>
            <p className="mt-2 text-sm leading-7 text-slate-300">{CONTACT_INFO.tagline}</p>
            <p className="mt-4 flex items-start gap-2 text-sm text-slate-300">
              <MapPin className="mt-1 h-4 w-4 shrink-0 text-sky-400" />
              <span>{CONTACT_INFO.address}</span>
            </p>
            <p className="mt-1.5 text-xs text-slate-400">{CONTACT_INFO.coordinatesNote}</p>
            <a
              href={`mailto:${CONTACT_INFO.email}`}
              className="mt-3 inline-flex items-center gap-2 font-mono text-xs text-sky-300 hover:underline"
            >
              <Mail className="h-4 w-4" />
              {CONTACT_INFO.email}
            </a>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-sm font-bold text-white">شماره‌های تماس مستقیم</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {Object.values(CONTACT_INFO.phones).map((phone) => (
                <li key={phone.raw} className="flex items-center justify-between gap-4 border-b border-slate-800 pb-2">
                  <span className="text-slate-300">{phone.label}</span>
                  <a
                    href={phone.href}
                    dir="ltr"
                    className="font-mono font-semibold tabular-nums text-white hover:text-sky-300"
                  >
                    {phone.display}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-sm font-bold text-white">برندهای تحت پوشش</h3>
            <p className="mt-4 font-mono text-xs leading-7 text-sky-300">
              {CONTACT_INFO.brands.join(' · ')}
            </p>
            <p className="mt-4 text-xs leading-6 text-slate-400">
              ارسال تجهیزات به سراسر کشور و پشتیبانی حضوری در سراسیاب ملارد، مارلیک، کرج و تهران.
            </p>
            <a
              href="https://www.openstreetmap.org/search?query=Malard%20Kasra%20Tehran"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-amber-400 hover:underline"
            >
              <MapPin className="h-3.5 w-3.5" />
              مشاهده محدوده روی نقشه
            </a>
          </div>
        </div>
        <div className="border-t border-slate-800 px-4 py-4 text-center text-xs text-slate-400">
          © {new Date().getFullYear()} البرز جک (Alborz Jack) — فروش و تعمیر تخصصی ماشین‌آلات دوخت و برش
        </div>
      </footer>

      {/* Mobile Sticky Bottom Action Bar (h-14 <= 15% mobile viewport) */}
      <div className="fixed inset-x-0 bottom-0 z-40 grid h-14 grid-cols-3 border-t border-slate-200 bg-white md:hidden">
        <a
          href={CONTACT_INFO.phones.sales.href}
          className="flex items-center justify-center gap-1.5 text-xs font-semibold text-[#0F172A] hover:bg-slate-50"
        >
          <Phone className="h-4 w-4 text-[#0284C7]" />
          تماس فروش
        </a>
        <a
          href={CONTACT_INFO.phones.repair.href}
          className="flex items-center justify-center gap-1.5 border-x border-slate-200 text-xs font-semibold text-[#B45309] hover:bg-amber-50"
        >
          <Wrench className="h-4 w-4 text-[#D97706]" />
          تعمیرات
        </a>
        <button
          type="button"
          onClick={() => openQuoteModal()}
          className="flex items-center justify-center gap-1.5 bg-[#0284C7] text-xs font-semibold text-white"
        >
          <MessageSquare className="h-4 w-4" />
          پیش‌فاکتور
        </button>
      </div>

      {/* Modals & Drawers */}
      <QuoteRepairModal
        open={modalOpen}
        initialMode={modalMode}
        initialMachineName={modalMachineName}
        initialBrand={modalBrand}
        onClose={() => setModalOpen(false)}
        onSaved={() => setHistoryRefreshToken((n) => n + 1)}
      />

      <AccountHistoryDrawer
        open={drawerOpen}
        favoriteIds={favoriteIds}
        refreshToken={historyRefreshToken}
        onClose={() => setDrawerOpen(false)}
        onToggleFavorite={handleToggleFavorite}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <Storefront />
    </ErrorBoundary>
  );
}
