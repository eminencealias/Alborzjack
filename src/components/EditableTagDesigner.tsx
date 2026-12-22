import { useMemo, useState } from 'react';
import DOMPurify from 'dompurify';
import { ArrowDown, ArrowUp, Download, Eye, EyeOff } from 'lucide-react';
import { CONTACT_INFO } from '../data/catalog';
import { generateRepairTagSvg, moveLayer, type TagLayerConfig } from '../utils/inquiry';

const INITIAL_LAYERS: TagLayerConfig[] = [
  { id: 'frame', label: 'پس‌زمینه و قاب', visible: true },
  { id: 'brandHeader', label: 'سرلوحه برند', visible: true },
  { id: 'deviceSlot', label: 'مشخصات دستگاه', visible: true },
  { id: 'phonesBlock', label: 'شماره‌های تماس', visible: true },
  { id: 'qrFooter', label: 'نشانی و برندها', visible: true },
];

const ACCENT_SWATCHES = ['#0284C7', '#D97706', '#059669', '#DC2626'];
const SURFACE_SWATCHES = ['#0F172A', '#1E293B', '#111827'];

export default function EditableTagDesigner() {
  const [layers, setLayers] = useState<TagLayerConfig[]>(INITIAL_LAYERS);
  const [brandTitle, setBrandTitle] = useState(CONTACT_INFO.brandFa);
  const [subtitle, setSubtitle] = useState('نماینده فروش و تعمیر تخصصی ماشین‌آلات دوخت و برش');
  const [deviceModel, setDeviceModel] = useState('JACK A4B — تنظیم تایمینگ و برد');
  const [ticketCode, setTicketCode] = useState('AJ-1405-084');
  const [accentColor, setAccentColor] = useState('#0284C7');
  const [surfaceColor, setSurfaceColor] = useState('#0F172A');

  const rawSvg = useMemo(
    () =>
      generateRepairTagSvg({
        layers,
        brandTitle,
        subtitle,
        deviceModel,
        ticketCode,
        accentColor,
        surfaceColor,
      }),
    [layers, brandTitle, subtitle, deviceModel, ticketCode, accentColor, surfaceColor],
  );

  const sanitizedSvg = useMemo(
    () => DOMPurify.sanitize(rawSvg, { USE_PROFILES: { svg: true } }),
    [rawSvg],
  );

  const toggleVisibility = (id: TagLayerConfig['id']) => {
    setLayers((prev) => prev.map((l) => (l.id === id ? { ...l, visible: !l.visible } : l)));
  };

  const handleDownload = () => {
    const blob = new Blob([sanitizedSvg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `alborz-jack-tag-${ticketCode || 'label'}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="grid grid-cols-1 gap-8 rounded-2xl border border-slate-200 bg-white p-6 lg:grid-cols-12 lg:p-8">
      {/* Live SVG Preview */}
      <div className="flex flex-col justify-between gap-4 lg:col-span-7">
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-100 p-4 sm:p-6">
          <div
            dir="ltr"
            data-testid="svg-tag-preview"
            className="mx-auto w-full max-w-[600px] [&>svg]:h-auto [&>svg]:w-full"
            dangerouslySetInnerHTML={{ __html: sanitizedSvg }}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-600">رنگ تاکیدی:</span>
              {ACCENT_SWATCHES.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-label={`رنگ تاکیدی ${c}`}
                  onClick={() => setAccentColor(c)}
                  className={`h-6 w-6 rounded-full border transition-transform hover:scale-105 ${
                    accentColor === c ? 'border-slate-900 ring-2 ring-slate-300' : 'border-slate-200'
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-600">رنگ پس‌زمینه:</span>
              {SURFACE_SWATCHES.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-label={`رنگ پس‌زمینه ${c}`}
                  onClick={() => setSurfaceColor(c)}
                  className={`h-6 w-6 rounded-full border transition-transform hover:scale-105 ${
                    surfaceColor === c ? 'border-slate-900 ring-2 ring-slate-300' : 'border-slate-200'
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800"
          >
            <Download className="h-4 w-4" />
            دانلود برچسب SVG
          </button>
        </div>
      </div>

      {/* Controls: Live Text + Toggleable/Reorderable Layers */}
      <div className="flex flex-col gap-6 lg:col-span-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="tag-brand" className="mb-1 block text-xs font-medium text-slate-700">
              عنوان برند
            </label>
            <input
              id="tag-brand"
              value={brandTitle}
              onChange={(e) => setBrandTitle(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#0284C7] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="tag-code" className="mb-1 block text-xs font-medium text-slate-700">
              شماره قبض تعمیر
            </label>
            <input
              id="tag-code"
              dir="ltr"
              value={ticketCode}
              onChange={(e) => setTicketCode(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-left font-mono text-sm tabular-nums text-slate-900 focus:border-[#0284C7] focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="tag-subtitle" className="mb-1 block text-xs font-medium text-slate-700">
              توضیح کوتاه سرلوحه
            </label>
            <input
              id="tag-subtitle"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#0284C7] focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="tag-device" className="mb-1 block text-xs font-medium text-slate-700">
              مدل دستگاه / شرح سفارش
            </label>
            <input
              id="tag-device"
              value={deviceModel}
              onChange={(e) => setDeviceModel(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#0284C7] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <h3 className="mb-2.5 text-sm font-semibold text-slate-900">مدیریت لایه‌های SVG</h3>
          <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200">
            {layers.map((layer, index) => (
              <li
                key={layer.id}
                className="flex items-center justify-between gap-2 px-3 py-2.5 text-sm"
              >
                <button
                  type="button"
                  onClick={() => toggleVisibility(layer.id)}
                  className="inline-flex items-center gap-2 text-right font-medium text-slate-800 hover:text-[#0284C7]"
                >
                  {layer.visible ? (
                    <Eye className="h-4 w-4 text-[#0284C7]" />
                  ) : (
                    <EyeOff className="h-4 w-4 text-slate-400" />
                  )}
                  <span className={layer.visible ? '' : 'text-slate-400 line-through'}>
                    {layer.label}
                  </span>
                </button>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={index === 0}
                    aria-label={`انتقال لایه ${layer.label} به بالا`}
                    onClick={() => setLayers((prev) => moveLayer(prev, layer.id, 'up'))}
                    className="rounded-md p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-30"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={index === layers.length - 1}
                    aria-label={`انتقال لایه ${layer.label} به پایین`}
                    onClick={() => setLayers((prev) => moveLayer(prev, layer.id, 'down'))}
                    className="rounded-md p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-30"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
