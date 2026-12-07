import React, { useState, useMemo } from 'react';
import { X, Plus, Minus, Trash2, MessageCircle, Camera } from 'lucide-react';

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

export default function BagDrawer({
  items = [],
  initialHandover,
  isOpen,
  onClose,
  orderOptions,
  onUpdateQty,
  onRemoveItem,
  onCheckoutAll,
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

  const [fulfillment, setFulfillment] = useState(
    initialHandover?.mode && enabledModes.includes(initialHandover.mode)
      ? initialHandover.mode
      : enabledModes[0] || 'delivery'
  );
  const [timing, setTiming] = useState(initialHandover?.timing || 'asap');
  const [recipientName, setRecipientName] = useState(initialHandover?.recipientName || '');
  const [recipientPhone, setRecipientPhone] = useState(initialHandover?.recipientPhone || '');
  const [area, setArea] = useState(initialHandover?.area || '');
  const [requestPhoto, setRequestPhoto] = useState(
    initialHandover?.requestPhoto ?? Boolean(orderOptions?.request_photo_before_dispatch !== false)
  );

  if (!isOpen) return null;

  const grandTotal = items.reduce((sum, item) => {
    const unit = Number(item.price_sar ?? item.price ?? 0);
    const addons = (item.addons || []).reduce((s, a) => s + Number(a.price_sar || 0), 0);
    return sum + (unit + addons) * Number(item.quantity || 1);
  }, 0);

  const handleCheckout = () => {
    if (items.length === 0) return;
    onCheckoutAll?.(items, {
      mode: fulfillment,
      timing: orderOptions?.show_timing_picker ? timing : null,
      recipientName: fulfillment === 'gift' ? recipientName.trim() : '',
      recipientPhone: fulfillment === 'gift' ? recipientPhone.trim() : '',
      area: fulfillment === 'delivery' || fulfillment === 'gift' ? area.trim() : '',
      requestPhoto: orderOptions?.request_photo_before_dispatch ? requestPhoto : false,
    });
  };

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
        <div
          className="px-4 py-3.5 border-b flex items-center justify-between shrink-0"
          style={{
            backgroundColor: 'var(--sf-surface)',
            borderColor: 'var(--sf-border)',
          }}
        >
          <h2 className="font-bold text-sm sm:text-base">
            {isAr ? `سلة الطلبات (${items.length})` : `Your Bag (${items.length})`}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full border flex items-center justify-center"
            style={{ borderColor: 'var(--sf-border)', color: 'var(--sf-muted)' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain p-4 space-y-4">
          {items.length === 0 ? (
            <div className="py-10 text-center text-xs" style={{ color: 'var(--sf-muted)' }}>
              {isAr ? 'سلة الطلبات فارغة حالياً.' : 'Your bag is empty.'}
            </div>
          ) : (
            <>
              <div className="space-y-2.5">
                {items.map((item) => {
                  const unit = Number(item.price_sar ?? item.price ?? 0);
                  const addonsSum = (item.addons || []).reduce(
                    (s, a) => s + Number(a.price_sar || 0),
                    0
                  );
                  const lineTotal = (unit + addonsSum) * Number(item.quantity || 1);

                  return (
                    <div
                      key={item.id}
                      className="p-3 rounded-2xl border flex items-start gap-3"
                      style={{
                        backgroundColor: 'var(--sf-surface)',
                        borderColor: 'var(--sf-border)',
                      }}
                    >
                      <img
                        src={item.image}
                        alt=""
                        className="w-16 h-20 rounded-xl object-cover shrink-0 bg-stone-100"
                      />
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-xs sm:text-sm font-bold truncate">
                            {isAr ? item.titleAr : item.titleEn}
                          </h3>
                          <button
                            type="button"
                            onClick={() => onRemoveItem?.(item.id)}
                            className="p-1 text-rose-600 hover:opacity-80 shrink-0"
                            aria-label="Remove"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {item.prepMode === 'tweak' && (
                          <div className="text-[11px]" style={{ color: 'var(--sf-muted)' }}>
                            {isAr ? '• تعديل الألوان / التغليف' : '• Tweak Colors / Wrap'}
                          </div>
                        )}

                        {item.addons?.length > 0 && (
                          <div className="text-[11px]" style={{ color: 'var(--sf-muted)' }}>
                            {item.addons
                              .map((a) => `+ ${isAr ? a.name_ar : a.name_en} (${a.price_sar})`)
                              .join(' • ')}
                          </div>
                        )}

                        {item.giftNote && (
                          <div className="text-[11px] italic line-clamp-1" style={{ color: 'var(--sf-muted)' }}>
                            "{item.giftNote}"
                          </div>
                        )}

                        <div className="pt-1.5 flex items-center justify-between">
                          <span className="text-xs font-bold">
                            {lineTotal} {isAr ? 'ر.س' : 'SAR'}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => onUpdateQty?.(item.id, (item.quantity || 1) - 1)}
                              className="w-7 h-7 rounded-lg border flex items-center justify-center"
                              style={{ borderColor: 'var(--sf-border)' }}
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="text-xs font-bold w-5 text-center">
                              {item.quantity || 1}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQty?.(item.id, (item.quantity || 1) + 1)}
                              className="w-7 h-7 rounded-lg border flex items-center justify-center"
                              style={{ borderColor: 'var(--sf-border)' }}
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Shared Handover & Timing */}
              <div className="space-y-3 pt-2 border-t" style={{ borderColor: 'var(--sf-border)' }}>
                {enabledModes.length > 1 && (
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold block">
                      {isAr ? 'طريقة الاستلام' : 'Handover'}
                    </label>
                    <div
                      className="grid gap-2"
                      style={{
                        gridTemplateColumns: `repeat(${enabledModes.length}, minmax(0, 1fr))`,
                      }}
                    >
                      {enabledModes.map((m) => {
                        const active = fulfillment === m;
                        return (
                          <button
                            key={m}
                            type="button"
                            onClick={() => setFulfillment(m)}
                            className="min-h-[38px] px-2 rounded-xl text-xs font-bold border"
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
                  <div className="grid grid-cols-3 gap-2">
                    {TIMING_OPTIONS.map((t) => {
                      const active = timing === t.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setTiming(t.id)}
                          className="min-h-[36px] px-2 rounded-xl text-[11px] font-bold border"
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
                )}

                {fulfillment === 'gift' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      value={recipientName}
                      onChange={(e) => setRecipientName(e.target.value)}
                      placeholder={isAr ? 'اسم المستلم (اختياري)' : 'Recipient Name (optional)'}
                      style={{
                        backgroundColor: 'var(--sf-surface)',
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
                        backgroundColor: 'var(--sf-surface)',
                        borderColor: 'var(--sf-border)',
                        color: 'var(--sf-text)',
                      }}
                      className="w-full rounded-xl border px-3 py-2 text-xs font-mono"
                    />
                  </div>
                )}

                {(fulfillment === 'delivery' || fulfillment === 'gift') && (
                  <input
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    placeholder={isAr ? 'الحي / المنطقة (اختياري)' : 'District / Area (optional)'}
                    style={{
                      backgroundColor: 'var(--sf-surface)',
                      borderColor: 'var(--sf-border)',
                      color: 'var(--sf-text)',
                    }}
                    className="w-full rounded-xl border px-3 py-2 text-xs"
                  />
                )}

                {orderOptions?.request_photo_before_dispatch && (
                  <label className="flex items-center justify-between text-xs font-semibold pt-1 cursor-pointer">
                    <span className="flex items-center gap-1.5">
                      <Camera className="w-3.5 h-3.5" style={{ color: 'var(--sf-muted)' }} />
                      <span>
                        {isAr ? 'صورة الباقة قبل التوصيل' : 'Photo before dispatch'}
                      </span>
                    </span>
                    <input
                      type="checkbox"
                      checked={requestPhoto}
                      onChange={(e) => setRequestPhoto(e.target.checked)}
                      className="w-4 h-4"
                      style={{ accentColor: 'var(--sf-accent)' }}
                    />
                  </label>
                )}
              </div>
            </>
          )}
        </div>

        {items.length > 0 && (
          <div
            className="p-3.5 border-t shrink-0"
            style={{
              backgroundColor: 'var(--sf-surface)',
              borderColor: 'var(--sf-border)',
            }}
          >
            <button
              type="button"
              onClick={handleCheckout}
              className="w-full min-h-[48px] px-4 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition-transform active:scale-98"
              style={{
                backgroundColor: 'var(--sf-accent)',
                color: 'var(--sf-accent-text)',
              }}
            >
              <MessageCircle className="w-4 h-4" />
              <span>
                {isAr
                  ? `طلب الكل عبر واتساب • ${grandTotal} ر.س`
                  : `Order All via WhatsApp • ${grandTotal} SAR`}
              </span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
