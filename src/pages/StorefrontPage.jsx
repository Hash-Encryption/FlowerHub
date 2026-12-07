import React, { useState, useEffect, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { Loader2, PauseCircle, Globe } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { loadThemeFonts } from '../lib/fonts';
import { useLang } from '../lib/i18n';
import { THEME_TOKENS } from '../data/mockData';
import { generateWhatsAppMessage } from '../utils/translations';
import ShopHeader from '../components/ShopHeader';
import OccasionStories from '../components/OccasionStories';
import CoolerSpecialsCarousel from '../components/CoolerSpecialsCarousel';
import CustomOrderBanner from '../components/CustomOrderBanner';
import StickyFilterBar from '../components/StickyFilterBar';
import ProductCard from '../components/ProductCard';
import ProductConfiguratorDrawer from '../components/ProductConfiguratorDrawer';
import CustomOrderDrawer from '../components/CustomOrderDrawer';
import CartDrawer from '../components/CartDrawer';

const FALLBACK_IMG =
  'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?auto=format&fit=crop&w=800&q=80';

export default function StorefrontPage() {
  const { slug } = useParams();
  const { lang, isAr, toggleLang } = useLang();

  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [shop, setShop] = useState(null);
  const [categories, setCategories] = useState([]);
  const [rawProducts, setRawProducts] = useState([]);

  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedType, setSelectedType] = useState('all');
  const [selectedBudget, setSelectedBudget] = useState('all');

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isProductDrawerOpen, setIsProductDrawerOpen] = useState(false);
  const [isCustomDrawerOpen, setIsCustomDrawerOpen] = useState(false);
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);
  const [bagItems, setBagItems] = useState([]);
  const [toastMessage, setToastMessage] = useState(null);

  useEffect(() => {
    document.documentElement.setAttribute('dir', isAr ? 'rtl' : 'ltr');
    document.documentElement.setAttribute('lang', lang);
  }, [lang, isAr]);

  useEffect(() => {
    let active = true;
    async function fetchStore() {
      setLoading(true);
      setNotFound(false);
      try {
        const { data: shopData, error: shopErr } = await supabase
          .from('public_shops')
          .select('*')
          .eq('slug', slug)
          .maybeSingle();

        if (shopErr) throw shopErr;
        if (!shopData) {
          if (active) setNotFound(true);
          return;
        }

        if (active) {
          setShop(shopData);
          loadThemeFonts(shopData.theme || 'botanical');
          document.title = shopData.name_en
            ? `${shopData.name_ar} • ${shopData.name_en}`
            : shopData.name_ar;
        }

        const [{ data: cats }, { data: prods }] = await Promise.all([
          supabase
            .from('categories')
            .select('*')
            .eq('shop_id', shopData.id)
            .eq('is_visible', true)
            .order('sort_order', { ascending: true }),
          supabase
            .from('products')
            .select('*')
            .eq('shop_id', shopData.id)
            .eq('is_available', true)
            .order('created_at', { ascending: false }),
        ]);

        if (active) {
          setCategories(cats || []);
          setRawProducts(prods || []);
        }
      } catch {
        if (active) setNotFound(true);
      } finally {
        if (active) setLoading(false);
      }
    }
    fetchStore();
    return () => {
      active = false;
    };
  }, [slug]);

  const themeTokens = THEME_TOKENS[shop?.theme] || THEME_TOKENS.botanical;

  const shopConfig = useMemo(() => {
    if (!shop) return null;
    return {
      shopNameAr: shop.name_ar,
      shopNameEn: shop.name_en || shop.name_ar,
      taglineAr: shop.tagline_ar || '',
      taglineEn: shop.tagline_en || '',
      phone: (shop.whatsapp_number || shop.whatsapp || shop.phone || '').replace(/\D/g, ''),
      status: shop.is_paused ? 'busy_60m' : 'open_20m',
      theme: shop.theme || 'botanical',
      heroStyle: shop.hero_style || 'qlub',
      specialsStyle: shop.motion_style || shop.specials_style || 'marquee',
      logoUrl: shop.logo_url || '',
      city: shop.city || '',
      deliveryNote: shop.delivery_note || '',
      prepTimeText: shop.prep_time_text || '',
      mapsUrl: shop.maps_url || '',
      instagramUrl: shop.instagram_url || '',
    };
  }, [shop]);

  const occasions = useMemo(
    () =>
      categories.map((c) => ({
        id: c.id,
        nameAr: c.name_ar,
        nameEn: c.name_en || c.name_ar,
        image: c.image_url || FALLBACK_IMG,
        isStory: true,
      })),
    [categories]
  );

  const products = useMemo(
    () =>
      rawProducts.map((p) => ({
        id: p.id,
        category: p.category_id,
        productType: p.product_type || 'bouquet',
        type: 'standard',
        titleAr: p.name_ar,
        titleEn: p.name_en || p.name_ar,
        descAr: p.description_ar || '',
        descEn: p.description_en || p.description_ar || '',
        price: Number(p.price),
        image: p.image_url || FALLBACK_IMG,
        isReadyNow: Boolean(p.is_ready_now),
        isOneTimeSpecial: false,
        isSoldOut: p.is_available === false,
      })),
    [rawProducts]
  );

  const formats = useMemo(
    () => [
      { id: 'bouquet', nameAr: 'باقة يد', nameEn: 'Hand Bouquet' },
      { id: 'box', nameAr: 'بوكس', nameEn: 'Box' },
      { id: 'vase', nameAr: 'فازة', nameEn: 'Vase' },
      { id: 'stand', nameAr: 'ستاند', nameEn: 'Stand' },
    ],
    []
  );

  const filteredProducts = products.filter((product) => {
    if (selectedCategory !== 'all') {
      if (selectedCategory === 'specials') {
        if (!product.isReadyNow) return false;
      } else if (product.category !== selectedCategory) {
        return false;
      }
    }
    if (selectedType !== 'all' && product.productType !== selectedType) return false;
    if (selectedBudget === 'under_150' && product.price >= 150) return false;
    if (selectedBudget === '150_250' && (product.price < 150 || product.price > 250)) return false;
    if (selectedBudget === 'over_250' && product.price <= 250) return false;
    return true;
  });

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const logAndOpenWhatsApp = async (text, items, estimatedTotal) => {
    try {
      confetti({ particleCount: 35, spread: 50, origin: { y: 0.85 } });
    } catch {
      // safe fallback
    }

    // Silent log to order_intents before opening wa.me
    if (shop?.id) {
      supabase
        .from('order_intents')
        .insert({
          shop_id: shop.id,
          estimated_total: estimatedTotal || 0,
          items_summary: items || [],
        })
        .then(() => {})
        .catch(() => {});
    }

    const phone = shopConfig?.phone || '';
    const waUrl = phone
      ? `https://wa.me/${phone}?text=${encodeURIComponent(text)}`
      : `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  const handleDirectWhatsAppCheckout = (configuredItem) => {
    setIsProductDrawerOpen(false);
    const text = generateWhatsAppMessage({
      lang,
      items: [configuredItem],
      handover: configuredItem.handover,
      trustPhoto: configuredItem.trustPhoto,
      orderId: String(Date.now()).slice(-4),
    });
    logAndOpenWhatsApp(
      text,
      [{ name: configuredItem.titleAr, price: configuredItem.price, qty: configuredItem.quantity || 1 }],
      configuredItem.price * (configuredItem.quantity || 1)
    );
  };

  const handleBagCheckout = () => {
    setIsCartDrawerOpen(false);
    const handover = bagItems[0]?.handover || { type: 'gift' };
    const total = bagItems.reduce((s, i) => s + i.price * (i.quantity || 1), 0);
    const text = generateWhatsAppMessage({
      lang,
      items: bagItems,
      handover,
      trustPhoto: true,
      orderId: String(Date.now()).slice(-4),
    });
    logAndOpenWhatsApp(
      text,
      bagItems.map((i) => ({ name: i.titleAr, price: i.price, qty: i.quantity || 1 })),
      total
    );
  };

  const handleCustomOrderSubmit = (customOrderData, handoverData) => {
    setIsCustomDrawerOpen(false);
    const text = generateWhatsAppMessage({
      lang,
      customOrder: customOrderData,
      handover: handoverData,
      trustPhoto: true,
      orderId: String(Date.now()).slice(-4),
    });
    logAndOpenWhatsApp(
      text,
      [{ name: 'Custom Bouquet', price: Number(customOrderData?.budget || 0), qty: 1 }],
      Number(customOrderData?.budget || 0)
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center">
        <Loader2 className="w-7 h-7 animate-spin text-emerald-950" />
      </div>
    );
  }

  if (notFound || !shop) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center p-6 text-center">
        <div className="max-w-sm space-y-2">
          <div className="text-3xl">🌸</div>
          <h1 className="text-lg font-bold text-stone-900">
            {isAr ? 'المتجر غير موجود' : 'Store not found'}
          </h1>
          <p className="text-xs text-stone-500">
            {isAr ? 'تأكد من صحة رابط المتجر وحاول مرة أخرى.' : 'Please check the store link and try again.'}
          </p>
        </div>
      </div>
    );
  }

  if (shop.status === 'suspended') {
    return (
      <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center p-6 text-center">
        <div className="max-w-sm rounded-3xl bg-white border border-stone-200 p-6 shadow-sm space-y-2">
          <div className="text-2xl">⏸️</div>
          <h1 className="text-base font-bold text-stone-900">{shop.name_ar}</h1>
          <p className="text-xs text-stone-500">
            {isAr
              ? 'هذا المتجر متوقف مؤقتاً عن استقبال الطلبات في الوقت الحالي.'
              : 'This store is temporarily unavailable.'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${themeTokens.pageBg} flex flex-col items-center`}>
      <div
        className={`w-full max-w-[480px] ${themeTokens.pageBg} min-h-screen shadow-2xl flex flex-col relative pb-28`}
      >
        {/* Subtle Language Switch */}
        <button
          onClick={toggleLang}
          className={`absolute top-3 end-3 z-30 px-2.5 py-1 rounded-full text-[11px] font-bold flex items-center gap-1 border backdrop-blur-md ${
            themeTokens.isDark
              ? 'bg-black/50 text-white border-white/20'
              : 'bg-white/85 text-stone-800 border-stone-200'
          }`}
        >
          <Globe className="w-3 h-3" />
          <span>{isAr ? 'EN' : 'عربي'}</span>
        </button>

        {shop.is_paused && (
          <div className="bg-amber-50 border-b border-amber-200 px-4 py-2.5 flex items-center justify-center gap-2 text-amber-900 text-xs font-bold">
            <PauseCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              {isAr
                ? 'المتجر مشغول حالياً • قد يستغرق التجهيز وقتاً إضافياً'
                : 'Store is currently busy • Prep times may be longer'}
            </span>
          </div>
        )}

        <ShopHeader
          heroStyle={shopConfig.heroStyle}
          lang={lang}
          shopConfig={shopConfig}
          themeTokens={themeTokens}
        />

        <OccasionStories
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          lang={lang}
          occasions={occasions}
          themeTokens={themeTokens}
        />

        <CoolerSpecialsCarousel
          onSelectProduct={(p) => {
            setSelectedProduct(p);
            setIsProductDrawerOpen(true);
          }}
          lang={lang}
          themeTokens={themeTokens}
          specialsStyle={shopConfig.specialsStyle}
          products={products}
        />

        <CustomOrderBanner
          onOpenCustomDrawer={() => setIsCustomDrawerOpen(true)}
          lang={lang}
          themeTokens={themeTokens}
        />

        <StickyFilterBar
          selectedType={selectedType}
          onSelectType={setSelectedType}
          selectedBudget={selectedBudget}
          onSelectBudget={setSelectedBudget}
          itemsCount={filteredProducts.length}
          lang={lang}
          formats={formats}
          themeTokens={themeTokens}
        />

        <main className="px-4 py-3 flex-1">
          {products.length === 0 ? (
            <div className={`py-14 text-center rounded-2xl border p-6 my-4 space-y-3 ${themeTokens.cardBg}`}>
              <p className={`text-sm font-semibold ${themeTokens.textMain}`}>
                {isAr
                  ? 'يتم تحديث الباقات حالياً — يمكنك الطلب مباشرة عبر واتساب'
                  : 'Catalog is being updated — order directly on WhatsApp'}
              </p>
              {shopConfig.phone && (
                <a
                  href={`https://wa.me/${shopConfig.phone}`}
                  target="_blank"
                  rel="noreferrer"
                  className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold ${themeTokens.primary}`}
                >
                  <span>{isAr ? 'اطلب عبر واتساب' : 'Order on WhatsApp'}</span>
                </a>
              )}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className={`py-16 text-center rounded-2xl border p-6 my-4 ${themeTokens.cardBg}`}>
              <p className={`text-sm font-medium ${themeTokens.textMuted}`}>
                {isAr ? 'لا توجد باقات مطابقة حالياً.' : 'No bouquets match this filter.'}
              </p>
              <button
                onClick={() => {
                  setSelectedCategory('all');
                  setSelectedType('all');
                  setSelectedBudget('all');
                }}
                className={`mt-3 px-4 py-1.5 rounded-full text-xs font-semibold ${themeTokens.primary}`}
              >
                {isAr ? 'عرض الكل' : 'Show All'}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isPortfolio={false}
                  onSelectProduct={(p) => {
                    setSelectedProduct(p);
                    setIsProductDrawerOpen(true);
                  }}
                  lang={lang}
                  themeTokens={themeTokens}
                />
              ))}
            </div>
          )}

          <footer className="mt-12 pt-6 pb-8 text-center space-y-2">
            <div className={`font-serif font-bold text-sm ${themeTokens.textMain}`}>
              {isAr ? shopConfig.shopNameAr : shopConfig.shopNameEn}
            </div>
            {(isAr ? shopConfig.taglineAr : shopConfig.taglineEn || shopConfig.taglineAr) && (
              <p className={`text-xs ${themeTokens.textMuted}`}>
                {isAr ? shopConfig.taglineAr : shopConfig.taglineEn || shopConfig.taglineAr}
              </p>
            )}
          </footer>
        </main>
      </div>

      <ProductConfiguratorDrawer
        product={selectedProduct}
        isOpen={isProductDrawerOpen}
        onClose={() => setIsProductDrawerOpen(false)}
        onAddToBag={(item) => {
          setBagItems((prev) => [...prev, item]);
          showToast(isAr ? 'تمت الإضافة للسلة' : 'Added to bag');
        }}
        onDirectWhatsApp={handleDirectWhatsAppCheckout}
        lang={lang}
        theme={themeTokens}
      />

      <CustomOrderDrawer
        isOpen={isCustomDrawerOpen}
        onClose={() => setIsCustomDrawerOpen(false)}
        onSubmitCustomOrder={handleCustomOrderSubmit}
        lang={lang}
        theme={themeTokens}
      />

      <CartDrawer
        items={bagItems}
        isOpen={isCartDrawerOpen}
        onOpen={() => setIsCartDrawerOpen(true)}
        onClose={() => setIsCartDrawerOpen(false)}
        onUpdateQuantity={(idx, qty) => {
          if (qty <= 0) {
            setBagItems((prev) => prev.filter((_, i) => i !== idx));
          } else {
            setBagItems((prev) => prev.map((it, i) => (i === idx ? { ...it, quantity: qty } : it)));
          }
        }}
        onRemoveItem={(idx) => setBagItems((prev) => prev.filter((_, i) => i !== idx))}
        onCheckout={handleBagCheckout}
        lang={lang}
        theme={themeTokens}
      />

      {toastMessage && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 bg-stone-900 text-white text-xs font-bold px-4 py-2.5 rounded-full shadow-xl">
          {toastMessage}
        </div>
      )}
    </div>
  );
}
