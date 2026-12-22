import { useEffect, useState } from 'react';
import { Bookmark, MessageSquare, Trash2, X } from 'lucide-react';
import { CATALOG_ITEMS, CONTACT_INFO } from '../data/catalog';
import { buildWhatsAppUrl } from '../utils/inquiry';
import {
  deleteLocalQuote,
  deleteLocalRepair,
  loadLocalQuotes,
  loadLocalRepairs,
  type SavedLocalQuote,
  type SavedLocalRepair,
} from '../utils/storage';

interface AccountHistoryDrawerProps {
  open: boolean;
  favoriteIds: string[];
  refreshToken: number;
  onClose: () => void;
  onToggleFavorite: (id: string) => void;
}

export default function AccountHistoryDrawer({
  open,
  favoriteIds,
  refreshToken,
  onClose,
  onToggleFavorite,
}: AccountHistoryDrawerProps) {
  const [quotes, setQuotes] = useState<SavedLocalQuote[]>([]);
  const [repairs, setRepairs] = useState<SavedLocalRepair[]>([]);

  useEffect(() => {
    if (!open) return;
    setQuotes(loadLocalQuotes());
    setRepairs(loadLocalRepairs());
  }, [open, refreshToken]);

  if (!open) return null;

  const favoriteMachines = CATALOG_ITEMS.filter((item) => favoriteIds.includes(item.id));

  const handleDeleteQuote = (id: number) => {
    setQuotes(deleteLocalQuote(id));
  };

  const handleDeleteRepair = (id: number) => {
    setRepairs(deleteLocalRepair(id));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-start bg-slate-950/50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="history-drawer-title"
    >
      <div className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <h2 id="history-drawer-title" className="text-base font-bold text-slate-900">
            سوابق و مدل‌های ذخیره‌شده
          </h2>
          <button
            type="button"
            aria-label="بستن پنل سوابق"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto p-5">
          <p className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs leading-6 text-slate-600">
            مدل‌های نشان‌شده و درخواست‌های پیش‌فاکتور یا تعمیر فقط در حافظه همین مرورگر (localStorage) نگهداری می‌شوند و برای ارسال فوری می‌توانید از واتس‌اپ یا تماس مستقیم استفاده کنید.
          </p>

          {/* Bookmarked models */}
          <section>
            <h3 className="mb-2.5 flex items-center gap-1.5 text-sm font-semibold text-slate-900">
              <Bookmark className="h-4 w-4 text-[#0284C7]" />
              مدل‌های نشان‌شده ({favoriteMachines.length})
            </h3>
            {favoriteMachines.length === 0 ? (
              <p className="text-xs text-slate-500">هنوز مدلی را نشان نکرده‌اید.</p>
            ) : (
              <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200">
                {favoriteMachines.map((m) => (
                  <li key={m.id} className="flex items-center justify-between gap-2 p-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{m.name}</p>
                      <p className="text-xs text-slate-500">
                        {m.brand} · {m.sku}
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label={`حذف ${m.name} از نشان‌شده‌ها`}
                      onClick={() => onToggleFavorite(m.id)}
                      className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Locally saved quotes */}
          <section>
            <h3 className="mb-2.5 text-sm font-semibold text-slate-900">
              پیش‌فاکتورهای ذخیره‌شده ({quotes.length})
            </h3>
            {quotes.length === 0 ? (
              <p className="text-xs text-slate-500">پیش‌فاکتوری ذخیره نشده است.</p>
            ) : (
              <ul className="space-y-2">
                {quotes.map((q) => (
                  <li
                    key={q.id}
                    className="rounded-xl border border-slate-200 p-3 text-xs leading-5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-slate-900">{q.machineType}</p>
                        <p className="text-slate-600">
                          {q.brandPreference} · {q.workshopSize} · {q.city}
                        </p>
                        <p className="mt-1 font-mono text-[11px] tabular-nums text-slate-500">
                          {q.contactName} — {q.phone}
                        </p>
                        <a
                          href={buildWhatsAppUrl(q.message, CONTACT_INFO.whatsappNumber)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2 inline-flex items-center gap-1 font-semibold text-[#0369A1] hover:underline"
                        >
                          <MessageSquare className="h-3.5 w-3.5" />
                          ارسال مجدد در واتس‌اپ
                        </a>
                      </div>
                      <button
                        type="button"
                        aria-label={`حذف پیش‌فاکتور ${q.machineType}`}
                        onClick={() => handleDeleteQuote(q.id)}
                        className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Locally saved repairs */}
          <section>
            <h3 className="mb-2.5 text-sm font-semibold text-slate-900">
              درخواست‌های تعمیر ذخیره‌شده ({repairs.length})
            </h3>
            {repairs.length === 0 ? (
              <p className="text-xs text-slate-500">درخواست تعمیری ذخیره نشده است.</p>
            ) : (
              <ul className="space-y-2">
                {repairs.map((r) => (
                  <li
                    key={r.id}
                    className="rounded-xl border border-slate-200 p-3 text-xs leading-5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-slate-900">
                          {r.symptomLabel} — {r.machineModel}
                        </p>
                        <p className="text-slate-600">
                          {r.city}
                          {r.errorCode ? ` · کد خطا: ${r.errorCode}` : ''}
                        </p>
                        <p className="mt-1 font-mono text-[11px] tabular-nums text-slate-500">
                          {r.contactName} — {r.phone}
                        </p>
                        <a
                          href={buildWhatsAppUrl(r.message, '989353441940')}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2 inline-flex items-center gap-1 font-semibold text-[#B45309] hover:underline"
                        >
                          <MessageSquare className="h-3.5 w-3.5" />
                          ارسال مجدد به تعمیرات در واتس‌اپ
                        </a>
                      </div>
                      <button
                        type="button"
                        aria-label={`حذف درخواست تعمیر ${r.machineModel}`}
                        onClick={() => handleDeleteRepair(r.id)}
                        className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
