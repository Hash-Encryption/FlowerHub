import React, { useState } from 'react';
import { X, Copy, Check, ExternalLink, MessageCircle, Phone } from 'lucide-react';
import { sanitizeWhatsAppNumber } from '../lib/storefrontConfig';

export default function WhatsAppOrderPreviewModal({
  isOpen,
  onClose,
  messageText,
  phoneNumber,
  shopName,
  onEditWhatsApp,
  lang = 'ar',
}) {
  const [copied, setCopied] = useState(false);
  const isAr = lang === 'ar';

  if (!isOpen) return null;

  const cleanPhone = sanitizeWhatsAppNumber(phoneNumber);
  const waUrl = cleanPhone
    ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(messageText || '')}`
    : `https://wa.me/?text=${encodeURIComponent(messageText || '')}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(messageText || '');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-3xl overflow-hidden bg-white shadow-2xl border border-stone-200 flex flex-col"
      >
        <div className="bg-[#075E54] text-white px-4 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center shrink-0">
              <MessageCircle className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="font-bold text-sm truncate">
                {isAr ? 'معاينة رسالة طلب واتساب' : 'WhatsApp Order Preview'}
              </div>
              <div className="text-[11px] text-emerald-100 truncate">
                {shopName || (isAr ? 'المتجر' : 'Store')}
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

        <div className="p-4 space-y-3 bg-[#EFEAE2]">
          <div className="flex items-center justify-between rounded-xl bg-white/90 px-3 py-2 text-xs border border-stone-200/80">
            <span className="text-stone-500 flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5" />
              {isAr ? 'رقم الواتساب المستلم:' : 'Recipient WhatsApp:'}
            </span>
            <span className="font-mono font-bold text-stone-900" dir="ltr">
              {cleanPhone ? `+${cleanPhone}` : isAr ? 'غير محدد' : 'Not set'}
            </span>
          </div>

          <div className="rounded-2xl rounded-tr-xs bg-[#E7FFDB] border border-emerald-300/70 p-3.5 text-xs sm:text-[13px] text-stone-900 leading-relaxed whitespace-pre-wrap shadow-xs">
            {messageText}
          </div>
        </div>

        <div className="p-4 bg-white border-t border-stone-200 space-y-2">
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
                  <span>{isAr ? 'نسخ الرسالة' : 'Copy Message'}</span>
                </>
              )}
            </button>

            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 min-h-[44px] px-3 rounded-xl bg-[#25D366] hover:bg-[#20BD5A] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors shadow-xs"
            >
              <span>{isAr ? 'تجربة في واتساب' : 'Open in WhatsApp'}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          {onEditWhatsApp && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onEditWhatsApp();
              }}
              className="w-full min-h-[40px] px-3 rounded-xl bg-stone-100 hover:bg-stone-200/80 text-stone-800 text-xs font-bold transition-colors"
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
