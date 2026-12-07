import React, { useState, useMemo } from 'react';
import { X, MessageCircle, ShoppingBag, Check, Camera } from 'lucide-react';

const GIFT_CHIPS_EN = ['Congratulations! 🎓', 'Happy Birthday! ✨', 'Get Well Soon 🌸'];
const GIFT_CHIPS_AR = ['ألف مبروك! 🎓', 'كل عام وأنت بخير ✨', 'حمداً لله على السلامة 🌸'];

const FULFILLMENT_META = {
  pickup: { ar: 'استلام من الفرع', en: 'Pickup' },
  delivery: { ar: 'توصيل', en: 'Delivery' },
  gift: { ar: 'إهداء لشخص آخر', en: 'Gift Delivery' },
};

const TIMING_OPTIONS = [
  { id: 'asap', ar: 'أقرب وقت', en: 'ASAP' },
  { id: 'today', ar: 'اليوم', en: 'Today' },
  { id: 'later', ar: 'غداً / موعد آخر', en: 'Tomorrow / Later' },
];

export default function CustomizeArrangementSheet({
  bouquet,
  isOpen,
  onClose,
  orderOptions,
  quickAddons = [],
  onInstantWhatsApp,
  onAddToBag,
  lang = 'ar',
}) {
  const isAr = lang === 'ar';

  const enabledModes = useMemo(
    () =>
      orderOptions?.fulfillment_modes?.length
        ? orderOptions.fulfillment_modes
        : ['pickup', 'delivery', 'gift'],
    [orderOptions]
  );

  const activeAddons = useMemo(
    () =>
      orderOptions?.enable_quick_addons
        ? (quickAddons || []).filter((a) => a.enabled !== false)
        : [],
    [orderOptions?.enable_quick_addons, quickAddons]
  );

  const [prepMode, setPrepMode] = useState('as_shown');
  const [fulfillment, setFulfillment] = useState(enabledModes[0] || 'delivery');
  const [timing, setTiming] = useState('asap');
  const [recipientName, setRecipientName] = useState('');
  const [recipientPhone, setRecipientPhone] = useState('');
  const [area, setArea] = useState('');
  const [selectedAddonIds, setSelectedAddonIds] = useState([]);
  const [giftNote, setGiftNote] = useState('');
  const [requestPhoto, setRequestPhoto] = useState(
    Boolean(orderOptions?.request_photo_before_dispatch !== false)
  );

  if (!isOpen || !bouquet) return null;

  const basePrice = Number(bouquet.price_sar ?? bouquet.price ?? 0);
  const chosenAddons = activeAddons.filter((a) => selectedAddonIds.includes(a.id));
  const addonsSum = chosenAddons.reduce((s, a) => s + Number(a.price_sar || 0), 0);
  const totalPrice = basePrice + addonsSum;

  const toggleAddon = (id) => {
    setSelectedAddonIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const buildConfiguredItem = () => ({
    id: `${bouquet.id}-${Date.now()}`,
    productId: bouquet.id,
    titleAr: bouquet.titleAr || bouquet.name_ar || '',
    titleEn: bouquet.titleEn || bouquet.name_en || bouquet.titleAr || bouquet.name_ar || '',
    image: bouquet.image || bouquet.image_url || '',
    price_sar: basePrice,
    quantity: 1,
    prepMode: orderOptions?.allow_prep_tweaks ? prepMode : null,
    addons: chosenAddons,
    giftNote: orderOptions?.allow_gift_note ? giftNote.trim() : '',
  });

  const buildHandover = () => ({
    mode: fulfillment,
    timing: orderOptions?.show_timing_picker ? timing : null,
    recipientName: fulfillment === 'gift' ? recipientName.trim() : '',
    recipientPhone: fulfillment === 'gift' ? recipientPhone.trim() : '',
    area: fulfillment === 'delivery' || fulfillment === 'gift' ? area.trim() : '',
    requestPhoto: orderOptions?.request_photo_before_dispatch ? requestPhoto : false,
  });

  const handleInstant = () => {
    onInstantWhatsApp?.(buildConfiguredItem(), buildHandover());
  };

  const handleBag = () => {
    onAddToBag?.(buildConfiguredItem(), buildHandover());
    onClose?.();
  };

  const description = isAr ? bouquet.descAr || bouquet.description_ar : bouquet.descEn || bouquet.descAr || bouquet.description_ar;

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs animate-fade-in"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: 'var(--sf-bg)',
          color: 'var(--sf-text)',
          borderColor: 'var(--sf-border)',
          paddingBottom: 'env(safe-area-inset-bottom, 0px)',
        }}
        className="w-full max-w-lg max-h-[90dvh] rounded-t-3xl sm:rounded-3xl border shadow-2xl flex flex-col overflow-hidden animate-slide-up"
      >
        {/* Top Header */}
        <div
          className="px-4 py-3.5 border-b flex items-center justify-between gap-2 shrink-0"
          style={{
            backgroundColor: 'var(--sf-surface)',
            borderColor: 'var(--sf-border)',
          }}
        >
          <div className="flex items-center gap-2 min-w-0">
            <h2 className="font-bold text-sm sm:text-base truncate">
              {isAr ? 'تخصيص الباقة' : 'Customize Arrangement'}
            </h2>
            <span
              className="px-2.5 py-0.5 rounded-full text-xs font-bold shrink-0"
              style={{
                backgroundColor: 'var(--sf-accent)',
                color: 'var(--sf-accent-text)',
              }}
            >
              {totalPrice} {isAr ? 'ر.س' : 'SAR'}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isAr ? 'إغلاق' : 'Close'}
            className="w-9 h-9 rounded-full flex items-center justify-center border"
            style={{
              borderColor: 'var(--sf-border)',
              color: 'var(--sf-muted)',
            }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto overscroll-contain p-4 space-y-5">
          {/* Product Summary Card */}
          <div
            className="p-3 rounded-2xl border flex items-start gap-3"
            style={{
              backgroundColor: 'var(--sf-surface)',
              borderColor: 'var(--sf-border)',
            }}
          >
            <img
              src={bouquet.image}
              alt={isAr ? bouquet.titleAr : bouquet.titleEn}
              className="w-20 h-24 rounded-xl object-cover shrink-0 bg-stone-100"
            />
            <div className="min-w-0 flex-1 space-y-1">
              <h3 className="font-bold text-sm leading-snug">
                {isAr ? bouquet.titleAr : bouquet.titleEn}
              </h3>
              <div className="text-xs font-bold" style={{ color: 'var(--sf-muted)' }}>
                {basePrice} {isAr ? 'ر.س' : 'SAR'}
              </div>
              {description && (
                <p
                  className="text-xs leading-relaxed pt-0.5"
                  style={{ color: 'var(--sf-muted)' }}
                >
                  {description}
                </p>
              )}
            </div>
          </div>

          {/* 1. Preparation Choice (2 clean pills, no extra input) */}
          {orderOptions?.allow_prep_tweaks && (
            <div className="space-y-2">
              <label className="text-xs font-bold block">
                {isAr ? 'التجهيز والتنسيق' : 'Preparation'}
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'as_shown', ar: 'مطابق للصورة', en: 'As Shown in Photo' },
                  { id: 'tweak', ar: 'تعديل الألوان / التغليف', en: 'Tweak Colors / Wrap' },
                ].map((opt) => {
                  const active = prepMode === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPrepMode(opt.id)}
                      className="min-h-[42px] px-3 py-2 rounded-xl text-xs font-bold border transition-all"
                      style={
                        active
                          ? {
                              backgroundColor: 'var(--sf-accent)',
                              color: 'var(--sf-accent-text)',
                              borderColor: 'var(--sf-accent)',
                            }
                          : {
                              backgroundColor: 'var(--sf-surface)',
                              color: 'var(--sf-text)',
                              borderColor: 'var(--sf-border)',
                            }
                      }
                    >
                      {isAr ? opt.ar : opt.en}
                    </button>
                  );
                })}
              </div>
              {prepMode === 'tweak' && (
                <p className="text-[11px]" style={{ color: 'var(--sf-muted)' }}>
                  {isAr
                    ? 'يتم تأكيد تفاصيل تعديل الألوان أو التغليف مباشرة عبر واتساب.'
                    : 'Details confirmed on WhatsApp.'}
                </p>
              )}
            </div>
          )}

          {/* 2. Handover & Timing */}
          <div className="space-y-3">
            {enabledModes.length > 1 && (
              <div className="space-y-2">
                <label className="text-xs font-bold block">
                  {isAr ? 'طريقة الاستلام' : 'Handover'}
                </label>
                <div
                  className="grid gap-2"
                  style={{ gridTemplateColumns: `repeat(${enabledModes.length}, minmax(0, 1fr))` }}
                >
                  {enabledModes.map((m) => {
                    const active = fulfillment === m;
                    return (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setFulfillment(m)}
                        className="min-h-[40px] px-2.5 py-2 rounded-xl text-xs font-bold border transition-all"
                        style={
                          active
                            ? {
                                backgroundColor: 'var(--sf-accent)',
                                color: 'var(--sf-accent-text)',
                                borderColor: 'var(--sf-accent)',
                              }
                            : {
                                backgroundColor: 'var(--sf-surface)',
                                color: 'var(--sf-text)',
                                borderColor: 'var(--sf-border)',
                              }
                        }
                      >
                        {isAr ? FULFILLMENT_META[m].ar : FULFILLMENT_META[m].en}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {orderOptions?.show_timing_picker && (
              <div className="space-y-2">
                <label className="text-xs font-bold block">
                  {isAr ? 'الوقت المفضل' : 'Preferred Timing'}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {TIMING_OPTIONS.map((t) => {
                    const active = timing === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setTiming(t.id)}
                        className="min-h-[38px] px-2 py-1.5 rounded-xl text-[11px] font-bold border transition-all"
                        style={
                          active
                            ? {
                                backgroundColor: 'var(--sf-accent)',
                                color: 'var(--sf-accent-text)',
                                borderColor: 'var(--sf-accent)',
                              }
                            : {
                                backgroundColor: 'var(--sf-surface)',
                                color: 'var(--sf-text)',
                                borderColor: 'var(--sf-border)',
                              }
                        }
                      >
                        {isAr ? t.ar : t.en}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* High-Contrast Gift / Delivery Fields */}
            {fulfillment === 'gift' && (
              <div
                className="p-3.5 rounded-2xl border space-y-2.5"
                style={{
                  backgroundColor: 'var(--sf-surface)',
                  borderColor: 'var(--sf-border)',
                }}
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    placeholder={isAr ? 'اسم المستلم (اختياري)' : 'Recipient Name (optional)'}
                    style={{
                      backgroundColor: 'var(--sf-bg)',
                      borderColor: 'var(--sf-border)',
                      color: 'var(--sf-text)',
                    }}
                    className="w-full rounded-xl border px-3 py-2 text-xs"
                  />
                  <input
                    value={recipientPhone}
                    onChange={(e) => setRecipientPhone(e.target.value)}
                    placeholder={isAr ? 'جوال المستلم (اختياري)' : 'Recipient Phone (optional)'}
                    dir="ltr"
                    style={{
                      backgroundColor: 'var(--sf-bg)',
                      borderColor: 'var(--sf-border)',
                      color: 'var(--sf-text)',
                    }}
                    className="w-full rounded-xl border px-3 py-2 text-xs font-mono"
                  />
                </div>
                <input
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  placeholder={isAr ? 'الحي / المنطقة (اختياري)' : 'District / Area (optional)'}
                  style={{
                    backgroundColor: 'var(--sf-bg)',
                    borderColor: 'var(--sf-border)',
                    color: 'var(--sf-text)',
                  }}
                  className="w-full rounded-xl border px-3 py-2 text-xs"
                />
                <p className="text-[11px]" style={{ color: 'var(--sf-muted)' }}>
                  {isAr
                    ? 'سنتواصل بلطف مع المستلم لتنسيق الموقع دون كشف المفاجأة.'
                    : 'We discreetly coordinate location with the recipient without spoiling the surprise.'}
                </p>
              </div>
            )}

            {fulfillment === 'delivery' && (
              <div
                className="p-3 rounded-2xl border"
                style={{
                  backgroundColor: 'var(--sf-surface)',
                  borderColor: 'var(--sf-border)',
                }}
              >
                <input
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  placeholder={isAr ? 'الحي / المنطقة (اختياري)' : 'District / Area (optional)'}
                  style={{
                    backgroundColor: 'var(--sf-bg)',
                    borderColor: 'var(--sf-border)',
                    color: 'var(--sf-text)',
                  }}
                  className="w-full rounded-xl border px-3 py-2 text-xs"
                />
              </div>
            )}
          </div>

          {/* 3. Quick Add-ons (Only if enabled_quick_addons is ON) */}
          {activeAddons.length > 0 && (
            <div className="space-y-2">
              <label className="text-xs font-bold block">
                {isAr ? 'إضافات سريعة' : 'Quick Add-ons'}
              </label>
              <div className="flex flex-wrap gap-2">
                {activeAddons.map((addon) => {
                  const selected = selectedAddonIds.includes(addon.id);
                  const label = isAr ? addon.name_ar || addon.name_en : addon.name_en || addon.name_ar;
                  return (
                    <button
                      key={addon.id}
                      type="button"
                      onClick={() => toggleAddon(addon.id)}
                      className="min-h-[38px] px-3 py-1.5 rounded-full text-xs font-bold border flex items-center gap-1.5 transition-all"
                      style={
                        selected
                          ? {
                              backgroundColor: 'var(--sf-accent)',
                              color: 'var(--sf-accent-text)',
                              borderColor: 'var(--sf-accent)',
                            }
                          : {
                              backgroundColor: 'var(--sf-surface)',
                              color: 'var(--sf-text)',
                              borderColor: 'var(--sf-border)',
                            }
                      }
                    >
                      {selected && <Check className="w-3.5 h-3.5 shrink-0" />}
                      <span>
                        + {label} ({addon.price_sar} {isAr ? 'ر.س' : 'SAR'})
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 4. Gift Card Note (Optional) — NEVER says "Free" */}
          {orderOptions?.allow_gift_note && (
            <div className="space-y-2">
              <label className="text-xs font-bold block">
                {isAr ? 'رسالة الإهداء (اختياري)' : 'Gift Card Note (Optional)'}
              </label>
              <textarea
                rows={2}
                value={giftNote}
                onChange={(e) => setGiftNote(e.target.value)}
                placeholder={
                  isAr ? 'اكتب عبارتك على كرت الإهداء...' : 'Write your message for the card...'
                }
                style={{
                  backgroundColor: 'var(--sf-surface)',
                  borderColor: 'var(--sf-border)',
                  color: 'var(--sf-text)',
                }}
                className="w-full rounded-xl border px-3 py-2 text-xs resize-none"
              />
              <div className="flex flex-wrap gap-1.5">
                {(isAr ? GIFT_CHIPS_AR : GIFT_CHIPS_EN).map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => setGiftNote(chip)}
                    className="px-2.5 py-1 rounded-full text-[11px] font-medium border"
                    style={{
                      backgroundColor: 'var(--sf-badge-bg)',
                      color: 'var(--sf-badge-text)',
                      borderColor: 'var(--sf-border)',
                    }}
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 5. Photo Before Dispatch */}
          {orderOptions?.request_photo_before_dispatch && (
            <label
              className="flex items-center justify-between gap-3 p-3 rounded-2xl border cursor-pointer"
              style={{
                backgroundColor: 'var(--sf-surface)',
                borderColor: 'var(--sf-border)',
              }}
            >
              <span className="text-xs font-semibold flex items-center gap-2">
                <Camera className="w-4 h-4 shrink-0" style={{ color: 'var(--sf-muted)' }} />
                <span>
                  {isAr
                    ? 'إرسال صورة الباقة قبل التوصيل'
                    : 'Send a photo of the bouquet before dispatch'}
                </span>
              </span>
              <input
                type="checkbox"
                checked={requestPhoto}
                onChange={(e) => setRequestPhoto(e.target.checked)}
                className="w-4 h-4 shrink-0"
                style={{ accentColor: 'var(--sf-accent)' }}
              />
            </label>
          )}
        </div>

        {/* Sticky 2-Button Footer */}
        <div
          className="p-3.5 border-t flex items-center gap-2 shrink-0"
          style={{
            backgroundColor: 'var(--sf-surface)',
            borderColor: 'var(--sf-border)',
          }}
        >
          <button
            type="button"
            onClick={handleInstant}
            className="flex-1 min-h-[48px] px-4 rounded-2xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm transition-transform active:scale-98"
            style={{
              backgroundColor: 'var(--sf-accent)',
              color: 'var(--sf-accent-text)',
            }}
          >
            <MessageCircle className="w-4 h-4 shrink-0" />
            <span className="truncate">
              {isAr
                ? `طلب فوري عبر واتساب • ${totalPrice} ر.س`
                : `Instant WhatsApp Order • ${totalPrice} SAR`}
            </span>
          </button>

          <button
            type="button"
            onClick={handleBag}
            className="min-h-[48px] px-4 rounded-2xl font-bold text-xs sm:text-sm border flex items-center justify-center gap-1.5 shrink-0 transition-transform active:scale-95"
            style={{
              backgroundColor: 'var(--sf-bg)',
              color: 'var(--sf-text)',
              borderColor: 'var(--sf-border)',
            }}
          >
            <ShoppingBag className="w-4 h-4" />
            <span>{isAr ? '+ السلة' : '+ Bag'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
