import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Globe,
  ExternalLink,
  PauseCircle,
  PlayCircle,
  Palette,
  Package,
  Settings,
  KeyRound,
  Copy,
  Check,
  Download,
  MessageCircle,
  LogOut,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  QrCode,
  Wand2,
} from 'lucide-react';

export default function OwnerOverviewHub({
  shop,
  products = [],
  categories = [],
  monthStats = { count: 0, totalSar: 0 },
  isAdminImpersonating = false,
  justLaunched = false,
  onDismissLaunched,
  togglingPause = false,
  onTogglePause,
  onNavigateView,
  onLogout,
  lang = 'ar',
  onToggleLang,
}) {
  const isAr = lang === 'ar';
  const [copiedKey, setCopiedKey] = useState('');
  const [showQr, setShowQr] = useState(false);

  const liveUrl = `${window.location.origin}/${shop.slug}`;
  const cashierUrl = `${window.location.origin}/${shop.slug}/cashier`;
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(liveUrl)}`;
  const shopName = isAr ? shop.name_ar : shop.name_en || shop.name_ar;
  const monogram = (shopName || 'F').trim().charAt(0).toUpperCase();
  const activeBouquets = products.filter((p) => p.is_available !== false).length;
  const readyTodayCount = products.filter((p) => p.is_available !== false && p.is_ready_now).length;

  const greetingText = isAr
    ? `أهلاً بك في ${shop.name_ar} 🌸\nتصفح باقاتنا الجاهزة واطلب فوراً عبر الرابط:\n${liveUrl}`
    : `Welcome to ${shop.name_en || shop.name_ar} 🌸\nBrowse our ready bouquets and order instantly:\n${liveUrl}`;

  const copyText = (key, text) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(''), 1800);
  };

  const NavArrow = isAr ? ArrowLeft : ArrowRight;

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="min-h-[100dvh] bg-[#F8F7F4] text-stone-900">
      {isAdminImpersonating && (
        <div className="bg-amber-400 text-stone-950 px-4 py-2 text-xs font-bold flex items-center justify-between">
          <span>
            {isAr
              ? `Admin Mode • تتصفح متجر ${shop.name_ar} كمدير منصة`
              : `Admin Mode • Viewing ${shop.name_en || shop.name_ar} as Super Admin`}
          </span>
          <Link to="/admin" className="underline">
            {isAr ? 'العودة للإدارة' : 'Back to /admin'}
          </Link>
        </div>
      )}

      {/* Top Header Bar */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-stone-200/80">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl overflow-hidden border border-stone-200 bg-emerald-950 text-white flex items-center justify-center font-serif font-bold text-base shrink-0">
              {shop.logo_url ? (
                <img src={shop.logo_url} alt={shopName} className="w-full h-full object-cover" />
              ) : (
                monogram
              )}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="font-bold text-sm sm:text-base text-stone-900 truncate">
                  {shopName}
                </h1>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                    shop.is_paused
                      ? 'bg-amber-100 text-amber-900 border border-amber-200'
                      : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  }`}
                >
                  {shop.is_paused
                    ? isAr
                      ? 'متوقف مؤقتاً'
                      : 'Paused'
                    : isAr
                      ? 'مباشر'
                      : 'Live'}
                </span>
              </div>
              <p className="text-[11px] text-stone-500 truncate" dir="ltr">
                /{shop.slug}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onToggleLang}
              className="min-h-[40px] px-2.5 rounded-xl border border-stone-200 bg-white text-stone-800 text-xs font-bold flex items-center gap-1 hover:bg-stone-50"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{isAr ? 'EN' : 'عربي'}</span>
            </button>
            <Link
              to={`/${shop.slug}`}
              target="_blank"
              className="min-h-[40px] px-3 rounded-xl bg-stone-900 text-white text-xs font-bold flex items-center gap-1.5 hover:bg-stone-800"
            >
              <span>{isAr ? 'عرض المتجر' : 'View Store'}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              onClick={onLogout}
              title={isAr ? 'تسجيل الخروج' : 'Sign Out'}
              className="w-10 h-10 rounded-xl bg-stone-100 text-stone-600 hover:bg-rose-50 hover:text-rose-600 flex items-center justify-center"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-5 space-y-5 pb-16">
        {/* Celebratory Banner right after Step 3 Launch */}
        {justLaunched && (
          <div className="rounded-3xl bg-emerald-950 text-white p-5 shadow-md space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-300 shrink-0" />
                <h2 className="font-bold text-sm sm:text-base">
                  {isAr ? 'مبروك! متجرك الآن مباشر وجاهز للعملاء' : 'Your store is live!'}
                </h2>
              </div>
              <button
                type="button"
                onClick={onDismissLaunched}
                className="text-xs text-white/70 hover:text-white"
              >
                {isAr ? 'إخفاء' : 'Dismiss'}
              </button>
            </div>
            <p className="text-xs text-emerald-100/90">
              {isAr
                ? 'ابدأ بإضافة باقاتك الأولى في القائمة أو خصص تصميم متجرك في أي وقت.'
                : 'Add your first bouquets in Menu or fine-tune your storefront design anytime.'}
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onNavigateView('menu')}
                className="px-4 py-2 rounded-xl bg-white text-emerald-950 text-xs font-bold"
              >
                {isAr ? 'إضافة باقات في القائمة' : 'Add Bouquets in Menu'}
              </button>
              <button
                type="button"
                onClick={() => onNavigateView('editor')}
                className="px-4 py-2 rounded-xl bg-white/15 text-white border border-white/20 text-xs font-bold"
              >
                {isAr ? 'تخصيص المظهر' : 'Open Storefront Editor'}
              </button>
            </div>
          </div>
        )}

        {/* 1-Tap Store Live / Pause Status Banner */}
        <div
          className={`rounded-3xl p-4 border flex items-center justify-between gap-3 transition-colors ${
            shop.is_paused
              ? 'bg-amber-50 border-amber-200 text-amber-950'
              : 'bg-emerald-950 text-white border-emerald-900'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            {shop.is_paused ? (
              <PauseCircle className="w-6 h-6 text-amber-600 shrink-0" />
            ) : (
              <PlayCircle className="w-6 h-6 text-emerald-400 shrink-0" />
            )}
            <div className="min-w-0">
              <div className="text-sm font-bold truncate">
                {shop.is_paused
                  ? isAr
                    ? 'المتجر متوقف مؤقتاً / مشغول'
                    : 'Store Paused / Busy Mode'
                  : isAr
                    ? 'المتجر مباشر ويستقبل الطلبات'
                    : 'Store Live & Accepting Orders'}
              </div>
              <div className="text-xs opacity-80 truncate">
                {shop.is_paused
                  ? isAr
                    ? 'يظهر للعملاء تنبيه أن المتجر مشغول حالياً'
                    : 'Customers see a busy notice on your storefront'
                  : isAr
                    ? 'الباقات المتاحة جاهزة للطلب الفوري عبر واتساب'
                    : 'Available bouquets are live for WhatsApp ordering'}
              </div>
            </div>
          </div>

          <button
            type="button"
            disabled={togglingPause}
            onClick={onTogglePause}
            className={`min-h-[42px] px-4 rounded-xl text-xs font-bold shrink-0 transition-transform active:scale-95 ${
              shop.is_paused
                ? 'bg-amber-600 text-white hover:bg-amber-700'
                : 'bg-white text-emerald-950 hover:bg-stone-100'
            }`}
          >
            {togglingPause
              ? '...'
              : shop.is_paused
                ? isAr
                  ? 'استئناف'
                  : 'Resume'
                : isAr
                  ? 'إيقاف مؤقت'
                  : 'Pause'}
          </button>
        </div>

        {/* Overview Stat Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="rounded-2xl bg-white border border-stone-200/90 p-3.5">
            <div className="text-[11px] font-medium text-stone-500">
              {isAr ? 'الباقات المتاحة' : 'Active Bouquets'}
            </div>
            <div className="text-xl font-bold text-stone-900 mt-0.5">{activeBouquets}</div>
          </div>
          <div className="rounded-2xl bg-white border border-stone-200/90 p-3.5">
            <div className="text-[11px] font-medium text-stone-500">
              {isAr ? 'جاهز اليوم' : 'Ready Today'}
            </div>
            <div className="text-xl font-bold text-emerald-800 mt-0.5">{readyTodayCount}</div>
          </div>
          <div className="rounded-2xl bg-white border border-stone-200/90 p-3.5">
            <div className="text-[11px] font-medium text-stone-500">
              {isAr ? 'التصنيفات' : 'Categories'}
            </div>
            <div className="text-xl font-bold text-stone-900 mt-0.5">{categories.length}</div>
          </div>
          <div className="rounded-2xl bg-white border border-stone-200/90 p-3.5">
            <div className="text-[11px] font-medium text-stone-500">
              {isAr ? 'طلبات الشهر' : 'Monthly Orders'}
            </div>
            <div className="text-xl font-bold text-stone-900 mt-0.5">
              {monthStats.count}
              {monthStats.totalSar > 0 && (
                <span className="text-[11px] font-medium text-stone-400 ms-1">
                  ({monthStats.totalSar.toLocaleString()} {isAr ? 'ر.س' : 'SAR'})
                </span>
              )}
            </div>
          </div>
        </div>

        {/* 3 Primary Workspace Navigation Cards */}
        <section className="space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-stone-500 px-1">
            {isAr ? 'إدارة المتجر' : 'Workspaces'}
          </h2>

          {/* 1. Storefront Editor (Primary Visual Card) */}
          <div className="rounded-3xl bg-white border border-stone-200 shadow-xs overflow-hidden">
            <button
              type="button"
              onClick={() => onNavigateView('editor')}
              className="w-full p-5 text-start flex items-center justify-between gap-4 hover:bg-stone-50/70 transition-colors"
            >
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-12 h-12 rounded-2xl bg-stone-900 text-white flex items-center justify-center shrink-0">
                  <Palette className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="font-bold text-base text-stone-900">
                    {isAr ? 'محرر واجهة المتجر' : 'Storefront Editor'}
                  </div>
                  <p className="text-xs text-stone-500 mt-0.5">
                    {isAr
                      ? 'معاينة مباشرة، الألوان، تصميم الترويسة ونمط عرض "جاهز اليوم"'
                      : 'Live preview, colors, header layout & Ready Today style'}
                  </p>
                </div>
              </div>
              <NavArrow className="w-5 h-5 text-stone-400 shrink-0" />
            </button>
            <div className="px-5 py-2.5 bg-stone-50/80 border-t border-stone-100 flex items-center justify-between">
              <span className="text-[11px] text-stone-500">
                {isAr ? 'تريد إعادة ضبط المتجر خطوة بخطوة؟' : 'Want to walk through setup again?'}
              </span>
              <button
                type="button"
                onClick={() => onNavigateView('onboarding')}
                className="text-xs font-bold text-stone-800 hover:underline flex items-center gap-1"
              >
                <Wand2 className="w-3.5 h-3.5" />
                <span>{isAr ? 'تشغيل معالج الإعداد' : 'Run Setup Wizard'}</span>
              </button>
            </div>
          </div>

          {/* 2. Menu (Full Page) */}
          <button
            type="button"
            onClick={() => onNavigateView('menu')}
            className="w-full rounded-3xl bg-white border border-stone-200 p-5 text-start flex items-center justify-between gap-4 shadow-xs hover:bg-stone-50/70 transition-colors"
          >
            <div className="flex items-center gap-4 min-w-0">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-900 border border-emerald-200 flex items-center justify-center shrink-0">
                <Package className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="font-bold text-base text-stone-900">
                  {isAr ? 'القائمة والباقات' : 'Menu'}
                </div>
                <p className="text-xs text-stone-500 mt-0.5">
                  {isAr
                    ? 'إضافة الباقات والتصنيفات، تعديل الأسعار والتوفر وحالة "جاهز اليوم"'
                    : 'Add bouquets, categories, prices & availability'}
                </p>
              </div>
            </div>
            <NavArrow className="w-5 h-5 text-stone-400 shrink-0" />
          </button>

          {/* 3. Shop Settings & Cashiers (Full Page) */}
          <div className="rounded-3xl bg-white border border-stone-200 shadow-xs overflow-hidden">
            <button
              type="button"
              onClick={() => onNavigateView('settings')}
              className="w-full p-5 text-start flex items-center justify-between gap-4 hover:bg-stone-50/70 transition-colors"
            >
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-12 h-12 rounded-2xl bg-stone-100 text-stone-800 border border-stone-200 flex items-center justify-center shrink-0">
                  <Settings className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="font-bold text-base text-stone-900">
                    {isAr ? 'إعدادات المتجر والكاشير' : 'Shop Settings & Cashiers'}
                  </div>
                  <p className="text-xs text-stone-500 mt-0.5">
                    {isAr
                      ? 'بيانات المتجر، واتساب، ساعات العمل، رمز الكاشير والطابعة الحرارية'
                      : 'Store info, WhatsApp, hours, cashier PIN & printer'}
                  </p>
                </div>
              </div>
              <NavArrow className="w-5 h-5 text-stone-400 shrink-0" />
            </button>
            <div className="px-5 py-2.5 bg-stone-50/80 border-t border-stone-100 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-stone-600 min-w-0">
                <KeyRound className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">
                  {isAr ? 'رابط بوابة الكاشير السريع' : 'Quick Cashier Portal Link'}
                </span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => copyText('cashierQuick', cashierUrl)}
                  className="px-2.5 py-1 rounded-lg bg-white border border-stone-200 text-[11px] font-bold text-stone-800 flex items-center gap-1 hover:bg-stone-100"
                >
                  {copiedKey === 'cashierQuick' ? (
                    <Check className="w-3 h-3 text-emerald-600" />
                  ) : (
                    <Copy className="w-3 h-3" />
                  )}
                  <span>{isAr ? 'نسخ' : 'Copy'}</span>
                </button>
                <Link
                  to={`/${shop.slug}/cashier`}
                  target="_blank"
                  className="px-2.5 py-1 rounded-lg bg-stone-900 text-white text-[11px] font-bold flex items-center gap-1"
                >
                  <span>{isAr ? 'فتح' : 'Open'}</span>
                  <ExternalLink className="w-3 h-3" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Quick Store Link & Launch Kit / QR Card */}
        <section className="rounded-3xl bg-white border border-stone-200 p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="text-xs font-bold text-stone-900">
              {isAr ? 'مشاركة رابط المتجر ورمز QR' : 'Share Store Link & Launch Kit'}
            </div>
            <button
              type="button"
              onClick={() => setShowQr((v) => !v)}
              className="text-xs font-bold text-emerald-800 flex items-center gap-1 hover:underline"
            >
              <QrCode className="w-3.5 h-3.5" />
              <span>{showQr ? (isAr ? 'إخفاء QR' : 'Hide QR') : isAr ? 'عرض QR' : 'Show QR'}</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <input
              readOnly
              value={liveUrl}
              dir="ltr"
              className="flex-1 rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-xs font-mono"
            />
            <button
              type="button"
              onClick={() => copyText('hubLiveUrl', liveUrl)}
              className="min-h-[40px] px-3.5 rounded-xl bg-stone-900 text-white text-xs font-bold flex items-center gap-1.5"
            >
              {copiedKey === 'hubLiveUrl' ? (
                <Check className="w-3.5 h-3.5" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              <span>{isAr ? 'نسخ' : 'Copy'}</span>
            </button>
          </div>

          {showQr && (
            <div className="pt-2 flex flex-col sm:flex-row items-center gap-4 border-t border-stone-100">
              <img
                src={qrUrl}
                alt="Store QR Code"
                className="w-28 h-28 rounded-xl border border-stone-200 bg-white p-1.5"
              />
              <div className="flex flex-wrap gap-2 justify-center sm:justify-start">
                <a
                  href={qrUrl}
                  download={`${shop.slug}-qr.png`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3.5 py-2 rounded-xl border border-stone-300 bg-white text-xs font-bold flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{isAr ? 'تحميل QR' : 'Download QR'}</span>
                </a>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(greetingText)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3.5 py-2 rounded-xl bg-[#25D366] text-white text-xs font-bold flex items-center gap-1.5"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>{isAr ? 'مشاركة عبر واتساب' : 'Share on WhatsApp'}</span>
                </a>
              </div>
            </div>
          )}
        </section>

        {/* Support Footer */}
        <div className="text-center pt-1">
          <a
            href="https://wa.me/966565114955"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 hover:text-stone-900 transition-colors"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>
              {isAr
                ? 'تحتاج مساعدة؟ تواصل مع الدعم الفني (0565114955)'
                : 'Need help? Contact Support (0565114955)'}
            </span>
          </a>
        </div>
      </main>
    </div>
  );
}
