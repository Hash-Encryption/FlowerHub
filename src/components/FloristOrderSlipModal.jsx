import React, { useState } from 'react';
import {
  X,
  Printer,
  Copy,
  Check,
  MapPin,
  Phone,
  Clock,
  Sparkles,
} from 'lucide-react';

const FULFILLMENT_LABELS = {
  pickup: { ar: 'استلام من الفرع', en: 'Store Pickup' },
  delivery: { ar: 'توصيل', en: 'Delivery' },
  gift: { ar: 'إهداء لشخص آخر', en: 'Gift Delivery' },
};

const TIMING_LABELS = {
  asap: { ar: 'أقرب وقت', en: 'ASAP' },
  today: { ar: 'اليوم', en: 'Today' },
  later: { ar: 'غداً / موعد آخر', en: 'Tomorrow / Later' },
};

/**
 * Standalone, swappable Florist Order Slip & Printable A6 Gift Card modal.
 * Accepts `{ order, shop, isOpen, onClose, isModal, lang }`.
 * Falls back to a sample demo order only when `order` is omitted (used by /demo).
 */
export default function FloristOrderSlipModal({
  order,
  shop,
  isOpen = true,
  onClose,
  isModal = true,
  lang = 'ar',
}) {
  const [orderStatus, setOrderStatus] = useState('in_prep'); // 'new' | 'in_prep' | 'ready'
  const [copiedCard, setCopiedCard] = useState(false);

  const isAr = lang === 'ar';
  const [formattedDate] = useState(() =>
    new Date().toLocaleDateString(lang === 'ar' ? 'ar-SA' : 'en-US')
  );

  if (isModal && !isOpen) return null;

  const shopName = shop
    ? isAr
      ? shop.name_ar || shop.shopNameAr || 'المتجر'
      : shop.name_en || shop.shopNameEn || shop.name_ar || 'Store'
    : isAr
      ? 'دار الورد للمناسبات'
      : 'Maison des Fleurs';
  const shopCity = shop?.city || '';
  const monogram = (shopName || 'F').trim().charAt(0).toUpperCase();

  // Normalize real order OR fallback demo order (only when order is not passed)
  const resolvedOrder = order || {
    orderId: 'FLW-8492',
    createdAtLabel: isAr ? 'اليوم، ٨:٢٠ مساءً' : 'Today, 8:20 PM',
    totalSar: 430,
    items: [
      {
        id: 'demo-1',
        titleAr: 'بوكيه الروز المخملي الملكي',
        titleEn: 'Royal Velvet Red Rose Bouquet',
        image:
          'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?auto=format&fit=crop&w=800&q=80',
        price_sar: 230,
        quantity: 1,
        prepMode: 'as_shown',
        addons: [
          { name_ar: 'بوكس شوكولاتة ميني', name_en: 'Mini Chocolate Box', price_sar: 45 },
          { name_ar: 'تغريسة أكريليك ذهبية', name_en: 'Gold Acrylic Topper', price_sar: 15 },
        ],
        giftNote: isAr
          ? 'ألف مبروك التخرج، فخورين فيك ومنها للأعلى يا رب 🤍'
          : 'Huge congratulations on your graduation! Wishing you endless success 🤍',
      },
    ],
    handover: {
      mode: 'gift',
      timing: 'today',
      recipientName: isAr ? 'د. ريم بنت عبدالعزيز' : 'Dr. Reem Al-Aziz',
      recipientPhone: '+966 55 123 4567',
      area: isAr ? 'حي الصحافة، الرياض' : 'Al-Sahafa Dist., Riyadh',
      requestPhoto: true,
    },
  };

  const items = resolvedOrder.items || [];
  const handover = resolvedOrder.handover || {};
  const giftNotes = items.map((i) => i.giftNote).filter((n) => n && n.trim());
  const primaryGiftNote = giftNotes[0] || '';

  const fulfillmentLabel = FULFILLMENT_LABELS[handover.mode]
    ? isAr
      ? FULFILLMENT_LABELS[handover.mode].ar
      : FULFILLMENT_LABELS[handover.mode].en
    : '';
  const timingLabel =
    handover.timing && TIMING_LABELS[handover.timing]
      ? isAr
        ? TIMING_LABELS[handover.timing].ar
        : TIMING_LABELS[handover.timing].en
      : '';

  const handlePrint = () => window.print();

  const handleCopyCard = () => {
    if (!primaryGiftNote) return;
    navigator.clipboard.writeText(primaryGiftNote);
    setCopiedCard(true);
    setTimeout(() => setCopiedCard(false), 2000);
  };

  const content = (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className="w-full max-w-[540px] bg-[#FAF9F6] text-stone-900 rounded-3xl overflow-hidden flex flex-col shadow-2xl border border-stone-200"
    >
      {/* 1. Ticket Top Ribbon */}
      <div className="bg-stone-900 text-white px-5 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-stone-800 border border-stone-700 flex items-center justify-center font-mono font-bold text-xs text-amber-400 shrink-0">
            #
          </div>
          <div className="min-w-0">
            <h2 className="font-mono font-bold text-sm tracking-wider text-white truncate">
              {resolvedOrder.orderId}
            </h2>
            <span className="text-[11px] text-stone-400 block truncate">
              {resolvedOrder.createdAtLabel || formattedDate}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-400 text-stone-950 font-bold text-xs hover:bg-amber-300 transition-all"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>{isAr ? 'طباعة (A6)' : 'Print A6'}</span>
          </button>

          {isModal && onClose && (
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-full text-stone-400 hover:text-white transition-colors"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="p-4 sm:p-5 space-y-4 overflow-y-auto max-h-[82dvh] overscroll-contain">
        {/* Status Selector */}
        <div className="p-1 bg-stone-100 rounded-2xl border border-stone-200/80 grid grid-cols-3 gap-1 text-xs font-semibold">
          {[
            { id: 'new', ar: 'طلب جديد', en: 'New Order' },
            { id: 'in_prep', ar: 'قيد التنسيق', en: 'In Prep' },
            { id: 'ready', ar: 'جاهز', en: 'Ready' },
          ].map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => setOrderStatus(st.id)}
              className={`py-2 px-2 rounded-xl transition-all flex items-center justify-center gap-1 ${
                orderStatus === st.id
                  ? st.id === 'in_prep'
                    ? 'bg-amber-500 text-stone-950 font-bold shadow-xs'
                    : st.id === 'ready'
                      ? 'bg-emerald-600 text-white font-bold shadow-xs'
                      : 'bg-white text-stone-900 shadow-xs'
                  : 'text-stone-500 hover:text-stone-900'
              }`}
            >
              {st.id === 'in_prep' && <Clock className="w-3.5 h-3.5" />}
              <span>{isAr ? st.ar : st.en}</span>
            </button>
          ))}
        </div>

        {/* 2. Items & Add-ons Card */}
        <div className="p-4 bg-white rounded-2xl border border-stone-200/80 shadow-xs space-y-3">
          <div className="flex items-center justify-between border-b border-stone-100 pb-2">
            <span className="text-xs font-bold text-stone-900">
              {isAr ? 'تفاصيل الباقات والتنسيق' : 'Arrangement Details'}
            </span>
            <span className="text-xs font-extrabold text-stone-900">
              {resolvedOrder.totalSar} {isAr ? 'ر.س' : 'SAR'}
            </span>
          </div>

          <div className="space-y-3">
            {items.map((item, idx) => (
              <div
                key={item.id || idx}
                className="flex items-start gap-3 pb-3 border-b border-stone-100 last:border-0 last:pb-0"
              >
                {item.image && (
                  <img
                    src={item.image}
                    alt=""
                    className="w-16 h-20 rounded-xl object-cover bg-stone-100 shrink-0 border border-stone-200/60"
                  />
                )}
                <div className="flex-1 min-w-0 space-y-1 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-bold text-stone-900 truncate">
                      {item.quantity || 1}x {isAr ? item.titleAr : item.titleEn}
                    </h3>
                    <span className="font-bold text-stone-800 shrink-0">
                      {Number(item.price_sar ?? item.price ?? 0)} {isAr ? 'ر.س' : 'SAR'}
                    </span>
                  </div>

                  {item.prepMode === 'tweak' && (
                    <span className="inline-block text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-900 border border-amber-200">
                      {isAr ? 'تعديل الألوان / التغليف' : 'Tweak Colors / Wrap'}
                    </span>
                  )}

                  {item.addons?.length > 0 && (
                    <div className="space-y-0.5 pt-1 text-[11px] text-stone-600">
                      {item.addons.map((addon, i) => (
                        <div key={i} className="flex items-center justify-between">
                          <span>+ {isAr ? addon.name_ar || addon.nameAr : addon.name_en || addon.nameEn}</span>
                          <span className="font-semibold">
                            {Number(addon.price_sar ?? addon.price ?? 0)} {isAr ? 'ر.س' : 'SAR'}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 3. Handover & Recipient Card */}
        {(fulfillmentLabel || handover.recipientName || handover.recipientPhone || handover.area) && (
          <div className="p-4 bg-white rounded-2xl border border-stone-200/80 shadow-xs space-y-2 text-xs">
            <div className="flex items-center justify-between border-b border-stone-100 pb-2">
              <span className="font-bold text-stone-900">
                {isAr ? 'الاستلام والتوصيل' : 'Handover & Dispatch'}
              </span>
              {fulfillmentLabel && (
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-[10px] font-bold border border-emerald-200">
                  {fulfillmentLabel}
                  {timingLabel ? ` • ${timingLabel}` : ''}
                </span>
              )}
            </div>

            {(handover.recipientName || handover.recipientPhone) && (
              <div className="flex items-center justify-between gap-2 pt-1">
                {handover.recipientName && (
                  <div>
                    <span className="text-[10px] text-stone-400 block">
                      {isAr ? 'المستلم' : 'Recipient'}
                    </span>
                    <span className="font-bold text-stone-900">{handover.recipientName}</span>
                  </div>
                )}
                {handover.recipientPhone && (
                  <a
                    href={`tel:${handover.recipientPhone}`}
                    dir="ltr"
                    className="font-mono text-xs text-stone-700 flex items-center gap-1"
                  >
                    <Phone className="w-3 h-3 text-emerald-600" />
                    <span>{handover.recipientPhone}</span>
                  </a>
                )}
              </div>
            )}

            {handover.area && (
              <div className="flex items-center gap-1.5 text-stone-600 pt-1">
                <MapPin className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                <span>{handover.area}</span>
              </div>
            )}

            {handover.requestPhoto && (
              <div className="text-[11px] font-semibold text-emerald-800 pt-1">
                ✓ {isAr ? 'مطلوب صورة للباقة قبل التوصيل' : 'Photo requested before dispatch'}
              </div>
            )}
          </div>
        )}

        {/* 4. Printable A6 Gift Card Preview */}
        {primaryGiftNote && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-stone-900 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>
                  {isAr ? 'بطاقة الإهداء للطباعة (A6)' : 'Printable A6 Gift Card'}
                </span>
              </label>
              <button
                type="button"
                onClick={handleCopyCard}
                className="text-[11px] text-stone-500 hover:text-stone-900 flex items-center gap-1"
              >
                {copiedCard ? (
                  <Check className="w-3 h-3 text-emerald-600" />
                ) : (
                  <Copy className="w-3 h-3" />
                )}
                <span>{copiedCard ? (isAr ? 'تم النسخ' : 'Copied') : isAr ? 'نسخ النص' : 'Copy Text'}</span>
              </button>
            </div>

            <div
              id="printable-a6-giftcard"
              className="p-6 bg-[#FCFAF5] rounded-3xl border-2 border-stone-200/90 shadow-md relative overflow-hidden flex flex-col justify-between min-h-[200px]"
            >
              <div className="absolute inset-2 border border-stone-300/70 rounded-2xl pointer-events-none" />

              <div className="flex items-center justify-between pb-3 relative z-10">
                <div className="flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-full bg-stone-900 text-white font-serif font-bold text-[10px] flex items-center justify-center">
                    {monogram}
                  </span>
                  <span className="font-serif font-bold text-xs tracking-wider text-stone-800">
                    {shopName}
                  </span>
                </div>
                <span className="text-[10px] font-mono text-stone-400">
                  #{resolvedOrder.orderId}
                </span>
              </div>

              <div className="py-5 text-center relative z-10 px-3">
                <p className="font-serif text-stone-900 text-sm sm:text-base leading-relaxed italic font-medium">
                  "{primaryGiftNote}"
                </p>
              </div>

              <div className="pt-3 border-t border-stone-200/80 flex items-center justify-between relative z-10 text-[10px] text-stone-500">
                <span className="font-mono">{formattedDate}</span>
                {shopCity && <span className="font-semibold text-stone-600">{shopCity}</span>}
              </div>
            </div>
          </div>
        )}

        {/* Print Footer */}
        <button
          type="button"
          onClick={handlePrint}
          className="w-full min-h-[46px] px-4 rounded-2xl bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm"
        >
          <Printer className="w-4 h-4" />
          <span>{isAr ? 'طباعة تذكرة التجهيز وبطاقة الإهداء (A6)' : 'Print Slip & A6 Gift Card'}</span>
        </button>
      </div>
    </div>
  );

  if (!isModal) {
    return <div className="p-4 flex justify-center">{content}</div>;
  }

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-3 sm:p-4 animate-fade-in"
      onClick={onClose}
    >
      <div className="fixed inset-0 bg-black/75 backdrop-blur-md" />
      <div onClick={(e) => e.stopPropagation()} className="relative z-10 w-full flex justify-center">
        {content}
      </div>
    </div>
  );
}
