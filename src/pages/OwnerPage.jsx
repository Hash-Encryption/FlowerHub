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
} from 'lucide-react';
import { supabase, getCurrentUserAndProfile, uploadShopAsset } from '../lib/supabase';
import { compressToWebP } from '../lib/compressImage';
import { THEME_TOKENS, HERO_STYLES, SPECIALS_STYLES } from '../data/mockData';
import MenuManager from '../components/MenuManager';

const THEME_LIST = [THEME_TOKENS.botanical, THEME_TOKENS.noir, THEME_TOKENS.velvet, THEME_TOKENS.minimal];

export default function OwnerPage() {
  const { slug } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [shop, setShop] = useState(null);
  const [denied, setDenied] = useState(false);

  // Onboarding state (3 steps)
  const [onboardStep, setOnboardStep] = useState(1);

  // Dashboard tabs: 'menu' | 'store' | 'staff' | 'overview'
  const [tab, setTab] = useState('menu');
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [toast, setToast] = useState('');
  const [copiedKey, setCopiedKey] = useState('');

  // Store form
  const [storeForm, setStoreForm] = useState({
    name_ar: '',
    name_en: '',
    city: '',
    whatsapp: '',
    logo_url: '',
    theme: 'botanical',
    hero_style: 'qlub',
    specials_style: 'marquee',
  });

  // Staff PIN form
  const [newPin, setNewPin] = useState('');

  // Monthly overview stats
  const [monthStats, setMonthStats] = useState({ count: 0, totalSar: 0 });

  const flashToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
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
        city: shopData.city || '',
        whatsapp: shopData.whatsapp ?? shopData.whatsapp_number ?? shopData.phone ?? '',
        logo_url: shopData.logo_url || '',
        theme: shopData.theme || 'botanical',
        hero_style: shopData.hero_style || 'qlub',
        specials_style: shopData.specials_style || 'marquee',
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
    try {
      const webp = await compressToWebP(file);
      const url = await uploadShopAsset(shop.id, 'logos', webp);
      setStoreForm((prev) => ({ ...prev, logo_url: url }));
    } catch (err) {
      flashToast(err.message || 'فشل رفع الشعار');
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleSaveStore = async (extraFields = {}) => {
    if (!shop) return;
    setSaving(true);
    try {
      const { whatsapp: waVal, ...restForm } = storeForm;
      const phoneCol =
        'whatsapp' in shop
          ? 'whatsapp'
          : 'whatsapp_number' in shop
            ? 'whatsapp_number'
            : 'phone' in shop
              ? 'phone'
              : null;
      const updates = {
        ...restForm,
        ...(phoneCol ? { [phoneCol]: waVal } : {}),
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
      flashToast('تم حفظ إعدادات المتجر');
    } catch (err) {
      flashToast(err.message || 'تعذر الحفظ');
    } finally {
      setSaving(false);
    }
  };

  const handleSetPin = async (e) => {
    e.preventDefault();
    if (!newPin.trim() || !shop) return;
    setSaving(true);
    try {
      const { error } = await supabase.rpc('set_cashier_pin', {
        p_shop_id: shop.id,
        p_pin: newPin.trim(),
      });
      if (error) throw error;
      setNewPin('');
      flashToast('تم تحديث رمز الكاشير');
    } catch (err) {
      flashToast(err.message || 'تعذر تحديث الرمز');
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
      <div dir="rtl" className="min-h-screen bg-[#FAF8F5] flex items-center justify-center p-6 text-center">
        <div className="max-w-sm bg-white rounded-3xl border border-stone-200 p-6 space-y-3">
          <ShieldAlert className="w-8 h-8 text-rose-600 mx-auto" />
          <h1 className="font-bold text-base text-stone-900">غير مصرح بالوصول</h1>
          <p className="text-xs text-stone-500">هذا المتجر غير مرتبط بحسابك الحالي.</p>
          <Link to="/login" className="inline-block px-4 py-2 rounded-xl bg-emerald-950 text-white text-xs font-bold">
            تسجيل الدخول بحساب آخر
          </Link>
        </div>
      </div>
    );
  }

  const isAdminImpersonating = profile?.role === 'super_admin' && shop.owner_id !== user?.id;
  const liveUrl = `${window.location.origin}/${shop.slug}`;
  const cashierUrl = `${window.location.origin}/${shop.slug}/cashier`;
  const greetingText = `أهلاً بك في ${storeForm.name_ar || shop.name_ar} 🌸\nتصفح باقاتنا الجاهزة واطلب فوراً عبر الرابط:\n${liveUrl}`;

  // 3-Step Onboarding Flow
  if (!shop.onboarding_completed) {
    return (
      <div dir="rtl" className="min-h-screen bg-[#FAF8F5] p-4 flex flex-col items-center justify-center">
        {isAdminImpersonating && (
          <div className="w-full max-w-md mb-3 rounded-2xl bg-amber-500 text-stone-950 px-4 py-2 text-xs font-bold flex items-center justify-between">
            <span>Admin Mode • معاينة كمدير منصة</span>
            <Link to="/admin" className="underline">العودة للإدارة</Link>
          </div>
        )}

        <div className="w-full max-w-md bg-white rounded-3xl border border-stone-200 p-6 shadow-xl space-y-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full">
              خطوة {onboardStep} من 3
            </span>
            <h1 className="font-bold text-sm text-stone-900">تجهيز متجرك</h1>
          </div>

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
                  {uploadingLogo ? 'جاري الرفع...' : 'رفع شعار المتجر (اختياري)'}
                </label>
              </div>
              <input
                value={storeForm.name_ar}
                onChange={(e) => setStoreForm({ ...storeForm, name_ar: e.target.value })}
                placeholder="اسم المتجر بالعربي *"
                className="w-full rounded-xl border border-stone-300 px-3 py-2.5 text-sm"
              />
              <input
                value={storeForm.name_en}
                onChange={(e) => setStoreForm({ ...storeForm, name_en: e.target.value })}
                placeholder="Shop Name (English)"
                className="w-full rounded-xl border border-stone-300 px-3 py-2.5 text-sm"
              />
              <input
                value={storeForm.whatsapp}
                onChange={(e) => setStoreForm({ ...storeForm, whatsapp: e.target.value })}
                placeholder="رقم الواتساب (مثال: 966500000000)"
                className="w-full rounded-xl border border-stone-300 px-3 py-2.5 text-sm"
              />
              <button
                onClick={async () => {
                  await handleSaveStore();
                  setOnboardStep(2);
                }}
                disabled={saving || !storeForm.name_ar.trim()}
                className="w-full py-3 rounded-2xl bg-emerald-950 text-white font-bold text-sm"
              >
                التالي: اختيار الهوية
              </button>
            </div>
          )}

          {onboardStep === 2 && (
            <div className="space-y-3">
              <p className="text-xs text-stone-600">اختر الثيم المناسب لهوية متجرك:</p>
              <div className="grid grid-cols-2 gap-2.5">
                {THEME_LIST.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setStoreForm({ ...storeForm, theme: t.id })}
                    className={`p-3 rounded-2xl border text-right space-y-2 transition-all ${
                      storeForm.theme === t.id
                        ? 'border-emerald-950 ring-2 ring-emerald-950/20'
                        : 'border-stone-200'
                    }`}
                  >
                    <div
                      className="w-full h-8 rounded-xl border border-stone-200"
                      style={{ backgroundColor: t.pageBgHex }}
                    />
                    <div className="font-bold text-xs text-stone-900">{t.nameAr}</div>
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setOnboardStep(1)}
                  className="px-4 py-3 rounded-2xl bg-stone-100 text-stone-700 font-bold text-xs"
                >
                  السابق
                </button>
                <button
                  onClick={async () => {
                    await handleSaveStore();
                    setOnboardStep(3);
                  }}
                  className="flex-1 py-3 rounded-2xl bg-emerald-950 text-white font-bold text-sm"
                >
                  التالي: رابط الإطلاق
                </button>
              </div>
            </div>
          )}

          {onboardStep === 3 && (
            <div className="space-y-4 text-center">
              <div className="p-3 rounded-2xl bg-stone-50 border border-stone-200 space-y-2">
                <div className="text-xs font-bold text-stone-700">رابط متجرك المباشر</div>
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
                {copiedKey === 'greeting' ? <Check className="w-4 h-4 text-emerald-700" /> : <Copy className="w-4 h-4" />}
                <span>نسخ رسالة الترحيب التلقائية للواتساب</span>
              </button>

              <button
                onClick={() => handleSaveStore({ onboarding_completed: true })}
                disabled={saving}
                className="w-full py-3 rounded-2xl bg-emerald-950 text-white font-bold text-sm"
              >
                {saving ? 'جاري التفعيل...' : 'إطلاق المتجر ودخول لوحة التحكم'}
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div dir="rtl" className="min-h-screen bg-[#FAF8F5]">
      {isAdminImpersonating && (
        <div className="bg-amber-400 text-stone-950 px-4 py-2 text-xs font-bold flex items-center justify-between">
          <span>Admin Mode • تتصفح متجر {shop.name_ar} كمدير منصة</span>
          <Link to="/admin" className="flex items-center gap-1 underline">
            <ArrowRight className="w-3.5 h-3.5" />
            <span>العودة لـ /admin</span>
          </Link>
        </div>
      )}

      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-stone-200 px-4 py-3">
        <div className="max-w-2xl mx-auto flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h1 className="font-bold text-sm text-stone-900 truncate">{shop.name_ar}</h1>
            <span className="text-[11px] text-stone-500">لوحة المالك</span>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to={`/${shop.slug}`}
              target="_blank"
              className="px-3 py-1.5 rounded-xl bg-emerald-950 text-white text-xs font-bold flex items-center gap-1"
            >
              <Store className="w-3.5 h-3.5" />
              <span>معاينة المتجر</span>
            </Link>
            <button
              onClick={handleLogout}
              className="p-2 rounded-xl bg-stone-100 text-stone-600 hover:bg-rose-50 hover:text-rose-600"
              title="تسجيل الخروج"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 4 Dashboard Tabs */}
        <div className="max-w-2xl mx-auto mt-3 flex gap-1.5 overflow-x-auto no-scrollbar">
          {[
            { id: 'menu', label: 'المنيو والتصنيفات', icon: Package },
            { id: 'store', label: 'المتجر والثيم', icon: Palette },
            { id: 'staff', label: 'رمز الكاشير', icon: KeyRound },
            { id: 'overview', label: 'الإحصائيات والباقة', icon: BarChart3 },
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

        {tab === 'menu' && (
          <MenuManager
            mode="owner"
            shopId={shop.id}
            slug={shop.slug}
            isPaused={shop.is_paused}
            onPauseChange={(val) => setShop((prev) => ({ ...prev, is_paused: val }))}
            lang="ar"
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
                <span>{uploadingLogo ? 'جاري الرفع...' : 'تغيير الشعار'}</span>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-stone-600 block mb-1">اسم المتجر بالعربي</label>
                <input
                  value={storeForm.name_ar}
                  onChange={(e) => setStoreForm({ ...storeForm, name_ar: e.target.value })}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-stone-600 block mb-1">الاسم بالإنجليزي</label>
                <input
                  value={storeForm.name_en}
                  onChange={(e) => setStoreForm({ ...storeForm, name_en: e.target.value })}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-stone-600 block mb-1">المدينة</label>
                <input
                  value={storeForm.city}
                  onChange={(e) => setStoreForm({ ...storeForm, city: e.target.value })}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-stone-600 block mb-1">رقم الواتساب</label>
                <input
                  value={storeForm.whatsapp}
                  onChange={(e) => setStoreForm({ ...storeForm, whatsapp: e.target.value })}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-stone-600 block mb-2">الثيم</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {THEME_LIST.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setStoreForm({ ...storeForm, theme: t.id })}
                    className={`p-2.5 rounded-2xl border text-right space-y-1.5 ${
                      storeForm.theme === t.id ? 'border-emerald-950 ring-2 ring-emerald-950/20' : 'border-stone-200'
                    }`}
                  >
                    <div className="h-6 rounded-lg border border-stone-200" style={{ backgroundColor: t.pageBgHex }} />
                    <div className="text-[11px] font-bold">{t.nameAr}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-stone-600 block mb-1">نمط الغلاف</label>
                <select
                  value={storeForm.hero_style}
                  onChange={(e) => setStoreForm({ ...storeForm, hero_style: e.target.value })}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm bg-white"
                >
                  {HERO_STYLES.map((h) => (
                    <option key={h.id} value={h.id}>{h.nameAr}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-stone-600 block mb-1">نمط عروض المبرد</label>
                <select
                  value={storeForm.specials_style}
                  onChange={(e) => setStoreForm({ ...storeForm, specials_style: e.target.value })}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm bg-white"
                >
                  {SPECIALS_STYLES.map((s) => (
                    <option key={s.id} value={s.id}>{s.nameAr}</option>
                  ))}
                </select>
              </div>
            </div>

            <button
              onClick={() => handleSaveStore()}
              disabled={saving}
              className="w-full py-3 rounded-2xl bg-emerald-950 text-white font-bold text-sm"
            >
              {saving ? 'جاري الحفظ...' : 'حفظ التغييرات'}
            </button>
          </div>
        )}

        {tab === 'staff' && (
          <div className="space-y-4">
            <div className="bg-white rounded-3xl border border-stone-200 p-5 space-y-3">
              <h3 className="font-bold text-sm text-stone-900">رابط بوابة الكاشير</h3>
              <p className="text-xs text-stone-500">
                أرسل هذا الرابط للموظفين لتحديث الباقات والكميات بسرعة من الجوال بدون الدخول لإعدادات الحساب.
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
                  <span>نسخ</span>
                </button>
              </div>
            </div>

            <form onSubmit={handleSetPin} className="bg-white rounded-3xl border border-stone-200 p-5 space-y-3">
              <h3 className="font-bold text-sm text-stone-900">تعيين / تغيير رمز الكاشير (PIN)</h3>
              <input
                type="password"
                inputMode="numeric"
                minLength={4}
                required
                value={newPin}
                onChange={(e) => setNewPin(e.target.value)}
                placeholder="أدخل رمزاً من 4-6 أرقام"
                className="w-full rounded-xl border border-stone-300 px-3 py-2.5 text-sm"
              />
              <button
                type="submit"
                disabled={saving}
                className="w-full py-2.5 rounded-xl bg-emerald-950 text-white font-bold text-xs"
              >
                {saving ? 'جاري الحفظ...' : 'تحديث رمز الكاشير'}
              </button>
            </form>
          </div>
        )}

        {tab === 'overview' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white rounded-3xl border border-stone-200 p-4">
                <div className="text-xs text-stone-500">طلبات واتساب هذا الشهر</div>
                <div className="text-2xl font-bold text-stone-900 mt-1">{monthStats.count}</div>
              </div>
              <div className="bg-white rounded-3xl border border-stone-200 p-4">
                <div className="text-xs text-stone-500">القيمة التقديرية (ر.س)</div>
                <div className="text-2xl font-bold text-emerald-900 mt-1">
                  {monthStats.totalSar.toLocaleString()}
                </div>
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-stone-200 p-5 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-stone-500">حالة الاشتراك</span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                  {shop.status}
                </span>
              </div>
              {shop.paid_until && (
                <div className="flex items-center justify-between text-xs">
                  <span className="text-stone-500">تاريخ التجديد</span>
                  <span className="font-bold text-stone-900">
                    {new Date(shop.paid_until).toLocaleDateString('ar-SA')}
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
                <span>التواصل مع الدعم الفني</span>
              </a>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
