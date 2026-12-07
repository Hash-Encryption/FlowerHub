import React, { useState } from 'react';
import {
  X,
  CheckCircle2,
  MessageCircle,
  Copy,
  Check,
  FileText,
  ExternalLink,
} from 'lucide-react';
import {
  buildWhatsAppOrderMessage,
  sanitizeWhatsAppNumber,
} from '../lib/storefrontConfig';

export default function PostOrderReceiptModal({
  isOpen,
  onClose,
  order,
  shop,
  onOpenSlip,
  lang = 'ar',
}) {
  const isAr = lang === 'ar';
  const [ticketFormat, setTicketFormat] = useState('bilingual'); // 'bilingual' | 'ar' | 'en'
  const [copied, setCopied] = useState(false);

  if (!isOpen || !order) return null;

  const messageText = buildWhatsAppOrderMessage(order, shop, ticketFormat);
  const cleanPhone = sanitizeWhatsAppNumber(
    shop?.whatsapp_number ?? shop?.whatsapp ?? shop?.phone ?? ''
  );
  const waUrl = cleanPhone
    ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(messageText)}`
    : `https://wa.me/?text=${encodeURIComponent(messageText)}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(messageText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-sm p-0 sm:p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
        className="w-full max-w-md max-h-[92dvh] rounded-t-3xl sm:rounded-3xl bg-white text-stone-900 shadow-2xl border border-stone-200 flex flex-col overflow-hidden animate-slide-up"
      >
        {/* Header */}
        <div className="px-5 py-4 bg-emerald-950 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" />
            <div className="min-w-0">
              <div className="font-bold text-sm truncate">
                {isAr
                  ? `طلبك جاهز • #${order.orderId}`
                  : `Order Ready • #${order.orderId}`}
              </div>
              <div className="text-[11px] text-emerald-200 truncate">
                {isAr ? shop?.name_ar : shop?.name_en || shop?.name_ar}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full hover:bg-white/15 flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Receipt Body */}
        <div className="flex-1 overflow-y-auto overscroll-contain p-4 space-y-3.5 bg-[#FAF8F5]">
          {/* Itemized Summary */}
          <div className="rounded-2xl bg-white border border-stone-200 p-3.5 space-y-2.5">
            {(order.items || []).map((item, idx) => {
              const unit = Number(item.price_sar ?? item.price ?? 0);
              const addons = item.addons || [];
              const addonsSum = addons.reduce((s, a) => s + Number(a.price_sar || 0), 0);
              const lineTotal = (unit + addonsSum) * Number(item.quantity || 1);
              return (
                <div
                  key={item.id || idx}
                  className="text-xs pb-2 border-b border-stone-100 last:border-0 last:pb-0 space-y-0.5"
                >
                  <div className="flex items-center justify-between gap-2 font-bold text-stone-900">
                    <span>
                      {item.quantity || 1}x {isAr ? item.titleAr : item.titleEn}
                    </span>
                    <span>
                      {lineTotal} {isAr ? 'ر.س' : 'SAR'}
                    </span>
                  </div>
                  {addons.length > 0 && (
                    <div className="text-[11px] text-stone-500">
                      {addons
                        .map((a) => `+ ${isAr ? a.name_ar : a.name_en} (${a.price_sar})`)
                        .join(' • ')}
                    </div>
                  )}
                  {item.giftNote && (
                    <div className="text-[11px] text-stone-500 italic">"{item.giftNote}"</div>
                  )}
                </div>
              );
            })}

            <div className="pt-2 border-t border-stone-200 flex items-center justify-between text-sm font-extrabold text-stone-900">
              <span>{isAr ? 'الإجمالي' : 'Total'}</span>
              <span>
                {order.totalSar} {isAr ? 'ر.س' : 'SAR'}
              </span>
            </div>
            {order.handover?.mode !== 'pickup' && (
              <div className="text-[11px] text-stone-500">
                {isAr
                  ? 'التوصيل: يُحدد عبر واتساب'
                  : 'Delivery: Confirmed in chat'}
              </div>
            )}
          </div>

          {/* Ticket Format Switcher */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-stone-600">
                {isAr ? 'لغة نص الطلب' : 'Order Message Language'}
              </span>
              <div className="flex bg-stone-200/70 p-0.5 rounded-lg text-[11px] font-bold">
                {[
                  { id: 'bilingual', label: 'Bilingual' },
                  { id: 'ar', label: 'عربي' },
                  { id: 'en', label: 'EN' },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setTicketFormat(f.id)}
                    className={`px-2 py-1 rounded-md transition-colors ${
                      ticketFormat === f.id ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
            <pre
              dir="auto"
              className="rounded-2xl bg-[#E7FFDB] border border-emerald-300/70 p-3 text-[11px] text-stone-900 whitespace-pre-wrap font-sans leading-relaxed max-h-40 overflow-y-auto"
            >
              {messageText}
            </pre>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-white border-t border-stone-200 space-y-2 shrink-0">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full min-h-[46px] px-4 rounded-xl bg-[#25D366] hover:bg-[#20BD5A] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-xs"
          >
            <MessageCircle className="w-4 h-4" />
            <span>{isAr ? 'إرسال مرة أخرى عبر واتساب' : 'Send Again on WhatsApp'}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="min-h-[42px] px-3 rounded-xl border border-stone-300 text-stone-800 text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-stone-50"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span className="text-emerald-700">{isAr ? 'تم النسخ' : 'Copied'}</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>{isAr ? 'نسخ نص الطلب' : 'Copy Order Text'}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenSlip}
              className="min-h-[42px] px-3 rounded-xl bg-stone-100 hover:bg-stone-200/80 text-stone-900 text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <FileText className="w-4 h-4" />
              <span className="truncate">
                {isAr ? 'بطاقة وتذكرة الطلب' : 'Florist Slip & Card'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
