import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  MessageCircle,
  Store,
  Lock,
  Shield,
  ArrowLeft,
  ArrowRight,
  Globe,
  Clock,
  Sliders,
} from 'lucide-react';
import { loadThemeFonts } from '../lib/fonts';

export default function LandingPage() {
  const navigate = useNavigate();
  const [lang, setLang] = useState('ar');
  const [slugInput, setSlugInput] = useState('');
  const isAr = lang === 'ar';
  const ArrowIcon = isAr ? ArrowLeft : ArrowRight;

  useEffect(() => {
    document.documentElement.setAttribute('dir', isAr ? 'rtl' : 'ltr');
    document.documentElement.setAttribute('lang', lang);
    loadThemeFonts('botanical');
    document.title = isAr
      ? 'FlowerHub • متجر باقات جاهز للطلب عبر واتساب'
      : 'FlowerHub • WhatsApp-First Florist Storefronts';
  }, [lang, isAr]);

  const cleanSlug = slugInput.trim().toLowerCase().replace(/[^a-z0-9-]/g, '-');

  const jumpTo = (suffix = '') => {
    if (!cleanSlug) return;
    navigate(`/${cleanSlug}${suffix}`);
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-stone-900 flex flex-col">
      {/* Top Bar */}
      <header className="w-full max-w-4xl mx-auto px-5 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-emerald-950 text-white flex items-center justify-center shadow-xs">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <span className="font-bold text-base tracking-tight block leading-none">FlowerHub</span>
            <span className="text-[11px] text-stone-500">
              {isAr ? 'منصة متاجر الورد' : 'Florist SaaS'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setLang((l) => (l === 'ar' ? 'en' : 'ar'))}
            className="px-3 py-1.5 rounded-xl bg-white border border-stone-200 text-xs font-bold flex items-center gap-1.5 hover:bg-stone-50"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>{isAr ? 'EN' : 'عربي'}</span>
          </button>
          <Link
            to="/login"
            className="px-3.5 py-1.5 rounded-xl bg-emerald-950 text-white text-xs font-bold hover:bg-emerald-900"
          >
            {isAr ? 'دخول التجار' : 'Owner Login'}
          </Link>
        </div>
      </header>

      {/* Hero */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-5 pt-8 pb-16 space-y-8">
        <section className="rounded-3xl bg-white border border-stone-200/80 p-6 sm:p-10 shadow-sm space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold">
            <MessageCircle className="w-3.5 h-3.5" />
            <span>
              {isAr
                ? 'من المبرد إلى الواتساب في ضغطة واحدة'
                : 'From Cooler to WhatsApp in 1 Tap'}
            </span>
          </div>

          <div className="space-y-3 max-w-2xl">
            <h1 className="text-2xl sm:text-4xl font-bold leading-tight text-stone-900">
              {isAr
                ? 'متجر باقات أنيق لعملائك، وطلبات واتساب مكتملة بدون رسائل متكررة'
                : 'A luxury storefront for your blooms, delivering complete WhatsApp orders'}
            </h1>
            <p className="text-sm sm:text-base text-stone-600 leading-relaxed">
              {isAr
                ? 'يتصفح العميل الباقات المتاحة وباقات اليوم الجاهزة في المبرد، يختار المناسبة ورسالة الإهداء، ثم تصلك تفاصيل الطلب جاهزة ومرتبة على واتساب.'
                : 'Customers browse live bouquets and Ready-Today cooler items, customize their gift card, and send a structured order directly to your WhatsApp.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              to="/demo"
              className="px-5 py-3 rounded-2xl bg-emerald-950 text-white text-sm font-bold flex items-center gap-2 hover:bg-emerald-900 shadow-xs"
            >
              <Sliders className="w-4 h-4" />
              <span>{isAr ? 'جرب الاستوديو التفاعلي' : 'Try Interactive Demo'}</span>
              <ArrowIcon className="w-4 h-4" />
            </Link>

            <Link
              to="/login"
              className="px-5 py-3 rounded-2xl bg-stone-100 text-stone-900 border border-stone-200 text-sm font-bold hover:bg-stone-200/70"
            >
              {isAr ? 'لوحة المالك' : 'Owner Dashboard'}
            </Link>

            <Link
              to="/admin"
              className="px-4 py-3 rounded-2xl bg-white text-stone-600 border border-stone-200 text-xs font-bold flex items-center gap-1.5 hover:text-stone-900"
            >
              <Shield className="w-3.5 h-3.5" />
              <span>{isAr ? 'إدارة المنصة' : 'Super Admin'}</span>
            </Link>
          </div>
        </section>

        {/* Quick Shop Jump */}
        <section className="rounded-3xl bg-white border border-stone-200/80 p-6 shadow-sm space-y-4">
          <div>
            <h2 className="font-bold text-base text-stone-900">
              {isAr ? 'الانتقال السريع إلى متجر' : 'Quick Shop Jump'}
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              {isAr
                ? 'أدخل معرف المتجر (slug) لفتح واجهة العملاء أو بوابة الكاشير أو لوحة المالك'
                : 'Enter a shop slug to open its storefront, cashier PIN gate, or owner hub'}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              value={slugInput}
              onChange={(e) => setSlugInput(e.target.value)}
              placeholder={isAr ? 'مثال: ward-riyadh' : 'e.g. ward-riyadh'}
              className="flex-1 rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm font-mono bg-stone-50 focus:bg-white focus:outline-none focus:border-emerald-950"
            />
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={!cleanSlug}
                onClick={() => jumpTo('')}
                className="px-3.5 py-2.5 rounded-xl bg-emerald-950 text-white text-xs font-bold flex items-center gap-1.5 disabled:opacity-40"
              >
                <Store className="w-3.5 h-3.5" />
                <span>{isAr ? 'واجهة المتجر' : 'Storefront'}</span>
              </button>
              <button
                type="button"
                disabled={!cleanSlug}
                onClick={() => jumpTo('/cashier')}
                className="px-3.5 py-2.5 rounded-xl bg-stone-900 text-white text-xs font-bold flex items-center gap-1.5 disabled:opacity-40"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>{isAr ? 'الكاشير' : 'Cashier'}</span>
              </button>
              <button
                type="button"
                disabled={!cleanSlug}
                onClick={() => jumpTo('/owner')}
                className="px-3.5 py-2.5 rounded-xl border border-stone-300 text-stone-800 text-xs font-bold disabled:opacity-40"
              >
                {isAr ? 'المالك' : 'Owner'}
              </button>
            </div>
          </div>
        </section>

        {/* 3 Role Highlights */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-2xl bg-white border border-stone-200/80 p-4 space-y-1.5">
            <Store className="w-4 h-4 text-emerald-900" />
            <h3 className="font-bold text-sm">{isAr ? 'واجهة عملاء صافية' : 'Pure Storefront'}</h3>
            <p className="text-xs text-stone-500">
              {isAr
                ? 'تصميم فاخر بدون أي أزرار تجريبية، مع 4 ثيمات ومعاينة روابط واتساب.'
                : 'Zero demo controls, 4 curated themes, and dynamic WhatsApp link previews.'}
            </p>
          </div>
          <div className="rounded-2xl bg-white border border-stone-200/80 p-4 space-y-1.5">
            <Clock className="w-4 h-4 text-emerald-900" />
            <h3 className="font-bold text-sm">{isAr ? 'كاشير برمز سريع' : 'PIN Cashier Mode'}</h3>
            <p className="text-xs text-stone-500">
              {isAr
                ? 'إيقاف مؤقت، تبديل متاح/نفد بضغطة، ورفع صور WebP مضغوطة من الجوال.'
                : '1-tap Sold-Out toggle, Ready Today 24h switch, and mobile WebP uploads.'}
            </p>
          </div>
          <div className="rounded-2xl bg-white border border-stone-200/80 p-4 space-y-1.5">
            <Shield className="w-4 h-4 text-emerald-900" />
            <h3 className="font-bold text-sm">{isAr ? 'إدارة متعددة المتاجر' : 'Multi-Tenant Hub'}</h3>
            <p className="text-xs text-stone-500">
              {isAr
                ? 'تهيئة في 3 خطوات، إحصائيات طلبات الواتساب الشهرية، وصلاحيات محمية.'
                : '3-step onboarding, monthly WhatsApp intent stats, and RLS-enforced roles.'}
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
