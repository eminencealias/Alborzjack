import { useEffect, useMemo, useState } from 'react';
import { Check, Copy, MessageSquare, Phone, Send, X } from 'lucide-react';
import {
  CATEGORIES,
  CONTACT_INFO,
  REPAIR_SYMPTOMS,
  type BrandName,
} from '../data/catalog';
import { saveLocalQuote, saveLocalRepair } from '../utils/storage';
import {
  buildQuoteMessage,
  buildRepairMessage,
  buildSmsUrl,
  buildWhatsAppUrl,
  isValidIranMobileOrPhone,
  type ServiceCity,
  type WorkshopSize,
} from '../utils/inquiry';

interface QuoteRepairModalProps {
  open: boolean;
  initialMode: 'quote' | 'repair';
  initialMachineName?: string;
  initialBrand?: BrandName;
  onClose: () => void;
  onSaved?: () => void;
}

const CITIES: ServiceCity[] = ['سراسیاب ملارد', 'مارلیک', 'کرج', 'تهران', 'سایر شهرها'];
const WORKSHOP_SIZES: WorkshopSize[] = ['مزون خانگی', 'کارگاه کوچک', 'تولیدی بزرگ'];

export default function QuoteRepairModal({
  open,
  initialMode,
  initialMachineName = '',
  initialBrand,
  onClose,
  onSaved,
}: QuoteRepairModalProps) {
  const [mode, setMode] = useState<'quote' | 'repair'>(initialMode);
  const [machineType, setMachineType] = useState(
    initialMachineName || CATEGORIES[1].label,
  );
  const [brandPreference, setBrandPreference] = useState<BrandName | 'پیشنهاد کارشناس'>(
    initialBrand || 'JACK',
  );
  const [workshopSize, setWorkshopSize] = useState<WorkshopSize>('کارگاه کوچک');
  const [symptomId, setSymptomId] = useState(REPAIR_SYMPTOMS[0].id);
  const [machineModel, setMachineModel] = useState(initialMachineName || 'JACK A4B');
  const [errorCode, setErrorCode] = useState('');
  const [city, setCity] = useState<ServiceCity>('سراسیاب ملارد');
  const [contactName, setContactName] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');

  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);

  // Sync mode and prefilled machine when re-opened with a different trigger
  useEffect(() => {
    setMode(initialMode);
    setFeedback(null);
    if (initialMachineName) {
      setMachineType(initialMachineName);
      setMachineModel(initialMachineName);
    }
    if (initialBrand) {
      setBrandPreference(initialBrand);
    }
  }, [open, initialMode, initialMachineName, initialBrand]);

  const activeSymptom =
    REPAIR_SYMPTOMS.find((s) => s.id === symptomId) ?? REPAIR_SYMPTOMS[0];

  const message = useMemo(() => {
    if (mode === 'quote') {
      return buildQuoteMessage({
        machineType,
        brandPreference,
        workshopSize,
        city,
        contactName,
        phone,
        notes,
      });
    }
    return buildRepairMessage({
      symptomId,
      machineModel,
      errorCode,
      city,
      contactName,
      phone,
      notes,
    });
  }, [
    mode,
    machineType,
    brandPreference,
    workshopSize,
    symptomId,
    machineModel,
    errorCode,
    city,
    contactName,
    phone,
    notes,
  ]);

  if (!open) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setFeedback({ type: 'error', text: 'کپی خودکار انجام نشد؛ لطفاً متن را دستی کپی کنید.' });
    }
  };

  const handleSaveLocally = () => {
    setFeedback(null);
    if (!contactName.trim()) {
      setFeedback({ type: 'error', text: 'لطفاً نام یا عنوان کارگاه را وارد کنید.' });
      return;
    }
    if (!isValidIranMobileOrPhone(phone)) {
      setFeedback({
        type: 'error',
        text: 'شماره تماس معتبر نیست (مثال: 09129607579).',
      });
      return;
    }

    if (mode === 'quote') {
      saveLocalQuote({
        machineType: machineType.trim() || CATEGORIES[1].label,
        brandPreference,
        workshopSize,
        city,
        contactName: contactName.trim(),
        phone: phone.trim(),
        notes: notes.trim(),
        message,
      });
    } else {
      saveLocalRepair({
        symptomId,
        symptomLabel: activeSymptom.label,
        machineModel: machineModel.trim() || 'ثبت نشده',
        errorCode: errorCode.trim(),
        city,
        contactName: contactName.trim(),
        phone: phone.trim(),
        notes: notes.trim(),
        message,
      });
    }

    setFeedback({
      type: 'ok',
      text:
        mode === 'quote'
          ? 'درخواست پیش‌فاکتور در مرورگر شما ذخیره شد. برای ارسال فوری از واتس‌اپ، پیامک یا تماس مستقیم استفاده کنید.'
          : 'درخواست تعمیر در مرورگر شما ذخیره شد. برای هماهنگی فوری با واحد تعمیرات از واتس‌اپ، پیامک یا تماس مستقیم استفاده کنید.',
    });
    onSaved?.();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quote-repair-title"
    >
      <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-xl">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
          <h2 id="quote-repair-title" className="text-lg font-bold text-slate-900">
            {mode === 'quote'
              ? 'مشاوره و درخواست پیش‌فاکتور سریع'
              : 'درخواست اعزام تعمیرکار و عیب‌یابی سریع'}
          </h2>
          <button
            type="button"
            aria-label="بستن پنجره"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Mode switch tabs */}
        <div className="border-b border-slate-200 bg-slate-50 px-6 py-3">
          <div className="inline-flex rounded-lg bg-slate-200/80 p-1">
            <button
              type="button"
              onClick={() => {
                setMode('quote');
                setFeedback(null);
              }}
              className={`whitespace-nowrap rounded-md px-4 py-1.5 text-xs font-semibold transition-colors ${
                mode === 'quote'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              پیش‌فاکتور خرید
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('repair');
                setFeedback(null);
              }}
              className={`whitespace-nowrap rounded-md px-4 py-1.5 text-xs font-semibold transition-colors ${
                mode === 'repair'
                  ? 'bg-white text-[#B45309] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              اعزام تعمیرکار
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="grid grid-cols-1 gap-6 p-6 md:grid-cols-12">
          <div className="flex flex-col gap-4 md:col-span-7">
            {mode === 'quote' ? (
              <>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="q-machine" className="mb-1 block text-xs font-medium text-slate-700">
                      نوع دستگاه / مدل
                    </label>
                    <input
                      id="q-machine"
                      value={machineType}
                      onChange={(e) => setMachineType(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0284C7] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="q-brand" className="mb-1 block text-xs font-medium text-slate-700">
                      برند مدنظر
                    </label>
                    <select
                      id="q-brand"
                      value={brandPreference}
                      onChange={(e) =>
                        setBrandPreference(e.target.value as BrandName | 'پیشنهاد کارشناس')
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#0284C7] focus:outline-none"
                    >
                      {CONTACT_INFO.brands.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                      <option value="پیشنهاد کارشناس">پیشنهاد کارشناس</option>
                    </select>
                  </div>
                </div>

                <div>
                  <span className="mb-1.5 block text-xs font-medium text-slate-700">مقیاس کارگاه</span>
                  <div className="flex flex-wrap gap-2">
                    {WORKSHOP_SIZES.map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setWorkshopSize(sz)}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                          workshopSize === sz
                            ? 'border-[#0284C7] bg-[#0284C7]/10 text-[#0369A1]'
                            : 'border-slate-300 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <>
                <div>
                  <span className="mb-1.5 block text-xs font-medium text-slate-700">نشانه خرابی</span>
                  <div className="flex flex-wrap gap-2">
                    {REPAIR_SYMPTOMS.map((sym) => (
                      <button
                        key={sym.id}
                        type="button"
                        onClick={() => setSymptomId(sym.id)}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                          symptomId === sym.id
                            ? 'border-[#D97706] bg-[#D97706]/10 text-[#B45309]'
                            : 'border-slate-300 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {sym.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Instant checklist */}
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                  <p className="text-xs font-semibold text-slate-900">
                    چک‌لیست اولیه: {activeSymptom.label}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-600">{activeSymptom.summary}</p>
                  <ul className="mt-2 space-y-1 text-xs text-slate-700">
                    {activeSymptom.quickChecks.map((check) => (
                      <li key={check} className="flex items-start gap-2">
                        <span className="mt-1 text-[#D97706]">•</span>
                        <span>{check}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="r-model" className="mb-1 block text-xs font-medium text-slate-700">
                      مدل دستگاه
                    </label>
                    <input
                      id="r-model"
                      value={machineModel}
                      onChange={(e) => setMachineModel(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#D97706] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="r-err" className="mb-1 block text-xs font-medium text-slate-700">
                      کد خطا (اختیاری)
                    </label>
                    <input
                      id="r-err"
                      dir="ltr"
                      placeholder="مثال: E07"
                      value={errorCode}
                      onChange={(e) => setErrorCode(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-left font-mono text-sm focus:border-[#D97706] focus:outline-none"
                    />
                  </div>
                </div>
              </>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label htmlFor="f-city" className="mb-1 block text-xs font-medium text-slate-700">
                  محدوده / شهر
                </label>
                <select
                  id="f-city"
                  value={city}
                  onChange={(e) => setCity(e.target.value as ServiceCity)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#0284C7] focus:outline-none"
                >
                  {CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="f-name" className="mb-1 block text-xs font-medium text-slate-700">
                  نام / کارگاه
                </label>
                <input
                  id="f-name"
                  placeholder="مثلاً تولیدی بهار"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0284C7] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="f-phone" className="mb-1 block text-xs font-medium text-slate-700">
                  شماره تماس
                </label>
                <input
                  id="f-phone"
                  dir="ltr"
                  placeholder="09129607579"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-left font-mono text-sm tabular-nums focus:border-[#0284C7] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="f-notes" className="mb-1 block text-xs font-medium text-slate-700">
                توضیحات تکمیلی (اختیاری)
              </label>
              <textarea
                id="f-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="نوع پارچه، تعداد دستگاه یا ساعت مناسب برای تماس..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0284C7] focus:outline-none"
              />
            </div>

            {feedback && (
              <p
                className={`rounded-lg px-3 py-2 text-xs font-medium ${
                  feedback.type === 'ok'
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-red-50 text-red-800 border border-red-200'
                }`}
              >
                {feedback.text}
              </p>
            )}

            <button
              type="button"
              onClick={handleSaveLocally}
              className={`w-full rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition-colors ${
                mode === 'quote'
                  ? 'bg-[#0284C7] hover:bg-[#0369A1]'
                  : 'bg-[#D97706] hover:bg-[#B45309]'
              }`}
            >
              ذخیره در سوابق و آماده‌سازی پیام
            </button>
          </div>

          {/* Ready-to-send Inquiry Preview */}
          <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 md:col-span-5">
            <div>
              <h3 className="text-xs font-semibold text-slate-900">پیش‌نمایش پیام آماده ارسال</h3>
              <pre
                data-testid="inquiry-message-preview"
                className="mt-2 whitespace-pre-wrap rounded-lg border border-slate-200 bg-white p-3 font-sans text-xs leading-6 text-slate-800"
              >
                {message}
              </pre>
            </div>

            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100"
              >
                {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                {copied ? 'متن کپی شد' : 'کپی متن استعلام'}
              </button>
              <a
                href={buildWhatsAppUrl(
                  message,
                  mode === 'repair' ? '989353441940' : CONTACT_INFO.whatsappNumber,
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0F172A] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800"
              >
                <MessageSquare className="h-4 w-4" />
                ارسال از طریق واتس‌اپ
              </a>
              <a
                href={buildSmsUrl(
                  message,
                  mode === 'repair'
                    ? CONTACT_INFO.phones.repair.raw
                    : CONTACT_INFO.phones.sales.raw,
                )}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100"
              >
                <Send className="h-4 w-4" />
                ارسال پیامک (SMS)
              </a>
              <a
                href={
                  mode === 'repair'
                    ? CONTACT_INFO.phones.repair.href
                    : CONTACT_INFO.phones.sales.href
                }
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs font-semibold tabular-nums text-slate-900 transition-colors hover:bg-slate-100"
              >
                <Phone className="h-4 w-4 text-[#0284C7]" />
                {mode === 'repair'
                  ? CONTACT_INFO.phones.repair.display
                  : CONTACT_INFO.phones.sales.display}
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
