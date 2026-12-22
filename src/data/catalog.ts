export type BrandName = 'JACK' | 'JUKI' | 'ZUSUN' | 'SUPREME' | 'SINSIM';

export type CategoryId =
  | 'all'
  | 'lockstitch'
  | 'overlock'
  | 'steam'
  | 'cutting'
  | 'parts_service';

export interface ContactInfo {
  brandFa: string;
  brandEn: string;
  tagline: string;
  experienceYears: number;
  email: string;
  address: string;
  coordinatesNote: string;
  phones: {
    sales: { label: string; display: string; href: string; raw: string };
    management: { label: string; display: string; href: string; raw: string };
    repair: { label: string; display: string; href: string; raw: string };
    store: { label: string; display: string; href: string; raw: string };
  };
  whatsappNumber: string;
  brands: BrandName[];
}

export const CONTACT_INFO: ContactInfo = {
  brandFa: 'البرز جک',
  brandEn: 'Alborz Jack',
  tagline: 'نماینده فروش و تعمیر تخصصی ماشین‌آلات دوخت و برش جک — ۲۰ سال سابقه معتبر',
  experienceYears: 20,
  email: 'm.madih1401@gmail.com',
  address: 'جاده ملارد، خ کسری، بعد از سه‌راه آزادگان، روبه‌روی چاپ گلسرخ',
  coordinatesNote: '۳۵.۷۰° شمالی، ۵۰.۹۶° شرقی (مسیر سراسیاب ملارد به سمت سه‌راه آزادگان)',
  phones: {
    sales: {
      label: 'خرید و فروش',
      display: '0912-9607579',
      href: 'tel:+989129607579',
      raw: '09129607579',
    },
    management: {
      label: 'مدیریت (مدیح)',
      display: '0912-9693907',
      href: 'tel:+989129693907',
      raw: '09129693907',
    },
    repair: {
      label: 'تعمیرات تخصصی',
      display: '0935-3441940',
      href: 'tel:+989353441940',
      raw: '09353441940',
    },
    store: {
      label: 'فروشگاه',
      display: '0938-1487770',
      href: 'tel:+989381487770',
      raw: '09381487770',
    },
  },
  whatsappNumber: '989129607579',
  brands: ['JACK', 'JUKI', 'ZUSUN', 'SUPREME', 'SINSIM'],
};

export interface CategoryMeta {
  id: CategoryId;
  label: string;
}

export const CATEGORIES: CategoryMeta[] = [
  { id: 'all', label: 'همه دسته‌ها' },
  { id: 'lockstitch', label: 'چرخ راسته‌دوز' },
  { id: 'overlock', label: 'سردوز و میان‌دوز' },
  { id: 'steam', label: 'اتو بخار و میز مکش' },
  { id: 'cutting', label: 'برش و اتوماسیون' },
  { id: 'parts_service', label: 'قطعات و تعمیرات' },
];

export interface MachineItem {
  id: string;
  sku: string;
  name: string;
  brand: BrandName;
  category: Exclude<CategoryId, 'all'>;
  subtitle: string;
  priceLabel: string;
  priceNote: string;
  availability: string;
  image?: string;
  imageAlt: string;
  specs: string[];
  idealFor: string;
  isFeatured?: boolean;
}

/**
 * کاتالوگ قابل ویرایش البرز جک
 * برای تغییر قیمت‌ها، موجودی یا افزودن مدل‌های جدید، این آرایه را به‌روزرسانی کنید.
 */
export const CATALOG_ITEMS: MachineItem[] = [
  {
    id: 'jack-a4b',
    sku: 'JK-A4B',
    name: 'جک A4B دینام سرخود',
    brand: 'JACK',
    category: 'lockstitch',
    subtitle: 'راسته‌دوز کامپیوتری با قطع نخ و پایه بلندکن خودکار',
    priceLabel: 'استعلام قیمت روز',
    priceNote: 'تغییر بر اساس نرخ ارز و گارانتی',
    availability: 'تست حضوری در فروشگاه',
    image: '/src/assets/images/machine_lockstitch_jack_1797798860672.jpg',
    imageAlt: 'چرخ راسته‌دوز صنعتی جک A4B دینام سرخود',
    specs: ['سرعت تا ۵۰۰۰ دور در دقیقه', 'سرکوب‌نخ و بست اتوماتیک', 'مناسب پارچه‌های ظریف و متوسط'],
    idealFor: 'تولیدی پوشاک و مزون‌های حرفه‌ای',
    isFeatured: true,
  },
  {
    id: 'jack-a5e',
    sku: 'JK-A5E-AMH',
    name: 'جک A5E هوشمند',
    brand: 'JACK',
    category: 'lockstitch',
    subtitle: 'راسته‌دوز فول‌اتوماتیک با تنظیم گام دوخت و کارتر بسته',
    priceLabel: 'استعلام قیمت روز',
    priceNote: 'امکان مقایسه با سری A4B در فروشگاه',
    availability: 'مشاوره فنی قبل از خرید',
    image: '/src/assets/images/machine_lockstitch_jack_1797798860672.jpg',
    imageAlt: 'چرخ راسته‌دوز صنعتی هوشمند جک A5E',
    specs: ['کارتل روغن بسته بدون نشت', 'سنسور تشخیص ضخامت پارچه', 'نمایشگر دیجیتال فارسی/انگلیسی'],
    idealFor: 'خطوط تولید پرتیراژ تهران و کرج',
    isFeatured: true,
  },
  {
    id: 'jack-c4-overlock',
    sku: 'JK-C4-4T',
    name: 'جک C4 سردوز ۴ نخ',
    brand: 'JACK',
    category: 'overlock',
    subtitle: 'سردوز صنعتی پرسرعت دینام سرخود با چراغ LED و قطع نخ',
    priceLabel: 'استعلام قیمت روز',
    priceNote: 'قابل عرضه در تیپ ۳، ۴ و ۵ نخ',
    availability: 'تامین قطعه اصلی',
    image: '/src/assets/images/machine_overlock_industrial_1797798861286.jpg',
    imageAlt: 'سردوز صنعتی چهار نخ جک C4',
    specs: ['سرعت تا ۷۰۰۰ دور در دقیقه', 'تنظیم کشش دقیق نخ لوپر', 'صدای کم و مصرف انرژی بهینه'],
    idealFor: 'کارگاه‌های تریکو، تیشرت و لباس راحتی',
    isFeatured: true,
  },
  {
    id: 'jack-e4s-jk800',
    sku: 'JK-E4S / JK-800',
    name: 'جک E4S / JK-800 سردوز ۳ و ۵ نخ',
    brand: 'JACK',
    category: 'overlock',
    subtitle: 'گزینه اقتصادی و بادوام برای راه‌اندازی کارگاه‌های دوخت',
    priceLabel: 'استعلام قیمت روز',
    priceNote: 'موجود به صورت نو و سرویس‌شده با تست',
    availability: 'پشتیبانی تعمیرات در محل',
    image: '/src/assets/images/machine_overlock_industrial_1797798861286.jpg',
    imageAlt: 'سردوز صنعتی جک E4S و JK-800',
    specs: ['دوخت مقاوم روی جین و کتان', 'تنظیم ساده دیفرانسیل', 'دسترسی آسان به قطعات مصرفی'],
    idealFor: 'کارگاه‌های کوچک سراسیاب و مارلیک',
  },
  {
    id: 'juki-ddl-8700',
    sku: 'JUKI-8700',
    name: 'جوکی DDL-8700 اصل',
    brand: 'JUKI',
    category: 'lockstitch',
    subtitle: 'راسته‌دوز صنعتی کلاسیک با دوام بالا برای شیفت‌های طولانی',
    priceLabel: 'استعلام قیمت روز',
    priceNote: 'قابل ارائه با سرووموتور کم‌مصرف',
    availability: 'تست حضوری با پارچه کارگاه',
    image: '/src/assets/images/machine_lockstitch_jack_1797798860672.jpg',
    imageAlt: 'چرخ راسته‌دوز صنعتی جوکی DDL-8700',
    specs: ['کارکرد روان با کمترین لرزش', 'مکانیزم ماکو و قلاب دقیق', 'عمر مفید بالا در تولید سنگین'],
    idealFor: 'تولیدی‌های باسابقه مانتو و پیراهن',
  },
  {
    id: 'juki-ddl-9000c',
    sku: 'JUKI-9000C',
    name: 'جوکی DDL-9000C دیجیتال',
    brand: 'JUKI',
    category: 'lockstitch',
    subtitle: 'راسته‌دوز تمام دیجیتال با تنظیم الکترونیکی تغذیه پارچه',
    priceLabel: 'استعلام قیمت روز',
    priceNote: 'سفارش‌گذاری و مشاوره خط تولید',
    availability: 'هماهنگی پیش‌فاکتور رسمی',
    image: '/src/assets/images/machine_lockstitch_jack_1797798860672.jpg',
    imageAlt: 'چرخ راسته‌دوز دیجیتال جوکی DDL-9000C',
    specs: ['کنترل دیجیتال ارتفاع و فشار دندانه', 'ذخیره الگوی دوخت پارچه‌های مختلف', 'کاهش چشمگیر ضایعات کوک'],
    idealFor: 'برندها و تولیدی‌های صادراتی',
  },
  {
    id: 'zusun-overlock-5t',
    sku: 'ZSN-757-5T',
    name: 'زوسون ۷۵۷ سردوز ۵ نخ',
    brand: 'ZUSUN',
    category: 'overlock',
    subtitle: 'سردوز دوکاره برای دوخت زنجیره‌ای و لبه‌دوزی ضخیم',
    priceLabel: 'استعلام قیمت روز',
    priceNote: 'گزینه مقرون‌به‌صرفه برای کارگاه‌های پوشاک',
    availability: 'سرویس و تنظیم قبل از تحویل',
    image: '/src/assets/images/machine_overlock_industrial_1797798861286.jpg',
    imageAlt: 'سردوز پنج نخ صنعتی زوسون',
    specs: ['عرض سردوز استاندارد تولیدی', 'پمپ روغن اتوماتیک داخلی', 'مناسب جین، کارگو و لباس کار'],
    idealFor: 'کارگاه‌های شلوار، لباس کار و کتان',
  },
  {
    id: 'supreme-boiler-iron',
    sku: 'SUP-ST5',
    name: 'دیگ بخار و اتو صنعتی سوپریم ۵ لیتر',
    brand: 'SUPREME',
    category: 'steam',
    subtitle: 'سیستم بخار خشک مداوم با مخزن استیل و دسته چوب‌پنبه',
    priceLabel: 'استعلام قیمت روز',
    priceNote: 'قابل ست کردن با میز مکش صنعتی',
    availability: 'تعویض المنت و ترموستات در مرکز',
    image: '/src/assets/images/machine_steam_boiler_1797798864036.jpg',
    imageAlt: 'دیگ بخار و اتو صنعتی سوپریم با دسته چوب‌پنبه',
    specs: ['مانومتر فشار دقیق و سوپاپ اطمینان', 'خروجی بخار خشک بدون لک آب', 'مناسب برای کارکرد پیوسته مزون'],
    idealFor: 'مزون‌ها، خشکشویی‌ها و بخش تکمیل کارگاه',
  },
  {
    id: 'sinsim-lockstitch-pro',
    sku: 'SNM-8900D',
    name: 'سینسیم ۸۹۰۰D راسته‌دوز صنعتی',
    brand: 'SINSIM',
    category: 'lockstitch',
    subtitle: 'راسته‌دوز دینام سرخود با طراحی اقتصادی و عملکرد پایدار',
    priceLabel: 'استعلام قیمت روز',
    priceNote: 'تحویل همراه با میز و پایه استاندارد',
    availability: 'پشتیبانی قطعه در البرز جک',
    image: '/src/assets/images/machine_lockstitch_jack_1797798860672.jpg',
    imageAlt: 'چرخ راسته‌دوز صنعتی سینسیم ۸۹۰۰D',
    specs: ['تنظیم سرعت روی پنل جلویی', 'چراغ کار LED کم‌مصرف', 'مناسب کارگاه‌های در حال توسعه'],
    idealFor: 'تولیدی‌های روتین پوشاک زنانه و بچه‌گانه',
  },
  {
    id: 'jack-jk-t103-cut',
    sku: 'JK-T103',
    name: 'دستگاه برش عمودبر صنعتی ۸ و ۱۰ اینچ',
    brand: 'JACK',
    category: 'cutting',
    subtitle: 'برش دقیق لایه‌های متعدد پارچه جین، کتان و پشم',
    priceLabel: 'استعلام قیمت روز',
    priceNote: 'همراه با تیغه یدک و سیستم سنگ‌زن خودکار',
    availability: 'تست تیغه و سرویس کامل',
    image: '/src/assets/images/machine_cutting_station_1797798862488.jpg',
    imageAlt: 'دستگاه برش عمودبر صنعتی جک',
    specs: ['شاسی آلومینیوم سبک و مقاوم', 'سنگ‌زن خودکار تیغه حین کار', 'برش تمیز بدون ریش‌ریش شدن لبه'],
    idealFor: 'واحدهای برش تولیدی‌ها و کارگاه‌های شلوار',
  },
  {
    id: 'supreme-vacuum-table',
    sku: 'SUP-VT120',
    name: 'میز اتو مکش صنعتی حرارتی',
    brand: 'SUPREME',
    category: 'steam',
    subtitle: 'میز مکش قدرتمند با صفحه گرم‌کن برای فرم‌دهی بدون برق‌افتادگی',
    priceLabel: 'استعلام قیمت روز',
    priceNote: 'ابعاد استاندارد تولیدی و مزونی',
    availability: 'مشاوره جانمایی در کارگاه',
    image: '/src/assets/images/machine_steam_boiler_1797798864036.jpg',
    imageAlt: 'میز اتو مکش صنعتی سوپریم',
    specs: ['موتور مکنده بی‌صدا با پدال پایی', 'توزیع یکنواخت حرارت روی صفحه', 'روکش نسوز قابل تعویض'],
    idealFor: 'اتوی نهایی مانتو، کت‌وشلوار و مزون',
  },
  {
    id: 'parts-service-kit',
    sku: 'AJ-SRV-KIT',
    name: 'تامین قطعات اصلی و سرویس تخصصی برد',
    brand: 'JACK',
    category: 'parts_service',
    subtitle: 'ماکو، دندانه، تیغه، سنسور، سرووموتور و تعمیر برد الکترونیکی',
    priceLabel: 'برآورد پس از عیب‌یابی',
    priceNote: 'تضمین کیفیت قطعه قبل از نصب',
    availability: 'پذیرش حضوری و اعزام تعمیرکار',
    imageAlt: 'قطعات اصلی و سرویس تخصصی چرخ خیاطی صنعتی',
    specs: ['تنظیم تایمینگ میله سوزن و کمپلت', 'عیب‌یابی ارورهای برد JACK و JUKI', 'سرویس دوره‌ای خطوط دوخت و سردوز'],
    idealFor: 'تمام کارگاه‌های سراسیاب، مارلیک، کرج و تهران',
  },
];

export interface RegionalZone {
  id: 'sarasiab' | 'marlik' | 'karaj' | 'tehran';
  title: string;
  headline: string;
  description: string;
  workshopPainPoints: string[];
  responseNote: string;
}

export const REGIONAL_ZONES: RegionalZone[] = [
  {
    id: 'sarasiab',
    title: 'سراسیاب ملارد',
    headline: 'دسترسی فوری در مرکز جاده ملارد و خیابان کسری',
    description:
      'موقعیت فروشگاه روبه‌روی چاپ گلسرخ امکان تحویل فوری قطعه مصرفی، تست حضوری ماشین‌آلات و پذیرش سریع تعمیرات سرپایی را برای کارگاه‌های سراسیاب فراهم می‌کند.',
    workshopPainPoints: [
      'خوابیدن خط دوخت به دلیل خرابی ماکو یا قطع‌نخ',
      'نیاز به تعویض فوری تیغه سردوز و سوزن صنعتی',
      'تنظیم تایمینگ و سرووموتور بدون جابه‌جایی سنگین میز',
    ],
    responseNote: 'هماهنگی سریع حضوری و اعزام فوری از فروشگاه کسری',
  },
  {
    id: 'marlik',
    title: 'مارلیک',
    headline: 'پشتیبانی نزدیک برای مزون‌ها و کارگاه‌های پوشاک مارلیک',
    description:
      'برای کارگاه‌های تازه‌تاسیس و مزون‌های مارلیک، مشاوره انتخاب مدل مناسب (نو یا سرویس‌شده تست‌شده) و سرویس دوره‌ای اتوبخار و سردوز بدون معطلی انجام می‌شود.',
    workshopPainPoints: [
      'انتخاب اشتباه بین سردوز ۳، ۴ و ۵ نخ برای تیراژ کارگاه',
      'لک‌اندازی آب یا کاهش فشار دیگ بخار صنعتی',
      'رد کردن کوک روی پارچه‌های کشی و تریکو',
    ],
    responseNote: 'پاسخ‌گویی مستقیم واحد فروش و تعمیرات در همان روز',
  },
  {
    id: 'karaj',
    title: 'کرج',
    headline: 'تجهیز کارگاه‌های پوشاک و تحویل هماهنگ‌شده در کرج',
    description:
      'ارائه پکیج کامل راسته، سردوز، برش و اتو بخار برای کارگاه‌های صنعتی و مزون‌های کرج همراه با راه‌اندازی اولیه و آموزش تنظیمات پایه به اپراتور.',
    workshopPainPoints: [
      'هماهنگی خرید هم‌زمان چند دستگاه از برندهای JACK و JUKI',
      'نیاز به پشتیبان فنی قابل‌اتکا برای سرویس دوره‌ای',
      'انتقال امن و نصب دقیق روی میز و پایه استاندارد',
    ],
    responseNote: 'ارسال هماهنگ‌شده و برنامه سرویس منظم برای کارگاه‌ها',
  },
  {
    id: 'tehran',
    title: 'تهران',
    headline: 'تامین عمده، مقایسه تخصصی برندها و مشاوره خط تولید',
    description:
      'پاسخ‌گویی به تولیدی‌های تهران برای مقایسه فنی سری‌های جک، جوکی، زوسون، سوپریم و سینسیم، تنظیم پیش‌فاکتور سریع و تامین مستمر قطعات مصرفی خطوط پرتیراژ.',
    workshopPainPoints: [
      'مقایسه هزینه نگهداری میان راسته دیجیتال و مدل‌های اقتصادی',
      'کاهش توقف تولید با سرویس پیشگیرانه سرووموتور و برد',
      'تامین یکجای تجهیزات برش و میز مکش بخار',
    ],
    responseNote: 'صدور پیش‌فاکتور سریع و مشاوره تلفنی/حضوری خرید عمده',
  },
];

export interface RepairSymptom {
  id: string;
  label: string;
  summary: string;
  quickChecks: string[];
  urgencyLabel: string;
}

export const REPAIR_SYMPTOMS: RepairSymptom[] = [
  {
    id: 'skip_stitch',
    label: 'رد کردن کوک',
    summary: 'پرش بخیه روی پارچه‌های کشی، جین یا تغییر ضخامت درزها',
    quickChecks: [
      'تعویض سوزن با نمره متناسب با پارچه (مثلاً سوزن تیز برای بافت کشی)',
      'بررسی مسیر نخ‌کشی بالا و سلامت فنر کشش نخ',
      'عدم تاب‌داشتن سوزن و تنظیم بودن ارتفاع میله سوزن نسبت به کمپلت',
    ],
    urgencyLabel: 'نیاز به تنظیم تایمینگ در صورت تکرار',
  },
  {
    id: 'thread_tension',
    label: 'تنظیم کشش نخ',
    summary: 'جمع شدن پارچه، شل شدن دوخت زیر یا پارگی مکرر نخ',
    quickChecks: [
      'تمیزکردن پرزهای بین پولک‌های کشش نخ و داخل قاب ماکو',
      'تنظیم پیچ کشش ماکو به صورت مرحله‌ای (ربع دور)',
      'استفاده از نخ هم‌کیفیت برای ماسوره و نخ رو',
    ],
    urgencyLabel: 'عیب‌یابی سریع حضوری یا سرپایی',
  },
  {
    id: 'board_servo',
    label: 'برد و سرووموتور',
    summary: 'نمایش کد خطا (Error)، توقف ناگهانی یا کارکرد نامنظم پدال',
    quickChecks: [
      'ثبت کد ارور دقیق نمایش‌داده‌شده روی پنل دیجیتال دستگاه',
      'بررسی نوسان برق کارگاه و سلامت کابل پدال و سنسور موقعیت',
      'خاموش کردن دستگاه و عدم باز کردن برد بدون ابزار تخصصی',
    ],
    urgencyLabel: 'ارجاع فوری به میز تعمیرات الکترونیک',
  },
  {
    id: 'lubrication',
    label: 'سیستم روغن‌کاری',
    summary: 'خشک‌کارکردن شفت‌ها، نشت روغن روی پارچه یا کاهش سطح روغن',
    quickChecks: [
      'بررسی نشانگر شیشه‌ای سطح روغن و پرکردن تا خط استاندارد',
      'استفاده انحصاری از روغن بی‌رنگ مخصوص چرخ صنعتی',
      'چک کردن فیلتر و لوله‌های برگشت روغن کارتر',
    ],
    urgencyLabel: 'توقف کار در صورت نرسیدن روغن به کمپلت',
  },
  {
    id: 'steam_boiler',
    label: 'اتو بخار و دیگ',
    summary: 'پرتاب آب به‌جای بخار، افت فشار یا داغ‌نشدن کف اتو',
    quickChecks: [
      'تخلیه رسوب مخزن و استفاده از آب تصفیه‌شده برای افزایش عمر المنت',
      'بررسی فشار مانومتر و سلامت شیلنگ و سوپاپ اطمینان',
      'تنظیم بودن ترموستات اتو پیش از فشردن شاسی بخار',
    ],
    urgencyLabel: 'بررسی ایمنی و تعویض قطعه در مرکز تخصصی',
  },
];

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'new-vs-serviced',
    question: 'تفاوت خرید چرخ نو با دستگاه سرویس‌شده چیست؟',
    answer:
      'دستگاه‌های نو با آخرین سری‌های دینام سرخود و گارانتی کارخانه‌ای برای خطوط تولید پرتیراژ پیشنهاد می‌شوند. دستگاه‌های سرویس‌شده نیز در البرز جک قبل از تحویل از نظر مکانیک، کمپلت، برد و سرووموتور کامل تست می‌شوند تا گزینه‌ای مطمئن و اقتصادی برای کارگاه‌های در حال رشد باشند.',
  },
  {
    id: 'pricing',
    question: 'چرا قیمت‌ها به صورت «استعلام قیمت روز» درج شده‌اند؟',
    answer:
      'قیمت ماشین‌آلات دوخت، سردوز و اتو بخار صنعتی تحت تاثیر نوسان نرخ ارز و تیپ‌های مختلف (ساده، نیمه‌اتوماتیک یا فول‌اتوماتیک) تغییر می‌کند. برای دریافت قیمت دقیق و مقایسه مدل‌ها، می‌توانید از فرم پیش‌فاکتور سریع یا تماس مستقیم با شماره 0912-9607579 استفاده کنید.',
  },
  {
    id: 'repair-dispatch',
    question: 'آیا امکان اعزام تعمیرکار به کارگاه وجود دارد؟',
    answer:
      'بله، برای کارگاه‌های سراسیاب ملارد، مارلیک، کرج و تهران پس از ثبت نشانه خرابی (کد خطای برد، رد کردن کوک یا مشکلات دیگ بخار)، هماهنگی اعزام تعمیرکار یا پذیرش سریع در فروشگاه واقع در خیابان کسری انجام می‌شود.',
  },
  {
    id: 'spare-parts',
    question: 'قطعات اصلی برندهای JACK و JUKI موجود است؟',
    answer:
      'بله، تامین قطعات مصرفی و فنی شامل ماکو، کمپلت، تیغه سردوز، دندانه، سنسورهای موقعیت و بردهای اصلی در فروشگاه البرز جک انجام می‌شود تا زمان توقف خطوط تولید شما به حداقل برسد.',
  },
  {
    id: 'delivery-install',
    question: 'تحویل، تست حضوری و ارسال به شهرستان‌ها چگونه است؟',
    answer:
      'مشتریان در ملارد، مارلیک، کرج و تهران می‌توانند دستگاه را با پارچه کارگاه خود به صورت حضوری تست کنند. برای سایر شهرهای کشور نیز ارسال با بسته‌بندی ایمن و هماهنگی باربری انجام می‌شود.',
  },
];
