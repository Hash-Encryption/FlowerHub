import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Globe,
  Loader2,
  Upload,
  MessageCircle,
  KeyRound,
  Copy,
  Check,
  ExternalLink,
  Download,
  LogOut,
  X,
} from 'lucide-react';

export default function OwnerSettingsView({
  shop,
  draft,
  isDirty,
  saving,
  toast,
  errorToast,
  onClearError,
  uploadingLogo,
  uploadingCover,
  onLogoUpload,
  onCoverUpload,
  onChangeContinuous,
  onChangeDiscrete,
  onSave,
  onBack,
  onPreviewWhatsApp,
  newPin,
  onNewPinChange,
  savingPin,
  onSetPin,
  onLogout,
  lang = 'ar',
  onToggleLang,
}) {
  const isAr = lang === 'ar';
  const [copiedKey, setCopiedKey] = useState('');

  const BackIcon = isAr ? ArrowRight : ArrowLeft;
  const liveUrl = `${window.location.origin}/${shop.slug}`;
  const cashierUrl = `${window.location.origin}/${shop.slug}/cashier`;
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(liveUrl)}`;
  const greetingText = isAr
    ? `أهلاً بك في ${draft.name_ar || shop.name_ar} 🌸\nتصفح باقاتنا الجاهزة واطلب فوراً عبر الرابط:\n${liveUrl}`
    : `Welcome to ${draft.name_en || draft.name_ar || shop.name_ar} 🌸\nBrowse our ready bouquets and order instantly:\n${liveUrl}`;

  const copyText = (key, text) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(''), 1800);
  };

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="min-h-[100dvh] bg-[#F8F7F4] text-stone-900">
      {/* Sticky Top Sub-Header */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-stone-200/80">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={onBack}
              className="w-10 h-10 rounded-xl border border-stone-200 bg-white text-stone-800 flex items-center justify-center hover:bg-stone-50 shrink-0"
              aria-label={isAr ? 'رجوع' : 'Back'}
            >
              <BackIcon className="w-4 h-4" />
            </button>
            <h1 className="font-bold text-sm sm:text-base text-stone-900 truncate">
              {isAr ? 'إعدادات المتجر والكاشير' : 'Shop Settings'}
            </h1>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleLang}
              className="min-h-[40px] px-2.5 rounded-xl border border-stone-200 bg-white text-stone-800 text-xs font-bold flex items-center gap-1 hover:bg-stone-50"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{isAr ? 'EN' : 'عربي'}</span>
            </button>

            <button
              type="button"
              disabled={!isDirty || saving}
              onClick={onSave}
              className={`min-h-[40px] px-4 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                isDirty
                  ? 'bg-stone-900 text-white hover:bg-stone-800 shadow-xs'
                  : 'bg-stone-100 text-stone-400 cursor-not-allowed'
              }`}
            >
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{isAr ? 'حفظ الإعدادات' : 'Save Settings'}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-5 space-y-5 pb-16">
        {toast && (
          <div className="rounded-2xl bg-emerald-950 text-white px-4 py-3 text-xs font-bold">
            {toast}
          </div>
        )}
        {errorToast && (
          <div className="rounded-2xl bg-rose-600 text-white px-4 py-3 text-xs font-bold flex items-center justify-between gap-2">
            <span>{errorToast}</span>
            <button type="button" onClick={onClearError} className="p-1">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* 1. STORE IDENTITY */}
        <section className="rounded-3xl bg-white border border-stone-200 p-5 space-y-4">
          <h2 className="font-bold text-sm text-stone-900">
            {isAr ? '1. هوية المتجر' : '1. Store Identity'}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="cursor-pointer rounded-2xl border border-dashed border-stone-300 p-3 flex items-center gap-3 hover:bg-stone-50">
              <input type="file" accept="image/*" onChange={onLogoUpload} className="hidden" />
              <div className="w-14 h-14 rounded-xl bg-stone-100 border border-stone-200 overflow-hidden flex items-center justify-center shrink-0">
                {draft.logo_url ? (
                  <img src={draft.logo_url} alt="" className="w-full h-full object-cover" />
                ) : (
                  <Upload className="w-4 h-4 text-stone-400" />
                )}
              </div>
              <div className="text-xs">
                <div className="font-bold text-stone-900">
                  {uploadingLogo
                    ? isAr
                      ? 'جاري رفع الشعار...'
                      : 'Uploading logo...'
                    : isAr
                      ? 'شعار المتجر'
                      : 'Store Logo'}
                </div>
                <div className="text-[11px] text-stone-500">
                  {isAr ? 'اضغط لتغيير الصورة' : 'Tap to upload WebP logo'}
                </div>
              </div>
            </label>

            <label className="cursor-pointer rounded-2xl border border-dashed border-stone-300 p-3 flex items-center gap-3 hover:bg-stone-50">
              <input type="file" accept="image/*" onChange={onCoverUpload} className="hidden" />
              <div className="w-14 h-14 rounded-xl bg-stone-100 border border-stone-200 overflow-hidden flex items-center justify-center shrink-0">
                {draft.storefront_config?.cover_url ? (
                  <img
                    src={draft.storefront_config.cover_url}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Upload className="w-4 h-4 text-stone-400" />
                )}
              </div>
              <div className="text-xs">
                <div className="font-bold text-stone-900">
                  {uploadingCover
                    ? isAr
                      ? 'جاري رفع الغلاف...'
                      : 'Uploading cover...'
                    : isAr
                      ? 'صورة الغلاف'
                      : 'Cover Photo'}
                </div>
                <div className="text-[11px] text-stone-500">
                  {isAr ? 'تظهر في ترويسة الغلاف الكامل' : 'Used in Full Cover & Compact header'}
                </div>
              </div>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-stone-600 block mb-1">
                {isAr ? 'اسم المتجر بالعربي *' : 'Shop Name (Arabic) *'}
              </label>
              <input
                value={draft.name_ar}
                onChange={(e) => onChangeContinuous((p) => ({ ...p, name_ar: e.target.value }))}
                className="w-full rounded-xl border border-stone-300 px-3 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-stone-600 block mb-1">
                {isAr ? 'اسم المتجر بالإنجليزي' : 'Shop Name (English)'}
              </label>
              <input
                value={draft.name_en}
                onChange={(e) => onChangeContinuous((p) => ({ ...p, name_en: e.target.value }))}
                className="w-full rounded-xl border border-stone-300 px-3 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-stone-600 block mb-1">
                {isAr ? 'نبذة قصيرة (عربي)' : 'Tagline (Arabic)'}
              </label>
              <input
                value={draft.tagline_ar}
                onChange={(e) => onChangeContinuous((p) => ({ ...p, tagline_ar: e.target.value }))}
                className="w-full rounded-xl border border-stone-300 px-3 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-stone-600 block mb-1">
                {isAr ? 'نبذة قصيرة (إنجليزي)' : 'Tagline (English)'}
              </label>
              <input
                value={draft.tagline_en}
                onChange={(e) => onChangeContinuous((p) => ({ ...p, tagline_en: e.target.value }))}
                className="w-full rounded-xl border border-stone-300 px-3 py-2.5 text-sm"
              />
            </div>
          </div>
        </section>

        {/* 2. ORDERS & CONTACT */}
        <section className="rounded-3xl bg-white border border-stone-200 p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-bold text-sm text-stone-900">
              {isAr ? '2. الطلبات والتواصل' : '2. Orders & Contact'}
            </h2>
            <button
              type="button"
              onClick={onPreviewWhatsApp}
              className="px-3 py-1.5 rounded-xl bg-[#25D366] text-white text-xs font-bold flex items-center gap-1.5"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>{isAr ? 'معاينة رسالة واتساب' : 'Preview WhatsApp Order'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-stone-600 block mb-1">
                {isAr ? 'رقم الواتساب' : 'WhatsApp Number'}
              </label>
              <input
                value={draft.whatsapp_number}
                onChange={(e) =>
                  onChangeContinuous((p) => ({ ...p, whatsapp_number: e.target.value }))
                }
                dir="ltr"
                placeholder="966500000000"
                className="w-full rounded-xl border border-stone-300 px-3 py-2.5 text-sm font-mono"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-stone-600 block mb-1">
                {isAr ? 'المدينة' : 'City'}
              </label>
              <input
                value={draft.city}
                onChange={(e) => onChangeContinuous((p) => ({ ...p, city: e.target.value }))}
                className="w-full rounded-xl border border-stone-300 px-3 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-stone-600 block mb-1">
                {isAr ? 'ساعات العمل' : 'Working Hours'}
              </label>
              <input
                value={draft.working_hours}
                onChange={(e) =>
                  onChangeContinuous((p) => ({ ...p, working_hours: e.target.value }))
                }
                placeholder={isAr ? '9 ص - 11 م' : '9 AM - 11 PM'}
                className="w-full rounded-xl border border-stone-300 px-3 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-stone-600 block mb-1">
                {isAr ? 'وقت التجهيز' : 'Prep Time'}
              </label>
              <input
                value={draft.prep_time_text}
                onChange={(e) =>
                  onChangeContinuous((p) => ({ ...p, prep_time_text: e.target.value }))
                }
                placeholder={isAr ? '30 دقيقة' : '30 mins'}
                className="w-full rounded-xl border border-stone-300 px-3 py-2.5 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-bold text-stone-600 block mb-1">
                {isAr ? 'ملاحظة التوصيل' : 'Delivery Note'}
              </label>
              <input
                value={draft.delivery_note}
                onChange={(e) =>
                  onChangeContinuous((p) => ({ ...p, delivery_note: e.target.value }))
                }
                placeholder={isAr ? 'توصيل خلال ساعتين لجميع الأحياء' : 'Same-day delivery'}
                className="w-full rounded-xl border border-stone-300 px-3 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-stone-600 block mb-1">
                {isAr ? 'رابط خرائط قوقل' : 'Google Maps URL'}
              </label>
              <input
                value={draft.maps_url}
                onChange={(e) => onChangeContinuous((p) => ({ ...p, maps_url: e.target.value }))}
                dir="ltr"
                placeholder="https://maps.app.goo.gl/..."
                className="w-full rounded-xl border border-stone-300 px-3 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-stone-600 block mb-1">
                {isAr ? 'رابط انستغرام' : 'Instagram URL'}
              </label>
              <input
                value={draft.instagram_url}
                onChange={(e) =>
                  onChangeContinuous((p) => ({ ...p, instagram_url: e.target.value }))
                }
                dir="ltr"
                placeholder="https://instagram.com/yourshop"
                className="w-full rounded-xl border border-stone-300 px-3 py-2.5 text-sm"
              />
            </div>
          </div>

          <label className="flex items-center justify-between p-3.5 rounded-2xl border border-stone-200 bg-stone-50 cursor-pointer">
            <div>
              <div className="text-xs font-bold text-stone-900">
                {isAr ? 'وضع الانشغال / إيقاف الطلبات مؤقتاً' : 'Store Paused / Busy Mode'}
              </div>
              <div className="text-[11px] text-stone-500">
                {isAr
                  ? 'يعرض تنبيه انشغال في أعلى المتجر'
                  : 'Displays a busy notice at the top of your storefront'}
              </div>
            </div>
            <input
              type="checkbox"
              checked={draft.is_paused}
              onChange={(e) => onChangeDiscrete((p) => ({ ...p, is_paused: e.target.checked }))}
              className="w-5 h-5 accent-stone-900"
            />
          </label>
        </section>

        {/* 2B. ORDER OPTIONS & UPSELLS */}
        <section className="rounded-3xl bg-white border border-stone-200 p-5 space-y-4">
          <h2 className="font-bold text-sm text-stone-900">
            {isAr ? 'خيارات الطلب والإضافات' : 'Order Options & Upsells'}
          </h2>

          {/* Fulfillment Modes (min 1 selected) */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-stone-600 block">
              {isAr ? 'طرق الاستلام المتاحة' : 'Fulfillment Modes'}
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'pickup', ar: 'استلام من الفرع', en: 'Pickup' },
                { id: 'delivery', ar: 'توصيل', en: 'Delivery' },
                { id: 'gift', ar: 'إهداء لشخص آخر', en: 'Gift Delivery' },
              ].map((m) => {
                const modes = draft.storefront_config?.order_options?.fulfillment_modes || [
                  'pickup',
                  'delivery',
                  'gift',
                ];
                const active = modes.includes(m.id);
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      const next = active
                        ? modes.length > 1
                          ? modes.filter((x) => x !== m.id)
                          : modes
                        : [...modes, m.id];
                      onChangeDiscrete((p) => ({
                        ...p,
                        storefront_config: {
                          ...p.storefront_config,
                          order_options: {
                            ...p.storefront_config.order_options,
                            fulfillment_modes: next,
                          },
                        },
                      }));
                    }}
                    className={`min-h-[40px] px-2.5 rounded-xl text-xs font-bold border transition-all ${
                      active
                        ? 'bg-stone-900 text-white border-stone-900'
                        : 'bg-stone-50 text-stone-600 border-stone-200'
                    }`}
                  >
                    {isAr ? m.ar : m.en}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Compact Toggle Rows */}
          <div className="divide-y divide-stone-100 border border-stone-200 rounded-2xl overflow-hidden">
            {[
              {
                key: 'show_timing_picker',
                ar: 'السؤال عن الوقت المفضل (أقرب وقت / اليوم / غداً)',
                en: 'Ask preferred time (ASAP / Today / Tomorrow)',
              },
              {
                key: 'allow_prep_tweaks',
                ar: 'السماح بطلب تعديل الألوان أو التغليف',
                en: 'Allow color/wrap tweak requests',
              },
              {
                key: 'allow_gift_note',
                ar: 'إتاحة حقل رسالة بطاقة الإهداء',
                en: 'Allow gift card note',
              },
              {
                key: 'request_photo_before_dispatch',
                ar: 'خيار إرسال صورة الباقة قبل التوصيل',
                en: 'Offer photo before dispatch',
              },
            ].map((row) => (
              <label
                key={row.key}
                className="flex items-center justify-between gap-3 px-3.5 py-2.5 bg-white cursor-pointer hover:bg-stone-50/70"
              >
                <span className="text-xs font-semibold text-stone-800">
                  {isAr ? row.ar : row.en}
                </span>
                <input
                  type="checkbox"
                  checked={Boolean(draft.storefront_config?.order_options?.[row.key])}
                  onChange={(e) =>
                    onChangeDiscrete((p) => ({
                      ...p,
                      storefront_config: {
                        ...p.storefront_config,
                        order_options: {
                          ...p.storefront_config.order_options,
                          [row.key]: e.target.checked,
                        },
                      },
                    }))
                  }
                  className="w-4 h-4 accent-stone-900 shrink-0"
                />
              </label>
            ))}
          </div>

          {/* Quick Add-ons (3 Upsells) — OFF by default */}
          <div className="rounded-2xl border border-stone-200 overflow-hidden">
            <label className="flex items-center justify-between gap-3 p-3.5 bg-stone-50 cursor-pointer">
              <div>
                <div className="text-xs font-bold text-stone-900">
                  {isAr ? 'إضافات سريعة (3 إضافات)' : 'Quick Add-ons (3 Upsells)'}
                </div>
                <div className="text-[11px] text-stone-500">
                  {isAr
                    ? 'فعّلها فقط إذا كان متجرك يوفر إضافات مثل البالونات أو الشوكولاتة'
                    : 'Enable only if you stock upsells like toppers, balloons, or chocolates'}
                </div>
              </div>
              <input
                type="checkbox"
                checked={Boolean(draft.storefront_config?.order_options?.enable_quick_addons)}
                onChange={(e) =>
                  onChangeDiscrete((p) => ({
                    ...p,
                    storefront_config: {
                      ...p.storefront_config,
                      order_options: {
                        ...p.storefront_config.order_options,
                        enable_quick_addons: e.target.checked,
                      },
                    },
                  }))
                }
                className="w-5 h-5 accent-stone-900 shrink-0"
              />
            </label>

            {draft.storefront_config?.order_options?.enable_quick_addons && (
              <div className="p-3.5 bg-white border-t border-stone-200 space-y-2.5">
                {(draft.storefront_config?.quick_addons || []).map((addon, idx) => (
                  <div
                    key={addon.id || idx}
                    className="p-2.5 rounded-xl border border-stone-200 bg-stone-50/50 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <label className="flex items-center gap-2 text-xs font-bold text-stone-800 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={addon.enabled !== false}
                          onChange={(e) =>
                            onChangeDiscrete((p) => {
                              const next = [...(p.storefront_config.quick_addons || [])];
                              next[idx] = { ...next[idx], enabled: e.target.checked };
                              return {
                                ...p,
                                storefront_config: { ...p.storefront_config, quick_addons: next },
                              };
                            })
                          }
                          className="w-4 h-4 accent-stone-900"
                        />
                        <span>{isAr ? `إضافة ${idx + 1}` : `Add-on ${idx + 1}`}</span>
                      </label>
                      <div className="flex items-center gap-1">
                        <input
                          type="number"
                          min="0"
                          value={addon.price_sar}
                          onChange={(e) =>
                            onChangeContinuous((p) => {
                              const next = [...(p.storefront_config.quick_addons || [])];
                              next[idx] = { ...next[idx], price_sar: Number(e.target.value) || 0 };
                              return {
                                ...p,
                                storefront_config: { ...p.storefront_config, quick_addons: next },
                              };
                            })
                          }
                          className="w-20 rounded-lg border border-stone-300 bg-white px-2 py-1 text-xs font-mono text-center"
                        />
                        <span className="text-[11px] font-bold text-stone-500">
                          {isAr ? 'ر.س' : 'SAR'}
                        </span>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        value={addon.name_ar}
                        onChange={(e) =>
                          onChangeContinuous((p) => {
                            const next = [...(p.storefront_config.quick_addons || [])];
                            next[idx] = { ...next[idx], name_ar: e.target.value };
                            return {
                              ...p,
                              storefront_config: { ...p.storefront_config, quick_addons: next },
                            };
                          })
                        }
                        placeholder={isAr ? 'الاسم بالعربي' : 'Arabic Name'}
                        className="w-full rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs"
                      />
                      <input
                        value={addon.name_en}
                        onChange={(e) =>
                          onChangeContinuous((p) => {
                            const next = [...(p.storefront_config.quick_addons || [])];
                            next[idx] = { ...next[idx], name_en: e.target.value };
                            return {
                              ...p,
                              storefront_config: { ...p.storefront_config, quick_addons: next },
                            };
                          })
                        }
                        placeholder="English Name"
                        className="w-full rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* 3. CASHIERS & HARDWARE */}
        <section className="rounded-3xl bg-white border border-stone-200 p-5 space-y-4">
          <div className="flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-stone-700" />
            <h2 className="font-bold text-sm text-stone-900">
              {isAr ? '3. الكاشير والطابعة الحرارية' : '3. Cashiers & Hardware'}
            </h2>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-stone-600 block">
              {isAr ? 'رابط بوابة الكاشير للموظفين' : 'Staff Cashier Portal Link'}
            </label>
            <div className="flex items-center gap-2">
              <input
                readOnly
                value={cashierUrl}
                dir="ltr"
                className="flex-1 rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-xs font-mono"
              />
              <button
                type="button"
                onClick={() => copyText('settingsCashier', cashierUrl)}
                className="min-h-[40px] px-3 rounded-xl bg-stone-900 text-white text-xs font-bold flex items-center gap-1"
              >
                {copiedKey === 'settingsCashier' ? (
                  <Check className="w-3.5 h-3.5" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>{isAr ? 'نسخ' : 'Copy'}</span>
              </button>
              <Link
                to={`/${shop.slug}/cashier`}
                target="_blank"
                className="min-h-[40px] px-3 rounded-xl border border-stone-300 bg-white text-stone-800 text-xs font-bold flex items-center gap-1"
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          <form onSubmit={onSetPin} className="space-y-2">
            <label className="text-xs font-bold text-stone-600 block">
              {isAr ? 'تعيين / تحديث رمز الكاشير (PIN)' : 'Set / Update Cashier PIN'}
            </label>
            <div className="flex items-center gap-2">
              <input
                type="password"
                inputMode="numeric"
                minLength={4}
                required
                value={newPin}
                onChange={(e) => onNewPinChange(e.target.value)}
                placeholder={isAr ? 'أدخل 4 إلى 6 أرقام' : 'Enter 4-6 digit PIN'}
                className="flex-1 rounded-xl border border-stone-300 px-3 py-2.5 text-sm"
              />
              <button
                type="submit"
                disabled={savingPin}
                className="min-h-[42px] px-4 rounded-xl bg-stone-900 text-white text-xs font-bold disabled:opacity-50"
              >
                {savingPin
                  ? isAr
                    ? 'جاري الحفظ...'
                    : 'Saving...'
                  : isAr
                    ? 'تحديث الرمز'
                    : 'Update PIN'}
              </button>
            </div>
          </form>

          <label className="flex items-center justify-between p-3.5 rounded-2xl border border-stone-200 bg-stone-50 cursor-pointer">
            <div>
              <div className="text-xs font-bold text-stone-900">
                {isAr ? 'تفعيل الطابعة الحرارية' : 'Enable Thermal Printer'}
              </div>
              <div className="text-[11px] text-stone-500">
                {isAr
                  ? 'إظهار خيار طباعة الفواتير وتذاكر الطلب'
                  : 'Show thermal receipt & florist slip print actions'}
              </div>
            </div>
            <input
              type="checkbox"
              checked={draft.enable_thermal_printer}
              onChange={(e) =>
                onChangeDiscrete((p) => ({ ...p, enable_thermal_printer: e.target.checked }))
              }
              className="w-5 h-5 accent-stone-900"
            />
          </label>
        </section>

        {/* 4. LAUNCH KIT & SHARING */}
        <section className="rounded-3xl bg-white border border-stone-200 p-5 space-y-4">
          <h2 className="font-bold text-sm text-stone-900">
            {isAr ? '4. حزمة الإطلاق والمشاركة' : '4. Launch Kit & Sharing'}
          </h2>

          <div className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-2xl bg-stone-50 border border-stone-200">
            <img
              src={qrUrl}
              alt="Store QR Code"
              className="w-28 h-28 rounded-xl border border-stone-200 bg-white p-1.5 shrink-0"
            />
            <div className="flex-1 min-w-0 space-y-2.5 w-full">
              <div className="flex items-center gap-2">
                <input
                  readOnly
                  value={liveUrl}
                  dir="ltr"
                  className="flex-1 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-mono"
                />
                <button
                  type="button"
                  onClick={() => copyText('settingsLive', liveUrl)}
                  className="min-h-[38px] px-3 rounded-xl bg-stone-900 text-white text-xs font-bold flex items-center gap-1"
                >
                  {copiedKey === 'settingsLive' ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{isAr ? 'نسخ' : 'Copy'}</span>
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                <a
                  href={qrUrl}
                  download={`${shop.slug}-qr.png`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs font-bold flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{isAr ? 'تحميل QR' : 'Download QR'}</span>
                </a>
                <button
                  type="button"
                  onClick={() => copyText('settingsGreeting', greetingText)}
                  className="px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs font-bold flex items-center gap-1.5"
                >
                  {copiedKey === 'settingsGreeting' ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{isAr ? 'نسخ رسالة الترحيب' : 'Copy Auto-Greeting'}</span>
                </button>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(greetingText)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-2 rounded-xl bg-[#25D366] text-white text-xs font-bold flex items-center gap-1.5"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>{isAr ? 'مشاركة واتساب' : 'Share WhatsApp'}</span>
                </a>
              </div>
            </div>
          </div>

          <div className="pt-3 space-y-2.5 border-t border-stone-100">
            <div className="flex items-center justify-between text-xs">
              <div>
                <span className="text-stone-500">
                  {isAr ? 'حالة الاشتراك: ' : 'Subscription: '}
                </span>
                <span className="font-bold text-emerald-800">{shop.status}</span>
                {shop.paid_until && (
                  <span className="text-stone-400 ms-2">
                    ({new Date(shop.paid_until).toLocaleDateString(isAr ? 'ar-SA' : 'en-US')})
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={onLogout}
                className="px-3 py-1.5 rounded-xl bg-stone-100 text-stone-700 hover:bg-rose-50 hover:text-rose-700 font-bold flex items-center gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{isAr ? 'تسجيل الخروج' : 'Sign Out'}</span>
              </button>
            </div>

            <a
              href="https://wa.me/966565114955"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full min-h-[42px] px-4 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>
                {isAr
                  ? 'التواصل مع الدعم الفني (0565114955)'
                  : 'Contact Support (0565114955)'}
              </span>
            </a>
          </div>
        </section>
      </main>
    </div>
  );
}
