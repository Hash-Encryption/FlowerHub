import React, { useState } from 'react';
import {
  X,
  Copy,
  Check,
  ExternalLink,
  MessageCircle,
  Phone,
  FileText,
} from 'lucide-react';
import {
  buildWhatsAppOrderMessage,
  sanitizeWhatsAppNumber,
} from '../lib/storefrontConfig';

export default function WhatsAppOrderPreviewModal({
  isOpen,
  onClose,
  order,
  shop,
  messageText,
  phoneNumber,
  shopName,
  onEditWhatsApp,
  onOpenSlip,
  lang = 'ar',
}) {
  const [copied, setCopied] = useState(false);
  const [ticketFormat, setTicketFormat] = useState('bilingual'); // 'bilingual' | 'ar' | 'en'
  const isAr = lang === 'ar';

  if (!isOpen) return null;

  const resolvedMessage = order
    ? buildWhatsAppOrderMessage(order, shop || { name_ar: shopName, name_en: shopName }, ticketFormat)
    : messageText || '';

  const resolvedPhone =
    phoneNumber ?? shop?.whatsapp_number ?? shop?.whatsapp ?? shop?.phone ?? '';
  const cleanPhone = sanitizeWhatsAppNumber(resolvedPhone);
  const waUrl = cleanPhone
    ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(resolvedMessage)}`
    : `https://wa.me/?text=${encodeURIComponent(resolvedMessage)}`;

  const resolvedShopName =
    shopName || (isAr ? shop?.name_ar : shop?.name_en || shop?.name_ar) || (isAr ? 'المتجر' : 'Store');

  const handleCopy = () => {
    navigator.clipboard.writeText(resolvedMessage);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md max-h-[92dvh] rounded-3xl overflow-hidden bg-white shadow-2xl border border-stone-200 flex flex-col"
      >
        <div className="bg-[#075E54] text-white px-4 py-3.5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center shrink-0">
              <MessageCircle className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="font-bold text-sm truncate">
                {order
                  ? isAr
                    ? `معاينة تذكرة الطلب #${order.orderId}`
                    : `Order Ticket Preview #${order.orderId}`
                  : isAr
                    ? 'معاينة رسالة طلب واتساب'
                    : 'WhatsApp Order Preview'}
              </div>
              <div className="text-[11px] text-emerald-100 truncate">
                {resolvedShopName}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-white/15 transition-colors"
            aria-label={isAr ? 'إغلاق' : 'Close'}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#EFEAE2]">
          <div className="flex items-center justify-between rounded-xl bg-white/95 px-3 py-2 text-xs border border-stone-200/80">
            <span className="text-stone-500 flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5" />
              {isAr ? 'رقم الواتساب:' : 'WhatsApp:'}
            </span>
            <span className="font-mono font-bold text-stone-900" dir="ltr">
              {cleanPhone ? `+${cleanPhone}` : isAr ? 'غير محدد' : 'Not set'}
            </span>
          </div>

          {order && (
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-stone-700">
                {isAr ? 'لغة التذكرة' : 'Ticket Format'}
              </span>
              <div className="flex bg-white/90 p-0.5 rounded-lg border border-stone-200 text-[11px] font-bold">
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
                      ticketFormat === f.id
                        ? 'bg-stone-900 text-white'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <pre
            dir="auto"
            className="rounded-2xl rounded-tr-xs bg-[#E7FFDB] border border-emerald-300/70 p-3.5 text-xs text-stone-900 leading-relaxed whitespace-pre-wrap font-sans shadow-xs"
          >
            {resolvedMessage}
          </pre>
        </div>

        <div className="p-4 bg-white border-t border-stone-200 space-y-2 shrink-0">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="flex-1 min-h-[44px] px-3 rounded-xl border border-stone-300 text-stone-800 text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-stone-50 transition-colors"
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

            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 min-h-[44px] px-3 rounded-xl bg-[#25D366] hover:bg-[#20BD5A] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors shadow-xs"
            >
              <span>{isAr ? 'فتح في واتساب الآن' : 'Open Chat in WhatsApp'}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          {onOpenSlip && order && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenSlip();
              }}
              className="w-full min-h-[40px] px-3 rounded-xl bg-stone-100 hover:bg-stone-200/80 text-stone-900 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
            >
              <FileText className="w-4 h-4" />
              <span>
                {isAr ? 'عرض تذكرة التجهيز وبطاقة الإهداء' : 'View Florist Slip & Printable Card'}
              </span>
            </button>
          )}

          {onEditWhatsApp && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onEditWhatsApp();
              }}
              className="w-full min-h-[38px] px-3 rounded-xl border border-stone-200 hover:bg-stone-50 text-stone-700 text-xs font-bold transition-colors"
            >
              {isAr
                ? 'تعديل رقم الواتساب في إعدادات المتجر ←'
                : 'Edit WhatsApp Number in Shop Settings →'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
