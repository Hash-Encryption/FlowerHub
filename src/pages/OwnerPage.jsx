import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Loader2,
  Store,
  Palette,
  KeyRound,
  BarChart3,
  Package,
  Copy,
  Check,
  Upload,
  ShieldAlert,
  LogOut,
  MessageCircle,
  ArrowRight,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  X,
} from 'lucide-react';
import { supabase, getCurrentUserAndProfile, uploadShopAsset } from '../lib/supabase';
import { compressToWebP } from '../lib/compressImage';
import { useLang, LangToggle } from '../lib/i18n';
import { THEME_TOKENS, HERO_STYLES, SPECIALS_STYLES } from '../data/mockData';
import MenuManager from '../components/MenuManager';

const THEME_LIST = [
  THEME_TOKENS.botanical,
  THEME_TOKENS.noir,
  THEME_TOKENS.velvet,
  THEME_TOKENS.minimal,
];

export default function OwnerPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { lang, isAr } = useLang();

  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [shop, setShop] = useState(null);
  const [denied, setDenied] = useState(false);

  const [onboardStep, setOnboardStep] = useState(1);
  const [showOptionalStep1, setShowOptionalStep1] = useState(false);

  const [tab, setTab] = useState('menu');
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [toast, setToast] = useState('');
  const [saveError, setSaveError] = useState('');
  const [copiedKey, setCopiedKey] = useState('');

  const [storeForm, setStoreForm] = useState({
    name_ar: '',
    name_en: '',
    logo_url: '',
    whatsapp_number: '',
    tagline_ar: '',
    tagline_en: '',
    city: '',
    delivery_note: '',
    prep_time_text: '',
    working_hours: '',
    maps_url: '',
    instagram_url: '',
    theme: 'botanical',
    hero_style: 'qlub',
    motion_style: 'marquee',
  });

  const [newPin, setNewPin] = useState('');
  const [monthStats, setMonthStats] = useState({ count: 0, totalSar: 0 });

  const flashToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const copyText = (key, text) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(''), 1800);
  };

  const loadOwnerData = useCallback(async () => {
    setLoading(true);
    try {
      const { user: u, profile: p } = await getCurrentUserAndProfile();
      if (!u) {
        navigate(`/login?next=/${slug}/owner`, { replace: true });
        return;
      }
      setUser(u);
      setProfile(p);

      const { data: shopData, error } = await supabase
        .from('shops')
        .select('*')
        .eq('slug', slug)
        .maybeSingle();

      if (error || !shopData) {
        setDenied(true);
        return;
      }

      const isAdmin = p?.role === 'super_admin';
      if (!isAdmin && shopData.owner_id !== u.id) {
        setDenied(true);
        return;
      }

      setShop(shopData);
      setStoreForm({
        name_ar: shopData.name_ar || '',
        name_en: shopData.name_en || '',
        logo_url: shopData.logo_url || '',
        whatsapp_number: shopData.whatsapp_number ?? shopData.whatsapp ?? shopData.phone ?? '',
        tagline_ar: shopData.tagline_ar || '',
        tagline_en: shopData.tagline_en || '',
        city: shopData.city || '',
        delivery_note: shopData.delivery_note || '',
        prep_time_text: shopData.prep_time_text || '',
        working_hours: shopData.working_hours || '',
        maps_url: shopData.maps_url || '',
        instagram_url: shopData.instagram_url || '',
        theme: shopData.theme || 'botanical',
        hero_style: shopData.hero_style || 'qlub',
        motion_style: shopData.motion_style || shopData.specials_style || 'marquee',
      });

      const startOfMonth = new Date();
      startOfMonth.setDate(1);
      startOfMonth.setHours(0, 0, 0, 0);

      const { data: intents } = await supabase
        .from('order_intents')
        .select('estimated_total')
        .eq('shop_id', shopData.id)
        .gte('created_at', startOfMonth.toISOString());

      if (intents) {
        setMonthStats({
          count: intents.length,
          totalSar: intents.reduce((s, r) => s + Number(r.estimated_total || 0), 0),
        });
      }
    } finally {
      setLoading(false);
    }
  }, [slug, navigate]);

  useEffect(() => {
    loadOwnerData();
  }, [loadOwnerData]);

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !shop) return;
    setUploadingLogo(true);
    setSaveError('');
    try {
      const webp = await compressToWebP(file);
      const url = await uploadShopAsset(shop.id, 'logos', webp);
      setStoreForm((prev) => ({ ...prev, logo_url: url }));
    } catch (err) {
      setSaveError(err.message || (isAr ? 'فشل رفع الشعار' : 'Logo upload failed'));
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleSaveStore = async (extraFields = {}, { targetTab } = {}) => {
    if (!shop) return false;
    setSaving(true);
    setSaveError('');
    try {
      const { whatsapp_number: waVal, ...restForm } = storeForm;
      const phoneCol =
        'whatsapp_number' in shop
          ? 'whatsapp_number'
          : 'whatsapp' in shop
            ? 'whatsapp'
            : 'phone' in shop
              ? 'phone'
              : 'whatsapp_number';

      const updates = {
        ...restForm,
        [phoneCol]: waVal.trim() || null,
        tagline_ar: restForm.tagline_ar.trim() || null,
        tagline_en: restForm.tagline_en.trim() || null,
        city: restForm.city.trim() || null,
        delivery_note: restForm.delivery_note.trim() || null,
        prep_time_text: restForm.prep_time_text.trim() || null,
        working_hours: restForm.working_hours.trim() || null,
        maps_url: restForm.maps_url.trim() || null,
        instagram_url: restForm.instagram_url.trim() || null,
        name_en: restForm.name_en.trim() || null,
        ...extraFields,
      };

      const { data, error } = await supabase
        .from('shops')
        .update(updates)
        .eq('id', shop.id)
        .select()
        .single();

      if (error) throw error;
      setShop(data);
      if (targetTab) setTab(targetTab);
      flashToast(isAr ? 'تم حفظ إعدادات المتجر' : 'Store settings saved');
      return true;
    } catch (err) {
      setSaveError(err.message || (isAr ? 'تعذر حفظ التغييرات، حاول مرة أخرى.' : 'Failed to save changes.'));
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleSetPin = async (e) => {
    e.preventDefault();
    if (!newPin.trim() || !shop) return;
    setSaving(true);
    setSaveError('');
    try {
      const { error } = await supabase.rpc('set_cashier_pin', {
        p_shop_id: shop.id,
        p_pin: newPin.trim(),
      });
      if (error) throw error;
      setNewPin('');
      flashToast(isAr ? 'تم تحديث رمز الكاشير' : 'Cashier PIN updated');
    } catch (err) {
      setSaveError(err.message || (isAr ? 'تعذر تحديث الرمز' : 'Failed to update PIN'));
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center">
        <Loader2 className="w-7 h-7 animate-spin text-emerald-950" />
      </div>
    );
  }

  if (denied || !shop) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center p-6 text-center">
        <div className="max-w-sm bg-white rounded-3xl border border-stone-200 p-6 space-y-3">
          <ShieldAlert className="w-8 h-8 text-rose-600 mx-auto" />
          <h1 className="font-bold text-base text-stone-900">
            {isAr ? 'غير مصرح بالوصول' : 'Access Denied'}
          </h1>
          <p className="text-xs text-stone-500">
            {isAr ? 'هذا المتجر غير مرتبط بحسابك الحالي.' : 'This store is not linked to your account.'}
          </p>
          <Link to="/login" className="inline-block px-4 py-2 rounded-xl bg-emerald-950 text-white text-xs font-bold">
            {isAr ? 'تسجيل الدخول بحساب آخر' : 'Sign in with another account'}
          </Link>
        </div>
      </div>
    );
  }

  const isAdminImpersonating = profile?.role === 'super_admin' && shop.owner_id !== user?.id;
  const liveUrl = `${window.location.origin}/${shop.slug}`;
  const cashierUrl = `${window.location.origin}/${shop.slug}/cashier`;
  const greetingText = isAr
    ? `أهلاً بك في ${storeForm.name_ar || shop.name_ar} 🌸\nتصفح باقاتنا الجاهزة واطلب فوراً عبر الرابط:\n${liveUrl}`
    : `Welcome to ${storeForm.name_en || storeForm.name_ar || shop.name_ar} 🌸\nBrowse our ready bouquets and order instantly:\n${liveUrl}`;

  const BackArrow = isAr ? ArrowRight : ArrowLeft;

  // 3-Step Onboarding Flow
  if (!shop.onboarding_completed) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] p-4 flex flex-col items-center justify-center relative">
        <div className="absolute top-4 end-4">
          <LangToggle />
        </div>

        {isAdminImpersonating && (
          <div className="w-full max-w-md mb-3 rounded-2xl bg-amber-400 text-stone-950 px-4 py-2 text-xs font-bold flex items-center justify-between">
            <span>{isAr ? 'Admin Mode • معاينة كمدير منصة' : 'Admin Mode • Super Admin Preview'}</span>
            <Link to="/admin" className="underline">
              {isAr ? 'العودة للإدارة' : 'Back to Admin'}
            </Link>
          </div>
        )}

        <div className="w-full max-w-md bg-white rounded-3xl border border-stone-200 p-6 shadow-xl space-y-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full">
              {isAr ? `خطوة ${onboardStep} من 3` : `Step ${onboardStep} of 3`}
            </span>
            <h1 className="font-bold text-sm text-stone-900">
              {isAr ? 'تجهيز متجرك' : 'Store Setup'}
            </h1>
          </div>

          {saveError && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 text-rose-800 px-3.5 py-2.5 text-xs flex items-center justify-between gap-2">
              <span>{saveError}</span>
              <button onClick={() => setSaveError('')} className="p-0.5">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {onboardStep === 1 && (
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-16 h-16 rounded-2xl bg-stone-100 border border-stone-200 overflow-hidden flex items-center justify-center shrink-0">
                  {storeForm.logo_url ? (
                    <img src={storeForm.logo_url} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-xl">🌸</span>
                  )}
                </div>
                <label className="flex-1 cursor-pointer rounded-2xl border border-dashed border-stone-300 p-3 text-center text-xs font-bold text-stone-700 hover:bg-stone-50">
                  <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                  {uploadingLogo
                    ? isAr ? 'جاري الرفع...' : 'Uploading...'
                    : isAr ? 'رفع شعار المتجر (اختياري)' : 'Upload Store Logo (optional)'}
                </label>
              </div>

              <input
                value={storeForm.name_ar}
                onChange={(e) => setStoreForm({ ...storeForm, name_ar: e.target.value })}
                placeholder={isAr ? 'اسم المتجر بالعربي *' : 'Arabic Shop Name *'}
                className="w-full rounded-xl border border-stone-300 px-3 py-2.5 text-sm"
              />
              <input
                value={storeForm.name_en}
                onChange={(e) => setStoreForm({ ...storeForm, name_en: e.target.value })}
                placeholder={isAr ? 'الاسم بالإنجليزي (اختياري)' : 'English Shop Name (optional)'}
                className="w-full rounded-xl border border-stone-300 px-3 py-2.5 text-sm"
              />
              <input
                value={storeForm.whatsapp_number}
                onChange={(e) => setStoreForm({ ...storeForm, whatsapp_number: e.target.value })}
                placeholder={isAr ? 'رقم الواتساب (مثال: 966500000000)' : 'WhatsApp Number (e.g. 966500000000)'}
                className="w-full rounded-xl border border-stone-300 px-3 py-2.5 text-sm"
              />

              <button
                type="button"
                onClick={() => setShowOptionalStep1((v) => !v)}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-xs font-bold text-stone-700"
              >
                <span>{isAr ? 'تفاصيل المتجر والروابط (اختياري)' : 'Store Details & Links (optional)'}</span>
                {showOptionalStep1 ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              {showOptionalStep1 && (
                <div className="space-y-2.5 pt-1">
                  <input
                    value={storeForm.tagline_ar}
                    onChange={(e) => setStoreForm({ ...storeForm, tagline_ar: e.target.value })}
                    placeholder={isAr ? 'نبذة قصيرة بالعربي' : 'Arabic Tagline'}
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                  <input
                    value={storeForm.tagline_en}
                    onChange={(e) => setStoreForm({ ...storeForm, tagline_en: e.target.value })}
                    placeholder={isAr ? 'نبذة قصيرة بالإنجليزي' : 'English Tagline'}
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      value={storeForm.city}
                      onChange={(e) => setStoreForm({ ...storeForm, city: e.target.value })}
                      placeholder={isAr ? 'المدينة (مثال: الرياض)' : 'City (e.g. Riyadh)'}
                      className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                    />
                    <input
                      value={storeForm.prep_time_text}
                      onChange={(e) => setStoreForm({ ...storeForm, prep_time_text: e.target.value })}
                      placeholder={isAr ? 'وقت التجهيز (30 دقيقة)' : 'Prep Time (30 mins)'}
                      className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                    />
                  </div>
                  <input
                    value={storeForm.delivery_note}
                    onChange={(e) => setStoreForm({ ...storeForm, delivery_note: e.target.value })}
                    placeholder={isAr ? 'ملاحظة التوصيل (توصيل خلال ساعتين)' : 'Delivery Note (e.g. Same-day delivery)'}
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                  <input
                    value={storeForm.maps_url}
                    onChange={(e) => setStoreForm({ ...storeForm, maps_url: e.target.value })}
                    placeholder={isAr ? 'رابط خرائط قوقل' : 'Google Maps URL'}
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                  <input
                    value={storeForm.instagram_url}
                    onChange={(e) => setStoreForm({ ...storeForm, instagram_url: e.target.value })}
                    placeholder={isAr ? 'رابط انستغرام' : 'Instagram URL'}
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                </div>
              )}

              <button
                onClick={async () => {
                  const ok = await handleSaveStore();
                  if (ok) setOnboardStep(2);
                }}
                disabled={saving || !storeForm.name_ar.trim()}
                className="w-full py-3 rounded-2xl bg-emerald-950 text-white font-bold text-sm disabled:opacity-50"
              >
                {saving
                  ? isAr ? 'جاري الحفظ...' : 'Saving...'
                  : isAr ? 'التالي: تصميم المتجر' : 'Next: Storefront Design'}
              </button>
            </div>
          )}

          {onboardStep === 2 && (
            <div className="space-y-4">
              <div>
                <p className="text-xs font-bold text-stone-700 mb-2">
                  {isAr ? '1. الثيم اللوني' : '1. Color Theme'}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {THEME_LIST.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setStoreForm({ ...storeForm, theme: t.id })}
                      className={`p-2.5 rounded-2xl border text-start space-y-1.5 transition-all ${
                        storeForm.theme === t.id
                          ? 'border-emerald-950 ring-2 ring-emerald-950/20'
                          : 'border-stone-200'
                      }`}
                    >
                      <div
                        className="w-full h-7 rounded-xl border border-stone-200"
                        style={{ backgroundColor: t.pageBgHex }}
                      />
                      <div className="font-bold text-xs text-stone-900">
                        {isAr ? t.nameAr : t.name}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-bold text-stone-700 mb-1.5">
                  {isAr ? '2. نمط الغلاف (Hero)' : '2. Hero Style'}
                </p>
                <div className="grid grid-cols-3 gap-1.5">
                  {HERO_STYLES.map((h) => (
                    <button
                      key={h.id}
                      type="button"
                      onClick={() => setStoreForm({ ...storeForm, hero_style: h.id })}
                      className={`py-2 px-2 rounded-xl text-[11px] font-bold border transition-all ${
                        storeForm.hero_style === h.id
                          ? 'bg-emerald-950 text-white border-emerald-950'
                          : 'bg-stone-50 text-stone-700 border-stone-200'
                      }`}
                    >
                      {isAr ? h.nameAr : h.name}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-bold text-stone-700 mb-1.5">
                  {isAr ? '3. حركة عروض "جاهز اليوم"' : '3. "Ready Today" Motion Style'}
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {SPECIALS_STYLES.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setStoreForm({ ...storeForm, motion_style: s.id })}
                      className={`py-2 px-2.5 rounded-xl text-[11px] font-bold border transition-all ${
                        storeForm.motion_style === s.id
                          ? 'bg-emerald-950 text-white border-emerald-950'
                          : 'bg-stone-50 text-stone-700 border-stone-200'
                      }`}
                    >
                      {isAr ? s.nameAr : s.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  onClick={() => setOnboardStep(1)}
                  className="px-4 py-3 rounded-2xl bg-stone-100 text-stone-700 font-bold text-xs"
                >
                  {isAr ? 'السابق' : 'Back'}
                </button>
                <button
                  onClick={async () => {
                    const ok = await handleSaveStore();
                    if (ok) setOnboardStep(3);
                  }}
                  disabled={saving}
                  className="flex-1 py-3 rounded-2xl bg-emerald-950 text-white font-bold text-sm disabled:opacity-50"
                >
                  {saving
                    ? isAr ? 'جاري الحفظ...' : 'Saving...'
                    : isAr ? 'التالي: رابط الإطلاق' : 'Next: Launch Kit'}
                </button>
              </div>
            </div>
          )}

          {onboardStep === 3 && (
            <div className="space-y-4 text-center">
              <div className="p-3 rounded-2xl bg-stone-50 border border-stone-200 space-y-2">
                <div className="text-xs font-bold text-stone-700">
                  {isAr ? 'رابط متجرك المباشر' : 'Your Live Store URL'}
                </div>
                <div className="text-xs text-emerald-800 font-mono break-all">{liveUrl}</div>
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(liveUrl)}`}
                  alt="QR"
                  className="w-32 h-32 mx-auto rounded-xl border border-stone-200 bg-white p-1"
                />
              </div>

              <button
                type="button"
                onClick={() => copyText('greeting', greetingText)}
                className="w-full py-2.5 rounded-xl border border-stone-300 text-xs font-bold flex items-center justify-center gap-1.5"
              >
                {copiedKey === 'greeting' ? (
                  <Check className="w-4 h-4 text-emerald-700" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
                <span>
                  {isAr ? 'نسخ رسالة الترحيب التلقائية للواتساب' : 'Copy WhatsApp Auto-Greeting'}
                </span>
              </button>

              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  onClick={() =>
                    handleSaveStore({ onboarding_completed: true }, { targetTab: 'menu' })
                  }
                  disabled={saving}
                  className="w-full py-3 rounded-2xl bg-emerald-950 text-white font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>
                    {isAr ? 'إطلاق المتجر وتعديل القائمة الآن' : 'Launch & Edit Menu Now'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    handleSaveStore({ onboarding_completed: true }, { targetTab: 'staff' })
                  }
                  disabled={saving}
                  className="w-full py-2.5 rounded-2xl bg-stone-100 text-stone-800 font-bold text-xs border border-stone-200 hover:bg-stone-200/70 disabled:opacity-50"
                >
                  {isAr ? 'تخطي القائمة وتجهيز حساب الكاشير' : 'Skip Menu & Set Up Cashier'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      {isAdminImpersonating && (
        <div className="bg-amber-400 text-stone-950 px-4 py-2 text-xs font-bold flex items-center justify-between">
          <span>
            {isAr
              ? `Admin Mode • تتصفح متجر ${shop.name_ar} كمدير منصة`
              : `Admin Mode • Viewing ${shop.name_en || shop.name_ar} as Super Admin`}
          </span>
          <Link to="/admin" className="flex items-center gap-1 underline">
            <BackArrow className="w-3.5 h-3.5" />
            <span>{isAr ? 'العودة لـ /admin' : 'Back to /admin'}</span>
          </Link>
        </div>
      )}

      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-stone-200 px-4 py-3">
        <div className="max-w-2xl mx-auto flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h1 className="font-bold text-sm text-stone-900 truncate">
              {isAr ? shop.name_ar : shop.name_en || shop.name_ar}
            </h1>
            <span className="text-[11px] text-stone-500">
              {isAr ? 'لوحة المالك' : 'Owner Dashboard'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <LangToggle />
            <Link
              to={`/${shop.slug}`}
              target="_blank"
              className="px-3 py-1.5 rounded-xl bg-emerald-950 text-white text-xs font-bold flex items-center gap-1"
            >
              <Store className="w-3.5 h-3.5" />
              <span>{isAr ? 'معاينة المتجر' : 'View Store'}</span>
            </Link>
            <button
              onClick={handleLogout}
              className="p-2 rounded-xl bg-stone-100 text-stone-600 hover:bg-rose-50 hover:text-rose-600"
              title={isAr ? 'تسجيل الخروج' : 'Sign Out'}
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 4 Dashboard Tabs */}
        <div className="max-w-2xl mx-auto mt-3 flex gap-1.5 overflow-x-auto no-scrollbar">
          {[
            { id: 'menu', label: isAr ? 'المنيو والتصنيفات' : 'Menu & Categories', icon: Package },
            { id: 'store', label: isAr ? 'المتجر والثيم' : 'Store & Theme', icon: Palette },
            { id: 'staff', label: isAr ? 'رمز الكاشير' : 'Staff PIN & Link', icon: KeyRound },
            { id: 'overview', label: isAr ? 'الإحصائيات والباقة' : 'Overview & Plan', icon: BarChart3 },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 shrink-0 border transition-all ${
                  tab === item.id
                    ? 'bg-emerald-950 text-white border-emerald-950'
                    : 'bg-stone-50 text-stone-600 border-stone-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      <main className="max-w-2xl mx-auto p-4 pb-20">
        {toast && (
          <div className="mb-3 rounded-xl bg-emerald-950 text-white px-4 py-2.5 text-xs font-bold">
            {toast}
          </div>
        )}
        {saveError && (
          <div className="mb-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 px-4 py-2.5 text-xs font-bold flex items-center justify-between">
            <span>{saveError}</span>
            <button onClick={() => setSaveError('')}>
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {tab === 'menu' && (
          <MenuManager
            mode="owner"
            shopId={shop.id}
            slug={shop.slug}
            isPaused={shop.is_paused}
            onPauseChange={(val) => setShop((prev) => ({ ...prev, is_paused: val }))}
            lang={lang}
          />
        )}

        {tab === 'store' && (
          <div className="bg-white rounded-3xl border border-stone-200 p-5 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-16 h-16 rounded-2xl bg-stone-100 border border-stone-200 overflow-hidden flex items-center justify-center shrink-0">
                {storeForm.logo_url ? (
                  <img src={storeForm.logo_url} alt="" className="w-full h-full object-cover" />
                ) : (
                  <span>🌸</span>
                )}
              </div>
              <label className="cursor-pointer px-3.5 py-2 rounded-xl border border-stone-300 text-xs font-bold flex items-center gap-1.5 hover:bg-stone-50">
                <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                <Upload className="w-3.5 h-3.5" />
                <span>
                  {uploadingLogo
                    ? isAr ? 'جاري الرفع...' : 'Uploading...'
                    : isAr ? 'تغيير الشعار' : 'Change Logo'}
                </span>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-stone-600 block mb-1">
                  {isAr ? 'اسم المتجر بالعربي *' : 'Arabic Name *'}
                </label>
                <input
                  value={storeForm.name_ar}
                  onChange={(e) => setStoreForm({ ...storeForm, name_ar: e.target.value })}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-stone-600 block mb-1">
                  {isAr ? 'الاسم بالإنجليزي' : 'English Name'}
                </label>
                <input
                  value={storeForm.name_en}
                  onChange={(e) => setStoreForm({ ...storeForm, name_en: e.target.value })}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-stone-600 block mb-1">
                  {isAr ? 'نبذة قصيرة (عربي)' : 'Tagline (Arabic)'}
                </label>
                <input
                  value={storeForm.tagline_ar}
                  onChange={(e) => setStoreForm({ ...storeForm, tagline_ar: e.target.value })}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-stone-600 block mb-1">
                  {isAr ? 'نبذة قصيرة (إنجليزي)' : 'Tagline (English)'}
                </label>
                <input
                  value={storeForm.tagline_en}
                  onChange={(e) => setStoreForm({ ...storeForm, tagline_en: e.target.value })}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-stone-600 block mb-1">
                  {isAr ? 'رقم الواتساب' : 'WhatsApp Number'}
                </label>
                <input
                  value={storeForm.whatsapp_number}
                  onChange={(e) => setStoreForm({ ...storeForm, whatsapp_number: e.target.value })}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-stone-600 block mb-1">
                  {isAr ? 'المدينة' : 'City'}
                </label>
                <input
                  value={storeForm.city}
                  onChange={(e) => setStoreForm({ ...storeForm, city: e.target.value })}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-stone-600 block mb-1">
                  {isAr ? 'وقت التجهيز' : 'Prep Time'}
                </label>
                <input
                  value={storeForm.prep_time_text}
                  onChange={(e) => setStoreForm({ ...storeForm, prep_time_text: e.target.value })}
                  placeholder={isAr ? 'مثال: 30 دقيقة' : 'e.g. 30 mins'}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-stone-600 block mb-1">
                  {isAr ? 'ملاحظة التوصيل' : 'Delivery Note'}
                </label>
                <input
                  value={storeForm.delivery_note}
                  onChange={(e) => setStoreForm({ ...storeForm, delivery_note: e.target.value })}
                  placeholder={isAr ? 'مثال: توصيل لجميع الأحياء' : 'e.g. Same-day delivery'}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-stone-600 block mb-1">
                  {isAr ? 'ساعات العمل' : 'Working Hours'}
                </label>
                <input
                  value={storeForm.working_hours}
                  onChange={(e) => setStoreForm({ ...storeForm, working_hours: e.target.value })}
                  placeholder={isAr ? 'مثال: 9 ص - 11 م' : 'e.g. 9 AM - 11 PM'}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-stone-600 block mb-1">
                  {isAr ? 'رابط خرائط قوقل' : 'Google Maps URL'}
                </label>
                <input
                  value={storeForm.maps_url}
                  onChange={(e) => setStoreForm({ ...storeForm, maps_url: e.target.value })}
                  placeholder="https://maps.app.goo.gl/..."
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-bold text-stone-600 block mb-1">
                  {isAr ? 'رابط انستغرام' : 'Instagram URL'}
                </label>
                <input
                  value={storeForm.instagram_url}
                  onChange={(e) => setStoreForm({ ...storeForm, instagram_url: e.target.value })}
                  placeholder="https://instagram.com/yourshop"
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-stone-600 block mb-2">
                {isAr ? 'الثيم اللوني' : 'Color Theme'}
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {THEME_LIST.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setStoreForm({ ...storeForm, theme: t.id })}
                    className={`p-2.5 rounded-2xl border text-start space-y-1.5 ${
                      storeForm.theme === t.id ? 'border-emerald-950 ring-2 ring-emerald-950/20' : 'border-stone-200'
                    }`}
                  >
                    <div className="h-6 rounded-lg border border-stone-200" style={{ backgroundColor: t.pageBgHex }} />
                    <div className="text-[11px] font-bold">{isAr ? t.nameAr : t.name}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-stone-600 block mb-1">
                  {isAr ? 'نمط الغلاف (Hero)' : 'Hero Style'}
                </label>
                <select
                  value={storeForm.hero_style}
                  onChange={(e) => setStoreForm({ ...storeForm, hero_style: e.target.value })}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm bg-white"
                >
                  {HERO_STYLES.map((h) => (
                    <option key={h.id} value={h.id}>{isAr ? h.nameAr : h.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-stone-600 block mb-1">
                  {isAr ? 'نمط عروض المبرد' : '"Ready Today" Motion Style'}
                </label>
                <select
                  value={storeForm.motion_style}
                  onChange={(e) => setStoreForm({ ...storeForm, motion_style: e.target.value })}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm bg-white"
                >
                  {SPECIALS_STYLES.map((s) => (
                    <option key={s.id} value={s.id}>{isAr ? s.nameAr : s.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <button
              onClick={() => handleSaveStore()}
              disabled={saving}
              className="w-full py-3 rounded-2xl bg-emerald-950 text-white font-bold text-sm disabled:opacity-50"
            >
              {saving
                ? isAr ? 'جاري الحفظ...' : 'Saving...'
                : isAr ? 'حفظ التغييرات' : 'Save Changes'}
            </button>
          </div>
        )}

        {tab === 'staff' && (
          <div className="space-y-4">
            <div className="bg-white rounded-3xl border border-stone-200 p-5 space-y-3">
              <h3 className="font-bold text-sm text-stone-900">
                {isAr ? 'رابط بوابة الكاشير' : 'Cashier Portal Link'}
              </h3>
              <p className="text-xs text-stone-500">
                {isAr
                  ? 'أرسل هذا الرابط للموظفين لتحديث الباقات والكميات بسرعة من الجوال بدون الدخول لإعدادات الحساب.'
                  : 'Share this link with staff to update bouquets and stock from mobile without account access.'}
              </p>
              <div className="flex items-center gap-2">
                <input
                  readOnly
                  value={cashierUrl}
                  className="flex-1 rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs font-mono"
                />
                <button
                  onClick={() => copyText('cashier', cashierUrl)}
                  className="px-3 py-2 rounded-xl bg-emerald-950 text-white text-xs font-bold flex items-center gap-1"
                >
                  {copiedKey === 'cashier' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{isAr ? 'نسخ' : 'Copy'}</span>
                </button>
              </div>
            </div>

            <form onSubmit={handleSetPin} className="bg-white rounded-3xl border border-stone-200 p-5 space-y-3">
              <h3 className="font-bold text-sm text-stone-900">
                {isAr ? 'تعيين / تغيير رمز الكاشير (PIN)' : 'Set / Update Cashier PIN'}
              </h3>
              <input
                type="password"
                inputMode="numeric"
                minLength={4}
                required
                value={newPin}
                onChange={(e) => setNewPin(e.target.value)}
                placeholder={isAr ? 'أدخل رمزاً من 4-6 أرقام' : 'Enter 4-6 digit PIN'}
                className="w-full rounded-xl border border-stone-300 px-3 py-2.5 text-sm"
              />
              <button
                type="submit"
                disabled={saving}
                className="w-full py-2.5 rounded-xl bg-emerald-950 text-white font-bold text-xs"
              >
                {saving
                  ? isAr ? 'جاري الحفظ...' : 'Saving...'
                  : isAr ? 'تحديث رمز الكاشير' : 'Update Cashier PIN'}
              </button>
            </form>
          </div>
        )}

        {tab === 'overview' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white rounded-3xl border border-stone-200 p-4">
                <div className="text-xs text-stone-500">
                  {isAr ? 'طلبات واتساب هذا الشهر' : 'Monthly WhatsApp Orders'}
                </div>
                <div className="text-2xl font-bold text-stone-900 mt-1">{monthStats.count}</div>
              </div>
              <div className="bg-white rounded-3xl border border-stone-200 p-4">
                <div className="text-xs text-stone-500">
                  {isAr ? 'القيمة التقديرية (ر.س)' : 'Estimated Value (SAR)'}
                </div>
                <div className="text-2xl font-bold text-emerald-900 mt-1">
                  {monthStats.totalSar.toLocaleString()}
                </div>
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-stone-200 p-5 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-stone-500">
                  {isAr ? 'حالة الاشتراك' : 'Subscription Status'}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                  {shop.status}
                </span>
              </div>
              {shop.paid_until && (
                <div className="flex items-center justify-between text-xs">
                  <span className="text-stone-500">
                    {isAr ? 'تاريخ التجديد' : 'Renewal Date'}
                  </span>
                  <span className="font-bold text-stone-900">
                    {new Date(shop.paid_until).toLocaleDateString(isAr ? 'ar-SA' : 'en-US')}
                  </span>
                </div>
              )}
              <a
                href="https://wa.me/966500000000"
                target="_blank"
                rel="noreferrer"
                className="mt-2 w-full py-2.5 rounded-xl bg-stone-900 text-white text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{isAr ? 'التواصل مع الدعم الفني' : 'Contact Support'}</span>
              </a>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
