import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Loader2,
  ShieldAlert,
  Undo2,
  Redo2,
  Eye,
  EyeOff,
  Globe,
  Check,
  Upload,
  Palette,
  Layers,
  Sparkles,
  Package,
  Store,
  Copy,
  MessageCircle,
  KeyRound,
  LogOut,
  ArrowUp,
  ArrowDown,
  ChevronDown,
  ChevronUp,
  X,
  ExternalLink,
  Download,
  RotateCcw,
  Plus,
} from 'lucide-react';
import { supabase, getCurrentUserAndProfile, uploadShopAsset } from '../lib/supabase';
import { compressToWebP } from '../lib/compressImage';
import { loadThemeFonts } from '../lib/fonts';
import { useLang } from '../lib/i18n';
import {
  normalizeThemeId,
  normalizeHeroStyle,
  normalizeMotionStyle,
  normalizeStorefrontConfig,
  sanitizeWhatsAppNumber,
  buildBouquetWhatsAppMessage,
} from '../lib/storefrontConfig';
import { useDraftHistory } from '../lib/useDraftHistory';
import StorefrontView from '../components/StorefrontView';
import CalmCanvasDock from '../components/CalmCanvasDock';
import {
  ThemePicker,
  HeaderLayoutPicker,
  MotionStylePicker,
} from '../components/StylePickers';
import WhatsAppOrderPreviewModal from '../components/WhatsAppOrderPreviewModal';
import MenuManager from '../components/MenuManager';

const STARTER_BOUQUETS = [
  {
    name_ar: 'باقة جوري أحمر ملكي',
    name_en: 'Royal Crimson Rose Bouquet',
    description_ar: 'تنسيق فاخر من الجوري الأحمر الطبيعي مع تغليف أنيق',
    price: 220,
    product_type: 'bouquet',
    image_url:
      'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?auto=format&fit=crop&w=800&q=80',
    is_available: true,
    is_ready_now: true,
  },
  {
    name_ar: 'باقة بيضاء كلاسيكية',
    name_en: 'Classic Ivory Blooms',
    description_ar: 'أزهار بيضاء طبيعية ناعمة مناسبة لجميع المناسبات',
    price: 185,
    product_type: 'bouquet',
    image_url:
      'https://images.unsplash.com/photo-1561181286-d3fee7d55364?auto=format&fit=crop&w=800&q=80',
    is_available: true,
    is_ready_now: true,
  },
  {
    name_ar: 'تنسيق هيدرنجيا وروز وردي',
    name_en: 'Blush Hydrangea & Roses',
    description_ar: 'توليفة ناعمة من الهيدرنجيا والروز الوردي الطازج',
    price: 260,
    product_type: 'vase',
    image_url:
      'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&w=800&q=80',
    is_available: true,
    is_ready_now: true,
  },
];

function shopToDraft(shopData) {
  return {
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
    is_paused: Boolean(shopData.is_paused),
    enable_thermal_printer: Boolean(shopData.enable_thermal_printer),
    theme: normalizeThemeId(shopData.theme),
    hero_style: normalizeHeroStyle(shopData.hero_style),
    motion_style: normalizeMotionStyle(shopData.motion_style || shopData.specials_style),
    storefront_config: normalizeStorefrontConfig(shopData.storefront_config),
  };
}

const EMPTY_DRAFT = shopToDraft({});

export default function OwnerPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { lang, isAr, toggleLang } = useLang();

  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [shop, setShop] = useState(null);
  const [denied, setDenied] = useState(false);

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [monthStats, setMonthStats] = useState({ count: 0, totalSar: 0 });

  // Editor / Onboarding UI state
  const [onboardStep, setOnboardStep] = useState(1);
  const [showMotionDisclosure, setShowMotionDisclosure] = useState(false);
  const [includeStarterBouquets, setIncludeStarterBouquets] = useState(false);

  const [activeTab, setActiveTab] = useState('style'); // 'style' | 'sections' | 'ready_today' | 'menu' | 'shop'
  const [detent, setDetent] = useState('half'); // 'peek' | 'half' | 'tall'
  const [dockHeight, setDockHeight] = useState(340);
  const [isPreview, setIsPreview] = useState(false);
  const [selectedSection, setSelectedSection] = useState(null);

  const [publishing, setPublishing] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [togglingProductId, setTogglingProductId] = useState(null);
  const [toast, setToast] = useState('');
  const [errorToast, setErrorToast] = useState('');
  const [copiedKey, setCopiedKey] = useState('');
  const [newPin, setNewPin] = useState('');
  const [savingPin, setSavingPin] = useState(false);

  // WhatsApp Preview Modal state
  const [waPreviewOpen, setWaPreviewOpen] = useState(false);
  const [waPreviewMessage, setWaPreviewMessage] = useState('');

  const sectionRefs = useRef({});

  const {
    draft,
    isDirty,
    canUndo,
    canRedo,
    hasStaleLocalDraft,
    initFromPublished,
    updateDiscrete,
    updateContinuous,
    undo,
    redo,
    markPublished,
    discardDraft,
  } = useDraftHistory(slug ? `fh_draft_${slug}` : null, EMPTY_DRAFT);

  const flashToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  }, []);

  const flashError = useCallback((msg) => {
    setErrorToast(msg);
  }, []);

  const copyText = (key, text) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(''), 1800);
  };

  // Load owner, shop, products, categories, stats
  useEffect(() => {
    let active = true;
    async function loadOwnerData() {
      setLoading(true);
      try {
        const { user: u, profile: p } = await getCurrentUserAndProfile();
        if (!active) return;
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

        if (!active) return;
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
        const normalized = shopToDraft(shopData);
        initFromPublished(normalized);
        loadThemeFonts(normalized.theme);

        const startOfMonth = new Date();
        startOfMonth.setDate(1);
        startOfMonth.setHours(0, 0, 0, 0);

        const [{ data: cats }, { data: prods }, { data: intents }] = await Promise.all([
          supabase
            .from('categories')
            .select('*')
            .eq('shop_id', shopData.id)
            .order('sort_order', { ascending: true }),
          supabase
            .from('products')
            .select('*')
            .eq('shop_id', shopData.id)
            .order('created_at', { ascending: false }),
          supabase
            .from('order_intents')
            .select('estimated_total')
            .eq('shop_id', shopData.id)
            .gte('created_at', startOfMonth.toISOString()),
        ]);

        if (!active) return;
        setCategories(cats || []);
        setProducts(prods || []);
        if (intents) {
          setMonthStats({
            count: intents.length,
            totalSar: intents.reduce((s, r) => s + Number(r.estimated_total || 0), 0),
          });
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadOwnerData();
    return () => {
      active = false;
    };
  }, [slug, navigate, initFromPublished]);

  // Load fonts when draft theme changes
  useEffect(() => {
    if (draft.theme) loadThemeFonts(draft.theme);
  }, [draft.theme]);

  // Keyboard shortcuts for Undo / Redo
  useEffect(() => {
    const onKeyDown = (e) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      const key = e.key.toLowerCase();
      if (key === 'z' && !e.shiftKey) {
        e.preventDefault();
        undo();
      } else if (key === 'y' || (key === 'z' && e.shiftKey)) {
        e.preventDefault();
        redo();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [undo, redo]);

  // Unsaved guard on beforeunload
  useEffect(() => {
    if (!isDirty) return;
    const onBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [isDirty]);

  const scrollToSection = useCallback((sectionId) => {
    const el = sectionRefs.current?.[sectionId];
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const targetTop = Math.max(0, window.scrollY + rect.top - 72);
    window.scrollTo({ top: targetTop, behavior: 'smooth' });
  }, []);

  const handleSelectSection = useCallback(
    (sectionId) => {
      setSelectedSection(sectionId);
      scrollToSection(sectionId);
    },
    [scrollToSection]
  );

  const handleSectionAction = useCallback(
    (action, sectionId) => {
      if (action === 'move_up' || action === 'move_down') {
        updateDiscrete((prev) => {
          const order = [...prev.storefront_config.section_order];
          const idx = order.indexOf(sectionId);
          if (idx === -1) return prev;
          const nextIdx = action === 'move_up' ? idx - 1 : idx + 1;
          if (nextIdx < 0 || nextIdx >= order.length) return prev;
          [order[idx], order[nextIdx]] = [order[nextIdx], order[idx]];
          return {
            ...prev,
            storefront_config: {
              ...prev.storefront_config,
              section_order: order,
            },
          };
        });
      } else if (action === 'toggle_hide') {
        updateDiscrete((prev) => {
          const current = prev.storefront_config.hidden_sections;
          const nextHidden = current.includes(sectionId)
            ? current.filter((id) => id !== sectionId)
            : [...current, sectionId];
          return {
            ...prev,
            storefront_config: {
              ...prev.storefront_config,
              hidden_sections: nextHidden,
            },
          };
        });
      } else if (action === 'edit') {
        if (detent === 'peek') setDetent('half');
        if (!shop?.onboarding_completed) {
          if (sectionId === 'header') setOnboardStep(2);
          return;
        }
        if (sectionId === 'header') setActiveTab('style');
        else if (sectionId === 'ready_today') setActiveTab('ready_today');
        else if (sectionId === 'menu') setActiveTab('menu');
        else if (sectionId === 'whatsapp_bar') setActiveTab('shop');
      }
    },
    [updateDiscrete, detent, shop?.onboarding_completed]
  );

  // Image uploads (compressed WebP -> shop-assets)
  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !shop) return;
    setUploadingLogo(true);
    setErrorToast('');
    try {
      const webp = await compressToWebP(file);
      const url = await uploadShopAsset(shop.id, 'logos', webp);
      updateDiscrete((prev) => ({ ...prev, logo_url: url }));
      flashToast(isAr ? 'تم رفع الشعار' : 'Logo uploaded');
    } catch (err) {
      flashError(err.message || (isAr ? 'فشل رفع الشعار' : 'Logo upload failed'));
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleCoverUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !shop) return;
    setUploadingCover(true);
    setErrorToast('');
    try {
      const webp = await compressToWebP(file);
      const url = await uploadShopAsset(shop.id, 'covers', webp);
      updateDiscrete((prev) => ({
        ...prev,
        storefront_config: { ...prev.storefront_config, cover_url: url },
      }));
      flashToast(isAr ? 'تم رفع صورة الغلاف' : 'Cover photo uploaded');
    } catch (err) {
      flashError(err.message || (isAr ? 'فشل رفع صورة الغلاف' : 'Cover upload failed'));
    } finally {
      setUploadingCover(false);
    }
  };

  // Explicit Publish to Supabase
  const handlePublish = async (extraFields = {}) => {
    if (!shop) return false;
    setPublishing(true);
    setErrorToast('');
    try {
      const phoneCol =
        'whatsapp_number' in shop
          ? 'whatsapp_number'
          : 'whatsapp' in shop
            ? 'whatsapp'
            : 'phone' in shop
              ? 'phone'
              : 'whatsapp_number';

      const sanitizedPhone = sanitizeWhatsAppNumber(draft.whatsapp_number);
      const updates = {
        name_ar: draft.name_ar.trim() || shop.name_ar,
        name_en: draft.name_en.trim() || null,
        logo_url: draft.logo_url || null,
        [phoneCol]: sanitizedPhone || null,
        tagline_ar: draft.tagline_ar.trim() || null,
        tagline_en: draft.tagline_en.trim() || null,
        city: draft.city.trim() || null,
        delivery_note: draft.delivery_note.trim() || null,
        prep_time_text: draft.prep_time_text.trim() || null,
        working_hours: draft.working_hours.trim() || null,
        maps_url: draft.maps_url.trim() || null,
        instagram_url: draft.instagram_url.trim() || null,
        is_paused: Boolean(draft.is_paused),
        enable_thermal_printer: Boolean(draft.enable_thermal_printer),
        theme: draft.theme,
        hero_style: draft.hero_style,
        motion_style: draft.motion_style,
        storefront_config: normalizeStorefrontConfig(draft.storefront_config),
        ...extraFields,
      };

      const { data, error } = await supabase
        .from('shops')
        .update(updates)
        .eq('id', shop.id)
        .select()
        .single();

      if (error) {
        const msg = String(error.message || '');
        if (msg.includes('storefront_config') || error.code === 'PGRST204') {
          throw new Error(
            isAr
              ? 'عمود storefront_config غير مضاف بعد في قاعدة البيانات (Supabase). يرجى تشغيل ملف الترحيل SQL أولاً.'
              : 'The storefront_config column has not been added in Supabase yet. Please run the SQL migration first.'
          );
        }
        throw error;
      }

      setShop(data);
      markPublished(shopToDraft(data));
      flashToast(isAr ? 'تم نشر التغييرات على المتجر المباشر' : 'Published live to your store');
      return true;
    } catch (err) {
      flashError(
        err.message || (isAr ? 'تعذر نشر التغييرات، حاول مرة أخرى.' : 'Failed to publish changes.')
      );
      return false;
    } finally {
      setPublishing(false);
    }
  };

  // Launch Store in Onboarding Step 3
  const handleLaunchStore = async () => {
    if (!shop) return;
    if (includeStarterBouquets && products.length === 0) {
      try {
        const rows = STARTER_BOUQUETS.map((b) => ({
          ...b,
          shop_id: shop.id,
        }));
        const { data: inserted } = await supabase
          .from('products')
          .insert(rows)
          .select();
        if (inserted) setProducts(inserted);
      } catch {
        // non-blocking
      }
    }
    const ok = await handlePublish({ onboarding_completed: true });
    if (ok) {
      setIncludeStarterBouquets(false);
      setActiveTab('style');
    }
  };

  // Direct relational toggle for Ready Today in `products`
  const handleToggleProductReadyToday = async (product) => {
    const nextVal = !product.is_ready_now;
    setTogglingProductId(product.id);
    setErrorToast('');
    try {
      const { error } = await supabase
        .from('products')
        .update({ is_ready_now: nextVal })
        .eq('id', product.id);
      if (error) throw error;
      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? { ...p, is_ready_now: nextVal } : p))
      );
    } catch (err) {
      flashError(err.message || (isAr ? 'تعذر تحديث حالة الباقة' : 'Failed to update bouquet'));
    } finally {
      setTogglingProductId(null);
    }
  };

  const handleSetPin = async (e) => {
    e.preventDefault();
    if (!newPin.trim() || !shop) return;
    setSavingPin(true);
    setErrorToast('');
    try {
      const { error } = await supabase.rpc('set_cashier_pin', {
        p_shop_id: shop.id,
        p_pin: newPin.trim(),
      });
      if (error) throw error;
      setNewPin('');
      flashToast(isAr ? 'تم تحديث رمز الكاشير' : 'Cashier PIN updated');
    } catch (err) {
      flashError(err.message || (isAr ? 'تعذر تحديث الرمز' : 'Failed to update PIN'));
    } finally {
      setSavingPin(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  const handleMenuChange = useCallback(({ products: nextProds, categories: nextCats }) => {
    setProducts(nextProds || []);
    setCategories(nextCats || []);
  }, []);

  const handleOrderPreview = useCallback(
    (bouquet) => {
      const shopName = isAr
        ? draft.name_ar || shop?.name_ar || 'المتجر'
        : draft.name_en || draft.name_ar || shop?.name_en || shop?.name_ar || 'Store';
      const msg = bouquet
        ? buildBouquetWhatsAppMessage({ bouquet, shopName, lang })
        : isAr
          ? `السلام عليكم، أرغب بالاستفسار والطلب من ${shopName}.`
          : `Hello ${shopName}, I would like to place an order.`;
      setWaPreviewMessage(msg);
      setWaPreviewOpen(true);
    },
    [draft.name_ar, draft.name_en, shop?.name_ar, shop?.name_en, lang, isAr]
  );

  // Merge starter preview bouquets ONLY if owner opted in during Step 3 and has 0 products
  const displayBouquets = useMemo(() => {
    if (!shop?.onboarding_completed && includeStarterBouquets && products.length === 0) {
      return STARTER_BOUQUETS.map((b, i) => ({ ...b, id: `starter-${i}` }));
    }
    return products;
  }, [shop?.onboarding_completed, includeStarterBouquets, products]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8F7F4] flex items-center justify-center">
        <Loader2 className="w-7 h-7 animate-spin text-emerald-950" />
      </div>
    );
  }

  if (denied || !shop) {
    return (
      <div className="min-h-screen bg-[#F8F7F4] flex items-center justify-center p-6 text-center">
        <div className="max-w-sm bg-white rounded-3xl border border-stone-200 p-6 space-y-3">
          <ShieldAlert className="w-8 h-8 text-rose-600 mx-auto" />
          <h1 className="font-bold text-base text-stone-900">
            {isAr ? 'غير مصرح بالوصول' : 'Access Denied'}
          </h1>
          <p className="text-xs text-stone-500">
            {isAr ? 'هذا المتجر غير مرتبط بحسابك الحالي.' : 'This store is not linked to your account.'}
          </p>
          <Link
            to="/login"
            className="inline-block px-4 py-2 rounded-xl bg-emerald-950 text-white text-xs font-bold"
          >
            {isAr ? 'تسجيل الدخول بحساب آخر' : 'Sign in with another account'}
          </Link>
        </div>
      </div>
    );
  }

  const isOnboarding = !shop.onboarding_completed;
  const isAdminImpersonating = profile?.role === 'super_admin' && shop.owner_id !== user?.id;
  const liveUrl = `${window.location.origin}/${shop.slug}`;
  const cashierUrl = `${window.location.origin}/${shop.slug}/cashier`;
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(liveUrl)}`;
  const greetingText = isAr
    ? `أهلاً بك في ${draft.name_ar || shop.name_ar} 🌸\nتصفح باقاتنا الجاهزة واطلب فوراً عبر الرابط:\n${liveUrl}`
    : `Welcome to ${draft.name_en || draft.name_ar || shop.name_ar} 🌸\nBrowse our ready bouquets and order instantly:\n${liveUrl}`;

  const sfConfig = draft.storefront_config;
  const hiddenSet = new Set(sfConfig.hidden_sections);

  const editorTabs = [
    { id: 'style', label: isAr ? 'المظهر' : 'Style', icon: Palette, section: 'header' },
    { id: 'sections', label: isAr ? 'الأقسام' : 'Sections', icon: Layers, section: null },
    { id: 'ready_today', label: isAr ? 'جاهز اليوم' : 'Ready Today', icon: Sparkles, section: 'ready_today' },
    { id: 'menu', label: isAr ? 'القائمة' : 'Menu', icon: Package, section: 'menu' },
    { id: 'shop', label: isAr ? 'المتجر' : 'Shop', icon: Store, section: 'whatsapp_bar' },
  ];

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="relative min-h-[100dvh] w-full">
      {/* FLOATING TOP UTILITY BAR (z-40) */}
      {!isPreview && (
        <header className="fixed top-0 inset-x-0 z-40 px-2.5 sm:px-4 pt-2 pointer-events-none">
          <div className="max-w-3xl mx-auto pointer-events-auto rounded-2xl bg-white/88 backdrop-blur-md border border-stone-200/90 shadow-md px-2.5 sm:px-3 py-1.5 flex items-center justify-between gap-2">
            {/* Start side: Shop pill + Sync Status + Mode */}
            <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-xs sm:text-sm text-stone-900 truncate max-w-[110px] sm:max-w-[160px]">
                    {isAr ? draft.name_ar || shop.slug : draft.name_en || draft.name_ar || shop.slug}
                  </span>
                  {isOnboarding ? (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-stone-900 text-white shrink-0">
                      {isAr ? `خطوة ${onboardStep} من 3` : `Step ${onboardStep} of 3`}
                    </span>
                  ) : (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                        isDirty
                          ? 'bg-amber-100 text-amber-900 border border-amber-200'
                          : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      }`}
                    >
                      {isDirty
                        ? isAr
                          ? 'غير منشور'
                          : 'Unpublished changes'
                        : isAr
                          ? 'مباشر'
                          : 'Live'}
                    </span>
                  )}
                </div>
              </div>
              {isAdminImpersonating && (
                <Link
                  to="/admin"
                  className="hidden sm:inline-flex px-2 py-1 rounded-lg bg-amber-300 text-stone-950 text-[10px] font-bold"
                >
                  Admin
                </Link>
              )}
            </div>

            {/* End side: Undo, Redo, EN/AR, Preview, Publish */}
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={undo}
                disabled={!canUndo}
                aria-label={isAr ? 'تراجع' : 'Undo'}
                title={isAr ? 'تراجع (Ctrl+Z)' : 'Undo (Ctrl+Z)'}
                className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center text-stone-700 hover:bg-stone-100 disabled:opacity-30 disabled:pointer-events-none transition-colors"
              >
                <Undo2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={redo}
                disabled={!canRedo}
                aria-label={isAr ? 'إعادة' : 'Redo'}
                title={isAr ? 'إعادة (Ctrl+Y)' : 'Redo (Ctrl+Y)'}
                className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center text-stone-700 hover:bg-stone-100 disabled:opacity-30 disabled:pointer-events-none transition-colors"
              >
                <Redo2 className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={toggleLang}
                aria-label="Toggle language"
                className="min-h-[40px] sm:min-h-[44px] px-2.5 rounded-xl border border-stone-200 bg-white text-stone-800 text-xs font-bold flex items-center gap-1 hover:bg-stone-50 transition-colors"
              >
                <Globe className="w-3.5 h-3.5" />
                <span>{isAr ? 'EN' : 'عربي'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsPreview(true);
                  setSelectedSection(null);
                }}
                aria-label={isAr ? 'معاينة المتجر' : 'Preview storefront'}
                title={isAr ? 'معاينة كاملة' : 'Preview Mode'}
                className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl border border-stone-200 bg-white text-stone-800 flex items-center justify-center hover:bg-stone-50 transition-colors"
              >
                <Eye className="w-4 h-4" />
              </button>

              {!isOnboarding && (
                <button
                  type="button"
                  onClick={() => handlePublish()}
                  disabled={!isDirty || publishing}
                  className={`min-h-[40px] sm:min-h-[44px] px-3 sm:px-4 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                    isDirty
                      ? 'bg-stone-900 text-white hover:bg-stone-800 shadow-xs'
                      : 'bg-stone-100 text-stone-400 cursor-not-allowed'
                  }`}
                >
                  {publishing && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{isAr ? 'نشر' : 'Publish'}</span>
                </button>
              )}
            </div>
          </div>

          {/* Inline Toasts */}
          {toast && (
            <div className="max-w-md mx-auto mt-2 pointer-events-auto rounded-xl bg-emerald-950 text-white px-4 py-2 text-xs font-bold text-center shadow-lg">
              {toast}
            </div>
          )}
          {errorToast && (
            <div className="max-w-lg mx-auto mt-2 pointer-events-auto rounded-xl bg-rose-600 text-white px-4 py-2.5 text-xs font-bold flex items-center justify-between gap-2 shadow-lg">
              <span>{errorToast}</span>
              <button type="button" onClick={() => setErrorToast('')} className="p-1">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </header>
      )}

      {/* PREVIEW MODE FLOATING EXIT PILL */}
      {isPreview && (
        <div className="fixed top-3 inset-x-0 z-40 flex justify-center pointer-events-none px-4">
          <button
            type="button"
            onClick={() => setIsPreview(false)}
            className="pointer-events-auto min-h-[44px] px-5 rounded-full bg-stone-900/95 text-white text-xs font-bold shadow-xl border border-white/15 backdrop-blur-md flex items-center gap-2 hover:bg-stone-800 transition-colors"
          >
            <EyeOff className="w-4 h-4" />
            <span>{isAr ? 'العودة للمحرر' : 'Back to Editor'}</span>
          </button>
        </div>
      )}

      {/* FULL-BLEED SHARED LIVE STOREFRONT CANVAS (100dvh) */}
      <div className={isPreview ? '' : 'pt-14'}>
        <StorefrontView
          config={{ ...shop, ...draft }}
          bouquets={displayBouquets}
          categories={categories}
          lang={lang}
          mode="editor"
          isPreview={isPreview}
          selectedSection={selectedSection}
          onSelectSection={handleSelectSection}
          onSectionAction={handleSectionAction}
          onOrderClick={handleOrderPreview}
          dockHeight={dockHeight}
          sectionRefs={sectionRefs}
        />
      </div>

      {/* DRAGGABLE FLOATING BOTTOM SHEET (CALM CANVAS DOCK, z-30) */}
      {!isPreview && (
        <CalmCanvasDock
          detent={detent}
          onDetentChange={setDetent}
          onHeightChange={setDockHeight}
          lang={lang}
          headerContent={
            isOnboarding ? (
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-xs sm:text-sm font-bold text-stone-900">
                    {onboardStep === 1
                      ? isAr
                        ? '1. هوية المتجر'
                        : '1. Shop Identity'
                      : onboardStep === 2
                        ? isAr
                          ? '2. المظهر والتصميم'
                          : '2. Look & Feel'
                        : isAr
                          ? '3. جاهز للإطلاق'
                          : '3. Launch Kit'}
                  </h2>
                  <p className="text-[11px] text-stone-500">
                    {isAr
                      ? 'كل تعديل يظهر مباشرة على متجرك في الخلفية'
                      : 'Every change updates your live storefront above'}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  {[1, 2, 3].map((step) => (
                    <span
                      key={step}
                      className={`h-1.5 rounded-full transition-all ${
                        step === onboardStep
                          ? 'w-6 bg-stone-900'
                          : step < onboardStep
                            ? 'w-2.5 bg-emerald-600'
                            : 'w-2.5 bg-stone-200'
                      }`}
                    />
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
                {editorTabs.map((t) => {
                  const Icon = t.icon;
                  const active = activeTab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={() => {
                        setActiveTab(t.id);
                        if (detent === 'peek') setDetent('half');
                        if (t.section) {
                          setSelectedSection(t.section);
                          scrollToSection(t.section);
                        }
                      }}
                      className={`min-h-[38px] px-3 rounded-xl text-xs font-bold flex items-center gap-1.5 shrink-0 transition-colors ${
                        active
                          ? 'bg-stone-900 text-white'
                          : 'bg-stone-100/80 text-stone-600 hover:bg-stone-200/70'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{t.label}</span>
                    </button>
                  );
                })}
              </div>
            )
          }
        >
          {/* Stale localStorage draft recovery banner */}
          {hasStaleLocalDraft && isDirty && (
            <div className="mb-3 px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center justify-between gap-2">
              <span>
                {isAr
                  ? 'تم استعادة مسودة محلية غير منشورة.'
                  : 'Restored an unpublished local draft.'}
              </span>
              <button
                type="button"
                onClick={discardDraft}
                className="px-2.5 py-1 rounded-lg bg-white border border-amber-300 text-amber-900 font-bold text-[11px] flex items-center gap-1 shrink-0 hover:bg-amber-100"
              >
                <RotateCcw className="w-3 h-3" />
                <span>{isAr ? 'تجاهل المسودة' : 'Discard unsaved draft'}</span>
              </button>
            </div>
          )}

          {/* ================================================= */}
          {/* ONBOARDING MODE (3 STEPS)                         */}
          {/* ================================================= */}
          {isOnboarding ? (
            <div className="space-y-4 pb-4">
              {onboardStep === 1 && (
                <div className="space-y-3">
                  {/* Logo & Cover Uploads */}
                  <div className="grid grid-cols-2 gap-2.5">
                    <label className="cursor-pointer rounded-2xl border border-dashed border-stone-300 p-2.5 flex items-center gap-2.5 hover:bg-stone-50">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleLogoUpload}
                        className="hidden"
                      />
                      <div className="w-11 h-11 rounded-xl bg-stone-100 border border-stone-200 overflow-hidden flex items-center justify-center shrink-0">
                        {draft.logo_url ? (
                          <img src={draft.logo_url} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <Upload className="w-4 h-4 text-stone-400" />
                        )}
                      </div>
                      <div className="min-w-0 text-xs">
                        <div className="font-bold text-stone-800 truncate">
                          {uploadingLogo
                            ? isAr
                              ? 'جاري الرفع...'
                              : 'Uploading...'
                            : isAr
                              ? 'الشعار'
                              : 'Logo'}
                        </div>
                        <div className="text-[10px] text-stone-500">
                          {isAr ? 'اختياري' : 'Optional'}
                        </div>
                      </div>
                    </label>

                    <label className="cursor-pointer rounded-2xl border border-dashed border-stone-300 p-2.5 flex items-center gap-2.5 hover:bg-stone-50">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleCoverUpload}
                        className="hidden"
                      />
                      <div className="w-11 h-11 rounded-xl bg-stone-100 border border-stone-200 overflow-hidden flex items-center justify-center shrink-0">
                        {sfConfig.cover_url ? (
                          <img
                            src={sfConfig.cover_url}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Upload className="w-4 h-4 text-stone-400" />
                        )}
                      </div>
                      <div className="min-w-0 text-xs">
                        <div className="font-bold text-stone-800 truncate">
                          {uploadingCover
                            ? isAr
                              ? 'جاري الرفع...'
                              : 'Uploading...'
                            : isAr
                              ? 'صورة الغلاف'
                              : 'Cover Photo'}
                        </div>
                        <div className="text-[10px] text-stone-500">
                          {isAr ? 'اختياري' : 'Optional'}
                        </div>
                      </div>
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="text-[11px] font-bold text-stone-600 block mb-1">
                        {isAr ? 'اسم المتجر بالعربي *' : 'Shop Name (Arabic) *'}
                      </label>
                      <input
                        value={draft.name_ar}
                        onChange={(e) =>
                          updateContinuous((prev) => ({ ...prev, name_ar: e.target.value }))
                        }
                        placeholder={isAr ? 'مثال: دار الورد' : 'e.g. دار الورد'}
                        className="w-full rounded-xl border border-stone-300 px-3 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-stone-600 block mb-1">
                        {isAr ? 'الاسم بالإنجليزي' : 'Shop Name (English)'}
                      </label>
                      <input
                        value={draft.name_en}
                        onChange={(e) =>
                          updateContinuous((prev) => ({ ...prev, name_en: e.target.value }))
                        }
                        placeholder="e.g. Maison des Fleurs"
                        className="w-full rounded-xl border border-stone-300 px-3 py-2.5 text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="text-[11px] font-bold text-stone-600 block mb-1">
                        {isAr ? 'نبذة قصيرة (عربي)' : 'Short Tagline (Arabic)'}
                      </label>
                      <input
                        value={draft.tagline_ar}
                        onChange={(e) =>
                          updateContinuous((prev) => ({ ...prev, tagline_ar: e.target.value }))
                        }
                        placeholder={isAr ? 'تنسيق زهور طبيعية فاخرة' : 'Arabic tagline'}
                        className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-stone-600 block mb-1">
                        {isAr ? 'نبذة قصيرة (إنجليزي)' : 'Short Tagline (English)'}
                      </label>
                      <input
                        value={draft.tagline_en}
                        onChange={(e) =>
                          updateContinuous((prev) => ({ ...prev, tagline_en: e.target.value }))
                        }
                        placeholder="Artisanal blooms & same-day delivery"
                        className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-stone-600 block mb-1">
                      {isAr ? 'رقم الواتساب لاستقبال الطلبات' : 'WhatsApp Number'}
                    </label>
                    <input
                      value={draft.whatsapp_number}
                      onChange={(e) =>
                        updateContinuous((prev) => ({ ...prev, whatsapp_number: e.target.value }))
                      }
                      placeholder="966500000000"
                      dir="ltr"
                      className="w-full rounded-xl border border-stone-300 px-3 py-2.5 text-sm font-mono"
                    />
                  </div>

                  <button
                    type="button"
                    disabled={!draft.name_ar.trim()}
                    onClick={() => {
                      setOnboardStep(2);
                      scrollToSection('header');
                    }}
                    className="w-full min-h-[46px] rounded-2xl bg-stone-900 text-white font-bold text-sm disabled:opacity-40"
                  >
                    {isAr ? 'التالي: المظهر والتصميم' : 'Next: Look & Feel'}
                  </button>
                </div>
              )}

              {onboardStep === 2 && (
                <div className="space-y-4">
                  <div>
                    <p className="text-xs font-bold text-stone-700 mb-2">
                      {isAr ? '1. الثيم اللوني' : '1. Color Theme'}
                    </p>
                    <ThemePicker
                      value={draft.theme}
                      onChange={(id) => updateDiscrete((prev) => ({ ...prev, theme: id }))}
                      lang={lang}
                    />
                  </div>

                  <div>
                    <p className="text-xs font-bold text-stone-700 mb-2">
                      {isAr ? '2. تصميم ترويسة المتجر' : '2. Store Header Layout'}
                    </p>
                    <HeaderLayoutPicker
                      value={draft.hero_style}
                      onChange={(id) => {
                        updateDiscrete((prev) => ({ ...prev, hero_style: id }));
                        scrollToSection('header');
                      }}
                      lang={lang}
                    />
                  </div>

                  {/* Collapsed Disclosure by Default for Ready Today Display Style */}
                  <div className="rounded-2xl border border-stone-200 overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setShowMotionDisclosure((v) => !v)}
                      className="w-full px-3.5 py-2.5 bg-stone-50 flex items-center justify-between text-xs font-bold text-stone-700"
                    >
                      <span>
                        {isAr
                          ? 'اختياري: نمط عرض "جاهز اليوم"'
                          : 'Optional: Ready Today Display Style'}
                      </span>
                      {showMotionDisclosure ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>
                    {showMotionDisclosure && (
                      <div className="p-3 bg-white border-t border-stone-100">
                        <MotionStylePicker
                          value={draft.motion_style}
                          onChange={(id) => {
                            updateDiscrete((prev) => ({ ...prev, motion_style: id }));
                            scrollToSection('ready_today');
                          }}
                          lang={lang}
                        />
                      </div>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setOnboardStep(1)}
                      className="px-4 min-h-[46px] rounded-2xl bg-stone-100 text-stone-800 font-bold text-xs"
                    >
                      {isAr ? 'السابق' : 'Back'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setOnboardStep(3)}
                      className="flex-1 min-h-[46px] rounded-2xl bg-stone-900 text-white font-bold text-sm"
                    >
                      {isAr ? 'التالي: رابط الإطلاق' : 'Next: Launch Kit'}
                    </button>
                  </div>
                </div>
              )}

              {onboardStep === 3 && (
                <div className="space-y-4">
                  {/* Launch Kit Card */}
                  <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 flex flex-col sm:flex-row items-center gap-4">
                    <img
                      src={qrUrl}
                      alt="Store QR Code"
                      className="w-28 h-28 rounded-xl border border-stone-200 bg-white p-1.5 shrink-0"
                    />
                    <div className="flex-1 min-w-0 space-y-2 text-center sm:text-start w-full">
                      <div className="text-xs font-bold text-stone-800">
                        {isAr ? 'رابط متجرك المباشر' : 'Your Live Store Link'}
                      </div>
                      <div className="text-xs text-emerald-800 font-mono break-all bg-white px-2.5 py-1.5 rounded-lg border border-stone-200">
                        {liveUrl}
                      </div>
                      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                        <button
                          type="button"
                          onClick={() => copyText('liveUrl', liveUrl)}
                          className="px-3 py-1.5 rounded-xl bg-white border border-stone-300 text-xs font-bold flex items-center gap-1.5"
                        >
                          {copiedKey === 'liveUrl' ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                          <span>{isAr ? 'نسخ الرابط' : 'Copy Link'}</span>
                        </button>
                        <a
                          href={qrUrl}
                          download={`${shop.slug}-qr.png`}
                          target="_blank"
                          rel="noreferrer"
                          className="px-3 py-1.5 rounded-xl bg-white border border-stone-300 text-xs font-bold flex items-center gap-1.5"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>{isAr ? 'تحميل QR' : 'QR Code'}</span>
                        </a>
                        <a
                          href={`https://wa.me/?text=${encodeURIComponent(greetingText)}`}
                          target="_blank"
                          rel="noreferrer"
                          className="px-3 py-1.5 rounded-xl bg-[#25D366] text-white text-xs font-bold flex items-center gap-1.5"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>{isAr ? 'مشاركة واتساب' : 'Share WhatsApp'}</span>
                        </a>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => copyText('greeting', greetingText)}
                    className="w-full min-h-[44px] rounded-xl border border-stone-300 text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-stone-50"
                  >
                    {copiedKey === 'greeting' ? (
                      <Check className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                    <span>
                      {isAr
                        ? 'نسخ رسالة الترحيب التلقائية للواتساب'
                        : 'Copy WhatsApp Auto-Greeting'}
                    </span>
                  </button>

                  {/* Optional Starter Sample Bouquets Toggle (default OFF) */}
                  {products.length === 0 && (
                    <label className="flex items-center justify-between gap-3 p-3.5 rounded-2xl border border-stone-200 bg-white cursor-pointer">
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-stone-900">
                          {isAr
                            ? 'إضافة 3 باقات تجريبية كنموذج أولي (اختياري)'
                            : 'Add 3 starter sample bouquets (optional)'}
                        </div>
                        <div className="text-[11px] text-stone-500">
                          {isAr
                            ? 'يمكنك تعديلها أو حذفها لاحقاً في أي وقت'
                            : 'Off by default — toggle on to preview & seed sample items'}
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={includeStarterBouquets}
                        onChange={(e) => setIncludeStarterBouquets(e.target.checked)}
                        className="w-5 h-5 accent-stone-900 shrink-0"
                      />
                    </label>
                  )}

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setOnboardStep(2)}
                      className="px-4 min-h-[48px] rounded-2xl bg-stone-100 text-stone-800 font-bold text-xs"
                    >
                      {isAr ? 'السابق' : 'Back'}
                    </button>
                    <button
                      type="button"
                      disabled={publishing}
                      onClick={handleLaunchStore}
                      className="flex-1 min-h-[48px] rounded-2xl bg-stone-900 text-white font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      {publishing && <Loader2 className="w-4 h-4 animate-spin" />}
                      <span>{isAr ? 'إطلاق المتجر' : 'Launch Store'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* ================================================= */
            /* FULL EDITOR MODE (5 TABS)                         */
            /* ================================================= */
            <div className="pb-6">
              {/* TAB 1: STYLE */}
              {activeTab === 'style' && (
                <div className="space-y-5">
                  <div>
                    <p className="text-xs font-bold text-stone-700 mb-2">
                      {isAr ? 'الثيم اللوني' : 'Color Theme'}
                    </p>
                    <ThemePicker
                      value={draft.theme}
                      onChange={(id) => updateDiscrete((prev) => ({ ...prev, theme: id }))}
                      lang={lang}
                    />
                  </div>

                  <div>
                    <p className="text-xs font-bold text-stone-700 mb-2">
                      {isAr ? 'تصميم ترويسة المتجر' : 'Store Header Layout'}
                    </p>
                    <HeaderLayoutPicker
                      value={draft.hero_style}
                      onChange={(id) => {
                        updateDiscrete((prev) => ({ ...prev, hero_style: id }));
                        scrollToSection('header');
                      }}
                      lang={lang}
                    />
                  </div>

                  <div>
                    <p className="text-xs font-bold text-stone-700 mb-2">
                      {isAr ? 'نمط عرض "جاهز اليوم"' : 'Ready Today Display Style'}
                    </p>
                    <MotionStylePicker
                      value={draft.motion_style}
                      onChange={(id) => {
                        updateDiscrete((prev) => ({ ...prev, motion_style: id }));
                        scrollToSection('ready_today');
                      }}
                      lang={lang}
                    />
                  </div>
                </div>
              )}

              {/* TAB 2: SECTIONS */}
              {activeTab === 'sections' && (
                <div className="space-y-2.5">
                  <p className="text-xs text-stone-500">
                    {isAr
                      ? 'رتّب أقسام متجرك أو أخفِها — اضغط على أي قسم في المتجر للتحديد المباشر.'
                      : 'Reorder or hide storefront sections — tap any section on the canvas to select it.'}
                  </p>

                  {/* Fixed Top: Header */}
                  <div className="p-3 rounded-2xl border border-stone-200 bg-stone-50 flex items-center justify-between">
                    <div>
                      <div className="text-xs font-bold text-stone-900">
                        {isAr ? 'ترويسة المتجر' : 'Store Header'}
                      </div>
                      <div className="text-[11px] text-stone-500">
                        {isAr ? 'ثابت في الأعلى' : 'Fixed at top'}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('style');
                        handleSelectSection('header');
                      }}
                      className="px-3 py-1.5 rounded-xl bg-white border border-stone-200 text-xs font-bold text-stone-800"
                    >
                      {isAr ? 'تعديل' : 'Edit'}
                    </button>
                  </div>

                  {/* Reorderable Middle Sections */}
                  {sfConfig.section_order.map((secId, idx) => {
                    const isHidden = hiddenSet.has(secId);
                    const title =
                      secId === 'ready_today'
                        ? isAr
                          ? sfConfig.ready_today_title_ar
                          : sfConfig.ready_today_title_en
                        : isAr
                          ? 'قائمة الباقات'
                          : 'Bouquet Menu';
                    return (
                      <div
                        key={secId}
                        onClick={() => handleSelectSection(secId)}
                        className={`p-3 rounded-2xl border flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                          selectedSection === secId
                            ? 'border-stone-900 bg-stone-50'
                            : 'border-stone-200 bg-white'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-stone-900 truncate">{title}</div>
                          <div className="text-[11px] text-stone-500">
                            {isHidden
                              ? isAr
                                ? 'مخفي عن العملاء'
                                : 'Hidden from customers'
                              : isAr
                                ? 'ظاهر في المتجر'
                                : 'Visible on storefront'}
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSectionAction('move_up', secId);
                            }}
                            aria-label="Move up"
                            className="w-9 h-9 rounded-xl border border-stone-200 flex items-center justify-center hover:bg-stone-100 disabled:opacity-30"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === sfConfig.section_order.length - 1}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSectionAction('move_down', secId);
                            }}
                            aria-label="Move down"
                            className="w-9 h-9 rounded-xl border border-stone-200 flex items-center justify-center hover:bg-stone-100 disabled:opacity-30"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSectionAction('toggle_hide', secId);
                            }}
                            aria-label={isHidden ? 'Show' : 'Hide'}
                            className={`h-9 px-2.5 rounded-xl border text-xs font-bold flex items-center gap-1 ${
                              isHidden
                                ? 'bg-stone-100 text-stone-600 border-stone-200'
                                : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            }`}
                          >
                            {isHidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>
                    );
                  })}

                  {/* Fixed Bottom: Sticky WhatsApp Bar */}
                  <div
                    onClick={() => handleSelectSection('whatsapp_bar')}
                    className={`p-3 rounded-2xl border flex items-center justify-between gap-2 cursor-pointer ${
                      selectedSection === 'whatsapp_bar'
                        ? 'border-stone-900 bg-stone-50'
                        : 'border-stone-200 bg-stone-50/70'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-bold text-stone-900">
                        {isAr ? 'شريط واتساب المثبت' : 'Sticky WhatsApp Bar'}
                      </div>
                      <div className="text-[11px] text-stone-500">
                        {isAr ? 'ثابت في الأسفل' : 'Fixed at bottom'}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSectionAction('toggle_hide', 'whatsapp_bar');
                      }}
                      className={`h-9 px-3 rounded-xl border text-xs font-bold flex items-center gap-1.5 ${
                        hiddenSet.has('whatsapp_bar')
                          ? 'bg-stone-100 text-stone-600 border-stone-200'
                          : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      }`}
                    >
                      {hiddenSet.has('whatsapp_bar') ? (
                        <>
                          <EyeOff className="w-3.5 h-3.5" />
                          <span>{isAr ? 'مخفي' : 'Hidden'}</span>
                        </>
                      ) : (
                        <>
                          <Eye className="w-3.5 h-3.5" />
                          <span>{isAr ? 'ظاهر' : 'Visible'}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}

              {/* TAB 3: READY TODAY */}
              {activeTab === 'ready_today' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 rounded-2xl border border-stone-200 bg-stone-50">
                    <div>
                      <div className="text-xs font-bold text-stone-900">
                        {isAr ? 'إظهار قسم "جاهز اليوم"' : 'Show Ready Today Section'}
                      </div>
                      <div className="text-[11px] text-stone-500">
                        {isAr ? 'إبراز الباقات الجاهزة للتسليم الفوري' : 'Highlight immediately available bouquets'}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleSectionAction('toggle_hide', 'ready_today')}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-bold ${
                        hiddenSet.has('ready_today')
                          ? 'bg-stone-200 text-stone-700'
                          : 'bg-emerald-700 text-white'
                      }`}
                    >
                      {hiddenSet.has('ready_today')
                        ? isAr
                          ? 'مخفي'
                          : 'Hidden'
                        : isAr
                          ? 'ظاهر'
                          : 'Visible'}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="text-[11px] font-bold text-stone-600 block mb-1">
                        {isAr ? 'عنوان القسم (عربي)' : 'Section Heading (Arabic)'}
                      </label>
                      <input
                        value={sfConfig.ready_today_title_ar}
                        onChange={(e) =>
                          updateContinuous((prev) => ({
                            ...prev,
                            storefront_config: {
                              ...prev.storefront_config,
                              ready_today_title_ar: e.target.value,
                            },
                          }))
                        }
                        className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-stone-600 block mb-1">
                        {isAr ? 'عنوان القسم (إنجليزي)' : 'Section Heading (English)'}
                      </label>
                      <input
                        value={sfConfig.ready_today_title_en}
                        onChange={(e) =>
                          updateContinuous((prev) => ({
                            ...prev,
                            storefront_config: {
                              ...prev.storefront_config,
                              ready_today_title_en: e.target.value,
                            },
                          }))
                        }
                        className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-bold text-stone-700 mb-2">
                      {isAr ? 'نمط العرض' : 'Display Style'}
                    </p>
                    <MotionStylePicker
                      value={draft.motion_style}
                      onChange={(id) => updateDiscrete((prev) => ({ ...prev, motion_style: id }))}
                      lang={lang}
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-xs font-bold text-stone-700">
                        {isAr ? 'اختر الباقات الجاهزة اليوم' : 'Tap bouquets ready today'}
                      </p>
                      <span className="text-[10px] text-stone-400">
                        {isAr ? 'تُحفظ تلقائياً' : 'Saves automatically'}
                      </span>
                    </div>

                    {products.length === 0 ? (
                      <div className="p-4 rounded-2xl border border-dashed border-stone-300 text-center space-y-2">
                        <p className="text-xs text-stone-500">
                          {isAr ? 'أضف باقاتك أولاً من تبويب القائمة.' : 'Add bouquets in the Menu tab first.'}
                        </p>
                        <button
                          type="button"
                          onClick={() => setActiveTab('menu')}
                          className="px-3.5 py-1.5 rounded-xl bg-stone-900 text-white text-xs font-bold inline-flex items-center gap-1"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>{isAr ? 'الانتقال للقائمة' : 'Go to Menu'}</span>
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {products.map((p) => {
                          const active = Boolean(p.is_ready_now);
                          const busy = togglingProductId === p.id;
                          return (
                            <button
                              key={p.id}
                              type="button"
                              disabled={busy}
                              onClick={() => handleToggleProductReadyToday(p)}
                              className={`min-h-[38px] px-3 py-1.5 rounded-full text-xs font-bold border flex items-center gap-1.5 transition-all ${
                                active
                                  ? 'bg-emerald-950 text-white border-emerald-950'
                                  : 'bg-white text-stone-700 border-stone-200 hover:border-stone-400'
                              }`}
                            >
                              {busy ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                              ) : active ? (
                                <Check className="w-3 h-3" />
                              ) : null}
                              <span>{isAr ? p.name_ar : p.name_en || p.name_ar}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 4: MENU (Relational Supabase Sync) */}
              {activeTab === 'menu' && (
                <div className="space-y-3">
                  <div className="px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-[11px] font-medium text-stone-600 flex items-center justify-between">
                    <span>
                      {isAr
                        ? 'تغييرات القائمة والتصنيفات تُحفظ تلقائياً وتظهر مباشرة في المتجر.'
                        : 'Menu changes save automatically and update the live preview immediately.'}
                    </span>
                  </div>
                  <MenuManager
                    mode="owner"
                    shopId={shop.id}
                    slug={shop.slug}
                    isPaused={draft.is_paused}
                    onPauseChange={(val) =>
                      updateDiscrete((prev) => ({ ...prev, is_paused: val }))
                    }
                    onMenuChange={handleMenuChange}
                    lang={lang}
                  />
                </div>
              )}

              {/* TAB 5: SHOP (All Existing Owner Settings Preserved) */}
              {activeTab === 'shop' && (
                <div className="space-y-5">
                  {/* Live Store Link & WhatsApp Order Preview */}
                  <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-stone-800">
                        {isAr ? 'رابط المتجر المباشر' : 'Live Store URL'}
                      </span>
                      <Link
                        to={`/${shop.slug}`}
                        target="_blank"
                        className="text-xs font-bold text-emerald-800 flex items-center gap-1 hover:underline"
                      >
                        <span>{isAr ? 'فتح المتجر' : 'Open Live'}</span>
                        <ExternalLink className="w-3 h-3" />
                      </Link>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        readOnly
                        value={liveUrl}
                        dir="ltr"
                        className="flex-1 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-mono"
                      />
                      <button
                        type="button"
                        onClick={() => copyText('shopLive', liveUrl)}
                        className="min-h-[38px] px-3 rounded-xl bg-stone-900 text-white text-xs font-bold flex items-center gap-1"
                      >
                        {copiedKey === 'shopLive' ? (
                          <Check className="w-3.5 h-3.5" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        <span>{isAr ? 'نسخ' : 'Copy'}</span>
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleOrderPreview(displayBouquets[0] || null)}
                      className="w-full min-h-[42px] rounded-xl bg-[#25D366] hover:bg-[#20BD5A] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>
                        {isAr ? 'معاينة رسالة طلب الواتساب' : 'Preview WhatsApp Order'}
                      </span>
                    </button>
                  </div>

                  {/* Logo & Cover Uploads */}
                  <div className="grid grid-cols-2 gap-2.5">
                    <label className="cursor-pointer rounded-2xl border border-dashed border-stone-300 p-2.5 flex items-center gap-2.5 hover:bg-stone-50">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleLogoUpload}
                        className="hidden"
                      />
                      <div className="w-11 h-11 rounded-xl bg-stone-100 border border-stone-200 overflow-hidden flex items-center justify-center shrink-0">
                        {draft.logo_url ? (
                          <img src={draft.logo_url} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <Upload className="w-4 h-4 text-stone-400" />
                        )}
                      </div>
                      <div className="text-xs font-bold text-stone-800 truncate">
                        {uploadingLogo
                          ? isAr
                            ? 'جاري الرفع...'
                            : 'Uploading...'
                          : isAr
                            ? 'تغيير الشعار'
                            : 'Change Logo'}
                      </div>
                    </label>

                    <label className="cursor-pointer rounded-2xl border border-dashed border-stone-300 p-2.5 flex items-center gap-2.5 hover:bg-stone-50">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleCoverUpload}
                        className="hidden"
                      />
                      <div className="w-11 h-11 rounded-xl bg-stone-100 border border-stone-200 overflow-hidden flex items-center justify-center shrink-0">
                        {sfConfig.cover_url ? (
                          <img
                            src={sfConfig.cover_url}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Upload className="w-4 h-4 text-stone-400" />
                        )}
                      </div>
                      <div className="text-xs font-bold text-stone-800 truncate">
                        {uploadingCover
                          ? isAr
                            ? 'جاري الرفع...'
                            : 'Uploading...'
                          : isAr
                            ? 'صورة الغلاف'
                            : 'Cover Photo'}
                      </div>
                    </label>
                  </div>

                  {/* Shop Profile Fields */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-bold text-stone-600 block mb-1">
                        {isAr ? 'اسم المتجر بالعربي *' : 'Arabic Name *'}
                      </label>
                      <input
                        value={draft.name_ar}
                        onChange={(e) =>
                          updateContinuous((prev) => ({ ...prev, name_ar: e.target.value }))
                        }
                        className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-stone-600 block mb-1">
                        {isAr ? 'الاسم بالإنجليزي' : 'English Name'}
                      </label>
                      <input
                        value={draft.name_en}
                        onChange={(e) =>
                          updateContinuous((prev) => ({ ...prev, name_en: e.target.value }))
                        }
                        className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-stone-600 block mb-1">
                        {isAr ? 'نبذة قصيرة (عربي)' : 'Tagline (Arabic)'}
                      </label>
                      <input
                        value={draft.tagline_ar}
                        onChange={(e) =>
                          updateContinuous((prev) => ({ ...prev, tagline_ar: e.target.value }))
                        }
                        className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-stone-600 block mb-1">
                        {isAr ? 'نبذة قصيرة (إنجليزي)' : 'Tagline (English)'}
                      </label>
                      <input
                        value={draft.tagline_en}
                        onChange={(e) =>
                          updateContinuous((prev) => ({ ...prev, tagline_en: e.target.value }))
                        }
                        className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-stone-600 block mb-1">
                        {isAr ? 'رقم الواتساب' : 'WhatsApp Number'}
                      </label>
                      <input
                        value={draft.whatsapp_number}
                        onChange={(e) =>
                          updateContinuous((prev) => ({ ...prev, whatsapp_number: e.target.value }))
                        }
                        dir="ltr"
                        className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-stone-600 block mb-1">
                        {isAr ? 'المدينة' : 'City'}
                      </label>
                      <input
                        value={draft.city}
                        onChange={(e) =>
                          updateContinuous((prev) => ({ ...prev, city: e.target.value }))
                        }
                        className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-stone-600 block mb-1">
                        {isAr ? 'وقت التجهيز' : 'Prep Time'}
                      </label>
                      <input
                        value={draft.prep_time_text}
                        onChange={(e) =>
                          updateContinuous((prev) => ({ ...prev, prep_time_text: e.target.value }))
                        }
                        placeholder={isAr ? 'مثال: 30 دقيقة' : 'e.g. 30 mins'}
                        className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-stone-600 block mb-1">
                        {isAr ? 'ملاحظة التوصيل' : 'Delivery Note'}
                      </label>
                      <input
                        value={draft.delivery_note}
                        onChange={(e) =>
                          updateContinuous((prev) => ({ ...prev, delivery_note: e.target.value }))
                        }
                        placeholder={isAr ? 'توصيل خلال ساعتين' : 'Same-day delivery'}
                        className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-stone-600 block mb-1">
                        {isAr ? 'ساعات العمل' : 'Working Hours'}
                      </label>
                      <input
                        value={draft.working_hours}
                        onChange={(e) =>
                          updateContinuous((prev) => ({ ...prev, working_hours: e.target.value }))
                        }
                        placeholder={isAr ? '9 ص - 11 م' : '9 AM - 11 PM'}
                        className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-stone-600 block mb-1">
                        {isAr ? 'رابط خرائط قوقل' : 'Google Maps URL'}
                      </label>
                      <input
                        value={draft.maps_url}
                        onChange={(e) =>
                          updateContinuous((prev) => ({ ...prev, maps_url: e.target.value }))
                        }
                        placeholder="https://maps.app.goo.gl/..."
                        dir="ltr"
                        className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="text-[11px] font-bold text-stone-600 block mb-1">
                        {isAr ? 'رابط انستغرام' : 'Instagram URL'}
                      </label>
                      <input
                        value={draft.instagram_url}
                        onChange={(e) =>
                          updateContinuous((prev) => ({ ...prev, instagram_url: e.target.value }))
                        }
                        placeholder="https://instagram.com/yourshop"
                        dir="ltr"
                        className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                      />
                    </div>
                  </div>

                  {/* Operational Toggles */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <label className="flex items-center justify-between p-3 rounded-2xl border border-stone-200 bg-white cursor-pointer">
                      <span className="text-xs font-bold text-stone-800">
                        {isAr ? 'وضع الانشغال (مؤقت)' : 'Busy Mode (Paused)'}
                      </span>
                      <input
                        type="checkbox"
                        checked={draft.is_paused}
                        onChange={(e) =>
                          updateDiscrete((prev) => ({ ...prev, is_paused: e.target.checked }))
                        }
                        className="w-4 h-4 accent-stone-900"
                      />
                    </label>

                    <label className="flex items-center justify-between p-3 rounded-2xl border border-stone-200 bg-white cursor-pointer">
                      <span className="text-xs font-bold text-stone-800">
                        {isAr ? 'تفعيل الطابعة الحرارية' : 'Thermal Printer'}
                      </span>
                      <input
                        type="checkbox"
                        checked={draft.enable_thermal_printer}
                        onChange={(e) =>
                          updateDiscrete((prev) => ({
                            ...prev,
                            enable_thermal_printer: e.target.checked,
                          }))
                        }
                        className="w-4 h-4 accent-stone-900"
                      />
                    </label>
                  </div>

                  {/* Cashier Portal & PIN */}
                  <div className="p-4 rounded-2xl border border-stone-200 bg-stone-50 space-y-3">
                    <div className="flex items-center gap-2 text-xs font-bold text-stone-900">
                      <KeyRound className="w-4 h-4" />
                      <span>{isAr ? 'بوابة الكاشير والرمز (PIN)' : 'Cashier Portal & Staff PIN'}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        readOnly
                        value={cashierUrl}
                        dir="ltr"
                        className="flex-1 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-mono"
                      />
                      <button
                        type="button"
                        onClick={() => copyText('cashier', cashierUrl)}
                        className="px-3 py-2 rounded-xl bg-stone-900 text-white text-xs font-bold flex items-center gap-1"
                      >
                        {copiedKey === 'cashier' ? (
                          <Check className="w-3.5 h-3.5" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        <span>{isAr ? 'نسخ' : 'Copy'}</span>
                      </button>
                    </div>
                    <form onSubmit={handleSetPin} className="flex items-center gap-2">
                      <input
                        type="password"
                        inputMode="numeric"
                        minLength={4}
                        required
                        value={newPin}
                        onChange={(e) => setNewPin(e.target.value)}
                        placeholder={isAr ? 'رمز جديد (4-6 أرقام)' : 'New 4-6 digit PIN'}
                        className="flex-1 rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                      />
                      <button
                        type="submit"
                        disabled={savingPin}
                        className="px-3.5 py-2 rounded-xl bg-stone-900 text-white text-xs font-bold disabled:opacity-50"
                      >
                        {savingPin
                          ? isAr
                            ? 'حفظ...'
                            : 'Saving...'
                          : isAr
                            ? 'تحديث الرمز'
                            : 'Update PIN'}
                      </button>
                    </form>
                  </div>

                  {/* Monthly Overview & Subscription */}
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="p-3.5 rounded-2xl border border-stone-200 bg-white">
                      <div className="text-[11px] text-stone-500">
                        {isAr ? 'طلبات واتساب هذا الشهر' : 'Monthly WhatsApp Orders'}
                      </div>
                      <div className="text-xl font-bold text-stone-900 mt-0.5">
                        {monthStats.count}
                      </div>
                    </div>
                    <div className="p-3.5 rounded-2xl border border-stone-200 bg-white">
                      <div className="text-[11px] text-stone-500">
                        {isAr ? 'القيمة التقديرية (ر.س)' : 'Estimated Value (SAR)'}
                      </div>
                      <div className="text-xl font-bold text-emerald-900 mt-0.5">
                        {monthStats.totalSar.toLocaleString()}
                      </div>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-2xl border border-stone-200 bg-white flex items-center justify-between gap-2 text-xs">
                    <div>
                      <span className="text-stone-500">
                        {isAr ? 'حالة الاشتراك: ' : 'Plan Status: '}
                      </span>
                      <span className="font-bold text-emerald-800">{shop.status}</span>
                      {shop.paid_until && (
                        <span className="text-stone-400 ms-2">
                          ({new Date(shop.paid_until).toLocaleDateString(isAr ? 'ar-SA' : 'en-US')})
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="px-3 py-1.5 rounded-xl bg-stone-100 text-stone-700 hover:bg-rose-50 hover:text-rose-700 font-bold flex items-center gap-1.5 transition-colors"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>{isAr ? 'خروج' : 'Sign Out'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </CalmCanvasDock>
      )}

      {/* WHATSAPP ORDER PREVIEW MODAL */}
      <WhatsAppOrderPreviewModal
        isOpen={waPreviewOpen}
        onClose={() => setWaPreviewOpen(false)}
        messageText={waPreviewMessage}
        phoneNumber={draft.whatsapp_number}
        shopName={isAr ? draft.name_ar || shop.name_ar : draft.name_en || draft.name_ar || shop.name_ar}
        lang={lang}
      />
    </div>
  );
}
