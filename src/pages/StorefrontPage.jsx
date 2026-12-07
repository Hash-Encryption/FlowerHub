import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { loadThemeFonts } from '../lib/fonts';
import { useLang } from '../lib/i18n';
import {
  buildBouquetWhatsAppMessage,
  sanitizeWhatsAppNumber,
} from '../lib/storefrontConfig';
import StorefrontView from '../components/StorefrontView';

export default function StorefrontPage() {
  const { slug } = useParams();
  const { lang, isAr, toggleLang } = useLang();

  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [shop, setShop] = useState(null);
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);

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
          loadThemeFonts(shopData.theme || 'botanical-olive');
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
          setProducts(prods || []);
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

  const handleOrderLogged = (order) => {
    if (!shop) return;
    try {
      confetti({ particleCount: 35, spread: 50, origin: { y: 0.85 } });
    } catch {
      // safe fallback
    }

    if (shop.id && order) {
      supabase
        .from('order_intents')
        .insert({
          shop_id: shop.id,
          estimated_total: Number(order.totalSar || 0),
          items_summary: (order.items || []).map((i) => ({
            name: i.titleAr || i.titleEn,
            price: Number(i.price_sar ?? i.price ?? 0),
            qty: Number(i.quantity || 1),
          })),
        })
        .then(() => {})
        .catch(() => {});
    }
  };

  const handleOrderClick = (bouquet) => {
    if (!shop) return;
    try {
      confetti({ particleCount: 35, spread: 50, origin: { y: 0.85 } });
    } catch {
      // safe fallback
    }

    const shopName = isAr ? shop.name_ar : shop.name_en || shop.name_ar;
    const message = bouquet
      ? buildBouquetWhatsAppMessage({ bouquet, shopName, lang })
      : isAr
        ? `السلام عليكم، أرغب بالاستفسار والطلب من ${shopName}.`
        : `Hello ${shopName}, I would like to place an order.`;

    if (shop.id) {
      const price = Number(bouquet?.price_sar ?? bouquet?.price ?? 0);
      supabase
        .from('order_intents')
        .insert({
          shop_id: shop.id,
          estimated_total: price,
          items_summary: bouquet
            ? [{ name: bouquet.titleAr || bouquet.name_ar, price, qty: 1 }]
            : [{ name: 'Direct WhatsApp Inquiry', price: 0, qty: 1 }],
        })
        .then(() => {})
        .catch(() => {});
    }

    const cleanPhone = sanitizeWhatsAppNumber(
      shop.whatsapp_number || shop.whatsapp || shop.phone || ''
    );
    const waUrl = cleanPhone
      ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`
      : `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8F7F4] flex items-center justify-center">
        <Loader2 className="w-7 h-7 animate-spin text-emerald-950" />
      </div>
    );
  }

  if (notFound || !shop) {
    return (
      <div className="min-h-screen bg-[#F8F7F4] flex items-center justify-center p-6 text-center">
        <div className="max-w-sm space-y-2">
          <div className="text-3xl">🌸</div>
          <h1 className="text-lg font-bold text-stone-900">
            {isAr ? 'المتجر غير موجود' : 'Store not found'}
          </h1>
          <p className="text-xs text-stone-500">
            {isAr
              ? 'تأكد من صحة رابط المتجر وحاول مرة أخرى.'
              : 'Please check the store link and try again.'}
          </p>
        </div>
      </div>
    );
  }

  if (shop.status === 'suspended') {
    return (
      <div className="min-h-screen bg-[#F8F7F4] flex items-center justify-center p-6 text-center">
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
    <StorefrontView
      config={shop}
      bouquets={products}
      categories={categories}
      lang={lang}
      mode="public"
      onOrderClick={handleOrderClick}
      onOrderLogged={handleOrderLogged}
      onToggleLang={toggleLang}
    />
  );
}
