import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  MessageCircle,
  Globe,
  Sliders,
  Shield,
  Send,
  CheckCircle2,
  Loader2,
  ArrowLeft,
  ArrowRight,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { loadThemeFonts } from '../lib/fonts';

export default function LandingPage() {
  const [lang, setLang] = useState('ar');
  const isAr = lang === 'ar';
  const ArrowIcon = isAr ? ArrowLeft : ArrowRight;

  const [form, setForm] = useState({
    shop_name: '',
    city: '',
    phone: '',
    email: '',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    document.documentElement.setAttribute('dir', isAr ? 'rtl' : 'ltr');
    document.documentElement.setAttribute('lang', lang);
    loadThemeFonts('botanical');
    document.title = isAr
      ? 'FlowerHub • متجر باقات جاهز للطلب عبر واتساب'
      : 'FlowerHub • WhatsApp-First Florist Storefronts';
  }, [lang, isAr]);

  const handleRequestSubmit = async (e) => {
    e.preventDefault();
    if (!form.shop_name.trim() || !form.phone.trim()) return;
    setSubmitting(true);
    setError('');
    try {
      const { error: err } = await supabase.from('lead_requests').insert({
        shop_name: form.shop_name.trim(),
        city: form.city.trim() || null,
        phone: form.phone.trim(),
        email: form.email.trim() || null,
        notes: form.notes.trim() || null,
        status: 'new',
      });
      if (err) throw err;
      setSubmitted(true);
      setForm({ shop_name: '', city: '', phone: '', email: '', notes: '' });
    } catch (err) {
      setError(
        err.message ||
          (isAr ? 'تعذر إرسال الطلب حالياً، حاول مرة أخرى.' : 'Could not send request right now.')
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-stone-900 flex flex-col">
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

      <main className="flex-1 w-full max-w-4xl mx-auto px-5 pt-6 pb-16 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Hero Value */}
        <section className="lg:col-span-7 rounded-3xl bg-white border border-stone-200/80 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold">
            <MessageCircle className="w-3.5 h-3.5" />
            <span>
              {isAr ? 'من المبرد إلى الواتساب في ضغطة واحدة' : 'From Cooler to WhatsApp in 1 Tap'}
            </span>
          </div>

          <div className="space-y-3">
            <h1 className="text-2xl sm:text-3xl font-bold leading-tight text-stone-900">
              {isAr
                ? 'متجر باقات أنيق لعملائك، وطلبات واتساب مكتملة بدون رسائل متكررة'
                : 'A luxury storefront for your blooms, delivering complete WhatsApp orders'}
            </h1>
            <p className="text-sm text-stone-600 leading-relaxed">
              {isAr
                ? 'يتصفح العميل الباقات المتاحة وباقات اليوم الجاهزة في المبرد، يختار المناسبة ورسالة الإهداء، ثم تصلك تفاصيل الطلب جاهزة ومرتبة على واتساب.'
                : 'Customers browse live bouquets and Ready-Today cooler items, customize their gift card, and send a structured order directly to your WhatsApp.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/demo"
              className="px-5 py-3 rounded-2xl bg-emerald-950 text-white text-sm font-bold flex items-center gap-2 hover:bg-emerald-900 shadow-xs"
            >
              <Sliders className="w-4 h-4" />
              <span>{isAr ? 'جرب الاستوديو التفاعلي' : 'Try Interactive Demo'}</span>
              <ArrowIcon className="w-4 h-4" />
            </Link>

            <Link
              to="/admin"
              className="px-4 py-3 rounded-2xl bg-stone-50 text-stone-700 border border-stone-200 text-xs font-bold flex items-center gap-1.5 hover:bg-stone-100"
            >
              <Shield className="w-3.5 h-3.5" />
              <span>{isAr ? 'إدارة المنصة' : 'Admin'}</span>
            </Link>
          </div>
        </section>

        {/* Request Form */}
        <section className="lg:col-span-5 rounded-3xl bg-white border border-stone-200/80 p-6 shadow-sm space-y-4">
          <div>
            <h2 className="font-bold text-base text-stone-900">
              {isAr ? 'اطلب تفعيل متجرك' : 'Request Your Store'}
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              {isAr
                ? 'أرسل بيانات متجرك وسنجهز لك رابطاً تجريبياً وحساب المالك'
                : 'Send your shop details and we will set up your demo and owner account'}
            </p>
          </div>

          {submitted ? (
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-5 text-center space-y-2">
              <CheckCircle2 className="w-8 h-8 text-emerald-700 mx-auto" />
              <div className="font-bold text-sm text-emerald-950">
                {isAr ? 'تم استلام طلبك بنجاح!' : 'Request received!'}
              </div>
              <p className="text-xs text-emerald-800">
                {isAr
                  ? 'سيتواصل معك فريق FlowerHub قريباً لتفعيل متجرك.'
                  : 'Our team will reach out shortly with your store link.'}
              </p>
              <button
                onClick={() => setSubmitted(false)}
                className="text-xs font-bold underline text-emerald-900 pt-1"
              >
                {isAr ? 'إرسال طلب آخر' : 'Send another request'}
              </button>
            </div>
          ) : (
            <form onSubmit={handleRequestSubmit} className="space-y-3">
              {error && (
                <div className="rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs p-2.5">
                  {error}
                </div>
              )}
              <input
                required
                value={form.shop_name}
                onChange={(e) => setForm({ ...form, shop_name: e.target.value })}
                placeholder={isAr ? 'اسم محل الورد *' : 'Flower Shop Name *'}
                className="w-full rounded-xl border border-stone-300 px-3 py-2.5 text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  placeholder={isAr ? 'المدينة' : 'City'}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2.5 text-sm"
                />
                <input
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder={isAr ? 'رقم الواتساب *' : 'WhatsApp *'}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2.5 text-sm"
                />
              </div>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder={isAr ? 'البريد الإلكتروني (اختياري)' : 'Email (optional)'}
                className="w-full rounded-xl border border-stone-300 px-3 py-2.5 text-sm"
              />
              <textarea
                rows={2}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder={isAr ? 'ملاحظات أو رابط انستغرام المتجر' : 'Notes or Instagram handle'}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm resize-none"
              />
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-2xl bg-emerald-950 text-white font-bold text-sm flex items-center justify-center gap-2 hover:bg-emerald-900 disabled:opacity-50"
              >
                {submitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                <span>{isAr ? 'إرسال الطلب' : 'Submit Request'}</span>
              </button>
            </form>
          )}
        </section>
      </main>
    </div>
  );
}
