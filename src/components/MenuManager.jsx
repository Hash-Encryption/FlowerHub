import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  Upload,
  Check,
  X,
  Clock,
  PauseCircle,
  PlayCircle,
  Loader2,
  Package,
  FolderOpen,
} from 'lucide-react';
import { supabase, uploadShopAsset } from '../lib/supabase';
import { compressToWebP } from '../lib/compressImage';

const PRODUCT_TYPES = [
  { id: 'bouquet', ar: 'باقة يد', en: 'Hand Bouquet' },
  { id: 'box', ar: 'بوكس', en: 'Box' },
  { id: 'vase', ar: 'فازة', en: 'Vase' },
  { id: 'stand', ar: 'ستاند', en: 'Stand' },
];

export default function MenuManager({
  mode = 'owner', // 'cashier' | 'owner'
  shopId,
  slug,
  pin,
  isPaused: initialPaused = false,
  onPauseChange,
  onMenuChange,
  lang = 'ar',
  showPauseBanner = true,
}) {
  const isAr = lang === 'ar';
  const [tab, setTab] = useState('products'); // 'products' | 'categories'
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [isPaused, setIsPaused] = useState(initialPaused);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');

  // Product modal state
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [prodForm, setProdForm] = useState({
    name_ar: '',
    name_en: '',
    description_ar: '',
    price: '',
    category_id: '',
    product_type: 'bouquet',
    image_url: '',
    is_available: true,
    is_ready_now: false,
  });
  const [uploadingImg, setUploadingImg] = useState(false);

  // Category modal / inline add state
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState(null);
  const [catForm, setCatForm] = useState({ name_ar: '', name_en: '', is_visible: true });

  const onPauseChangeRef = useRef(onPauseChange);
  const onMenuChangeRef = useRef(onMenuChange);
  useEffect(() => {
    onPauseChangeRef.current = onPauseChange;
    onMenuChangeRef.current = onMenuChange;
  }, [onPauseChange, onMenuChange]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      if (mode === 'cashier') {
        const { data, error: rpcErr } = await supabase.rpc('cashier_get_menu', {
          p_slug: slug,
          p_pin: pin,
        });
        if (rpcErr) throw rpcErr;
        setCategories(
          (data?.categories || []).slice().sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
        );
        setProducts(data?.products || []);
        if (typeof data?.is_paused === 'boolean') {
          setIsPaused(data.is_paused);
          onPauseChangeRef.current?.(data.is_paused);
        }
      } else {
        const [{ data: cats, error: cErr }, { data: prods, error: pErr }] = await Promise.all([
          supabase
            .from('categories')
            .select('*')
            .eq('shop_id', shopId)
            .order('sort_order', { ascending: true }),
          supabase
            .from('products')
            .select('*')
            .eq('shop_id', shopId)
            .order('created_at', { ascending: false }),
        ]);
        if (cErr) throw cErr;
        if (pErr) throw pErr;
        setCategories(cats || []);
        setProducts(prods || []);
      }
    } catch (err) {
      setError(err.message || (isAr ? 'تعذر تحميل القائمة' : 'Failed to load menu'));
    } finally {
      setLoading(false);
    }
  }, [mode, slug, pin, shopId, isAr]);

  useEffect(() => {
    if ((mode === 'cashier' && slug && pin) || (mode === 'owner' && shopId)) {
      loadData();
    } else {
      setLoading(false);
    }
  }, [mode, slug, pin, shopId, loadData]);

  useEffect(() => {
    setIsPaused(initialPaused);
  }, [initialPaused]);

  useEffect(() => {
    if (!loading) {
      onMenuChangeRef.current?.({ products, categories });
    }
  }, [products, categories, loading]);

  const handleTogglePause = async () => {
    const next = !isPaused;
    setBusyId('pause');
    try {
      if (mode === 'cashier') {
        const { error: err } = await supabase.rpc('cashier_toggle_pause', {
          p_slug: slug,
          p_pin: pin,
          p_is_paused: next,
        });
        if (err) throw err;
      } else {
        const { error: err } = await supabase
          .from('shops')
          .update({ is_paused: next })
          .eq('id', shopId);
        if (err) throw err;
      }
      setIsPaused(next);
      onPauseChange?.(next);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImg(true);
    setError('');
    try {
      const webp = await compressToWebP(file);
      let url = '';
      if (mode === 'cashier') {
        const fd = new FormData();
        fd.append('slug', slug);
        fd.append('pin', pin);
        fd.append('file', webp, 'product.webp');
        const res = await fetch('/api/cashier-upload', { method: 'POST', body: fd });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Upload failed');
        url = json.url;
      } else {
        url = await uploadShopAsset(shopId, 'products', webp);
      }
      setProdForm((prev) => ({ ...prev, image_url: url }));
    } catch (err) {
      setError(err.message || (isAr ? 'فشل رفع الصورة' : 'Image upload failed'));
    } finally {
      setUploadingImg(false);
    }
  };

  const openAddProduct = () => {
    setEditingProduct(null);
    setProdForm({
      name_ar: '',
      name_en: '',
      description_ar: '',
      price: '',
      category_id: categories[0]?.id || '',
      product_type: 'bouquet',
      image_url: '',
      is_available: true,
      is_ready_now: false,
    });
    setProductModalOpen(true);
  };

  const openEditProduct = (p) => {
    setEditingProduct(p);
    setProdForm({
      name_ar: p.name_ar || '',
      name_en: p.name_en || '',
      description_ar: p.description_ar || '',
      price: String(p.price ?? ''),
      category_id: p.category_id || '',
      product_type: p.product_type || 'bouquet',
      image_url: p.image_url || '',
      is_available: p.is_available !== false,
      is_ready_now: Boolean(p.is_ready_now),
    });
    setProductModalOpen(true);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (!prodForm.name_ar.trim() || !prodForm.price) return;
    setBusyId('save-prod');
    setError('');
    const payload = {
      name_ar: prodForm.name_ar.trim(),
      name_en: prodForm.name_en.trim() || prodForm.name_ar.trim(),
      description_ar: prodForm.description_ar.trim() || null,
      price: Number(prodForm.price),
      category_id: prodForm.category_id || null,
      product_type: prodForm.product_type || 'bouquet',
      image_url: prodForm.image_url || null,
      is_available: prodForm.is_available,
      is_ready_now: prodForm.is_ready_now,
    };

    try {
      if (mode === 'cashier') {
        const { error: err } = await supabase.rpc('cashier_upsert_product', {
          p_slug: slug,
          p_pin: pin,
          p_product: {
            id: editingProduct?.id || null,
            ...payload,
          },
        });
        if (err) throw err;
      } else if (editingProduct) {
        const { error: err } = await supabase
          .from('products')
          .update(payload)
          .eq('id', editingProduct.id);
        if (err) throw err;
      } else {
        const { error: err } = await supabase
          .from('products')
          .insert({ ...payload, shop_id: shopId });
        if (err) throw err;
      }
      setProductModalOpen(false);
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const quickToggleProduct = async (p, field) => {
    setBusyId(p.id + field);
    const nextVal = !p[field];
    try {
      if (mode === 'cashier') {
        const { error: err } = await supabase.rpc('cashier_upsert_product', {
          p_slug: slug,
          p_pin: pin,
          p_product: {
            id: p.id,
            category_id: p.category_id || null,
            name_ar: p.name_ar,
            name_en: p.name_en || p.name_ar,
            price: Number(p.price),
            image_url: p.image_url || null,
            is_available: field === 'is_available' ? nextVal : p.is_available !== false,
            is_ready_now: field === 'is_ready_now' ? nextVal : Boolean(p.is_ready_now),
            product_type: p.product_type || 'bouquet',
          },
        });
        if (err) throw err;
      } else {
        const { error: err } = await supabase
          .from('products')
          .update({ [field]: nextVal })
          .eq('id', p.id);
        if (err) throw err;
      }
      setProducts((prev) =>
        prev.map((item) => (item.id === p.id ? { ...item, [field]: nextVal } : item))
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteProduct = async (id) => {
    setBusyId(id);
    try {
      if (mode === 'cashier') {
        const { error: err } = await supabase.rpc('cashier_delete_product', {
          p_slug: slug,
          p_pin: pin,
          p_product_id: id,
        });
        if (err) throw err;
      } else {
        const { error: err } = await supabase.from('products').delete().eq('id', id);
        if (err) throw err;
      }
      setProducts((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  // Category handlers
  const openAddCategory = () => {
    setEditingCat(null);
    setCatForm({ name_ar: '', name_en: '', is_visible: true });
    setCatModalOpen(true);
  };

  const openEditCategory = (c) => {
    setEditingCat(c);
    setCatForm({
      name_ar: c.name_ar || '',
      name_en: c.name_en || '',
      is_visible: c.is_visible !== false,
    });
    setCatModalOpen(true);
  };

  const handleSaveCategory = async (e) => {
    e.preventDefault();
    if (!catForm.name_ar.trim()) return;
    setBusyId('save-cat');
    setError('');
    const payload = {
      name_ar: catForm.name_ar.trim(),
      name_en: catForm.name_en.trim() || catForm.name_ar.trim(),
      is_visible: catForm.is_visible,
      sort_order: editingCat ? editingCat.sort_order ?? 0 : categories.length,
    };
    try {
      if (mode === 'cashier') {
        const { error: err } = await supabase.rpc('cashier_upsert_category', {
          p_slug: slug,
          p_pin: pin,
          p_cat: {
            id: editingCat?.id || null,
            ...payload,
          },
        });
        if (err) throw err;
      } else if (editingCat) {
        const { error: err } = await supabase
          .from('categories')
          .update(payload)
          .eq('id', editingCat.id);
        if (err) throw err;
      } else {
        const { error: err } = await supabase
          .from('categories')
          .insert({ ...payload, shop_id: shopId });
        if (err) throw err;
      }
      setCatModalOpen(false);
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleCategoryVisible = async (c) => {
    const next = c.is_visible === false;
    setBusyId(c.id);
    try {
      if (mode === 'cashier') {
        const { error: err } = await supabase.rpc('cashier_upsert_category', {
          p_slug: slug,
          p_pin: pin,
          p_cat: {
            id: c.id,
            name_ar: c.name_ar,
            name_en: c.name_en || c.name_ar,
            sort_order: c.sort_order ?? 0,
            is_visible: next,
          },
        });
        if (err) throw err;
      } else {
        const { error: err } = await supabase
          .from('categories')
          .update({ is_visible: next })
          .eq('id', c.id);
        if (err) throw err;
      }
      setCategories((prev) =>
        prev.map((item) => (item.id === c.id ? { ...item, is_visible: next } : item))
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const handleReorderCategory = async (index, dir) => {
    const target = index + dir;
    if (target < 0 || target >= categories.length) return;
    const next = [...categories];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    const updated = next.map((c, idx) => ({ ...c, sort_order: idx }));
    setCategories(updated);

    try {
      await Promise.all(
        [updated[index], updated[target]].map((c) =>
          mode === 'cashier'
            ? supabase.rpc('cashier_upsert_category', {
                p_slug: slug,
                p_pin: pin,
                p_cat: {
                  id: c.id,
                  name_ar: c.name_ar,
                  name_en: c.name_en || c.name_ar,
                  sort_order: c.sort_order,
                  is_visible: c.is_visible !== false,
                },
              })
            : supabase.from('categories').update({ sort_order: c.sort_order }).eq('id', c.id)
        )
      );
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteCategory = async (id) => {
    setBusyId(id);
    try {
      if (mode === 'cashier') {
        const { error: err } = await supabase.rpc('cashier_delete_category', {
          p_slug: slug,
          p_pin: pin,
          p_cat_id: id,
        });
        if (err) throw err;
      } else {
        const { error: err } = await supabase.from('categories').delete().eq('id', id);
        if (err) throw err;
      }
      setCategories((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-4">
      {showPauseBanner && (
        <div
          className={`rounded-2xl p-3.5 border flex items-center justify-between gap-3 ${
            isPaused
              ? 'bg-amber-50 border-amber-200 text-amber-950'
              : 'bg-emerald-950 text-white border-emerald-900'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            {isPaused ? (
              <PauseCircle className="w-5 h-5 text-amber-600 shrink-0" />
            ) : (
              <PlayCircle className="w-5 h-5 text-emerald-400 shrink-0" />
            )}
            <div className="min-w-0">
              <div className="text-xs font-bold truncate">
                {isPaused
                  ? isAr
                    ? 'المتجر في وضع الإيقاف / الانشغال المؤقت'
                    : 'Store Paused / Busy Mode'
                  : isAr
                    ? 'المتجر يستقبل الطلبات الآن'
                    : 'Store Live & Accepting Orders'}
              </div>
              <div className="text-[11px] opacity-80 truncate">
                {isPaused
                  ? isAr
                    ? 'يظهر للعملاء تنبيه الانشغال'
                    : 'Customers see a busy notice'
                  : isAr
                    ? 'تظهر الباقات المتاحة للطلب الفوري'
                    : 'Available bouquets are live'}
              </div>
            </div>
          </div>

          <button
            onClick={handleTogglePause}
            disabled={busyId === 'pause'}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition-all active:scale-95 ${
              isPaused
                ? 'bg-amber-600 text-white hover:bg-amber-700'
                : 'bg-white text-emerald-950 hover:bg-stone-100'
            }`}
          >
            {busyId === 'pause' ? '...' : isPaused ? (isAr ? 'استئناف' : 'Resume') : isAr ? 'إيقاف مؤقت' : 'Pause'}
          </button>
        </div>
      )}

      {error && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 text-rose-800 px-3.5 py-2.5 text-xs flex items-center justify-between gap-2">
          <span>{error}</span>
          <button onClick={() => setError('')} className="p-1">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Tabs + Add Button */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex bg-stone-100 p-1 rounded-xl border border-stone-200">
          <button
            onClick={() => setTab('products')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              tab === 'products' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-500'
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            <span>{isAr ? `الباقات (${products.length})` : `Products (${products.length})`}</span>
          </button>
          <button
            onClick={() => setTab('categories')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              tab === 'categories' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-500'
            }`}
          >
            <FolderOpen className="w-3.5 h-3.5" />
            <span>
              {isAr ? `التصنيفات (${categories.length})` : `Categories (${categories.length})`}
            </span>
          </button>
        </div>

        <button
          onClick={tab === 'products' ? openAddProduct : openAddCategory}
          className="flex items-center gap-1.5 bg-emerald-950 text-white px-3.5 py-2 rounded-xl text-xs font-bold hover:bg-emerald-900 active:scale-95 transition-all shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>{tab === 'products' ? (isAr ? 'باقة جديدة' : 'Add Bouquet') : isAr ? 'تصنيف جديد' : 'Add Category'}</span>
        </button>
      </div>

      {loading ? (
        <div className="py-12 flex items-center justify-center text-stone-400">
          <Loader2 className="w-6 h-6 animate-spin" />
        </div>
      ) : tab === 'products' ? (
        products.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-8 text-center space-y-2">
            <p className="text-sm font-semibold text-stone-700">
              {isAr ? 'لا توجد باقات بعد' : 'No bouquets yet'}
            </p>
            <button
              onClick={openAddProduct}
              className="px-4 py-2 rounded-xl bg-emerald-950 text-white text-xs font-bold"
            >
              {isAr ? 'أضف أول باقة' : 'Add your first bouquet'}
            </button>
          </div>
        ) : (
          <div className="space-y-2.5">
            {products.map((p) => {
              const available = p.is_available !== false;
              const catName =
                categories.find((c) => c.id === p.category_id)?.[isAr ? 'name_ar' : 'name_en'] ||
                categories.find((c) => c.id === p.category_id)?.name_ar;

              return (
                <div
                  key={p.id}
                  className={`rounded-2xl bg-white border p-3 flex items-center gap-3 transition-opacity ${
                    available ? 'border-stone-200' : 'border-stone-200 opacity-65'
                  }`}
                >
                  <div className="w-16 h-20 rounded-xl overflow-hidden bg-stone-100 shrink-0">
                    {p.image_url ? (
                      <img
                        src={p.image_url}
                        alt={p.name_ar}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-stone-300 text-xs">
                        🌸
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h4 className="font-bold text-sm text-stone-900 truncate">
                          {isAr ? p.name_ar : p.name_en || p.name_ar}
                        </h4>
                        <div className="text-xs text-stone-500 flex items-center gap-1.5">
                          <span className="font-semibold text-stone-800">{p.price} SAR</span>
                          {catName && <span>• {catName}</span>}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => openEditProduct(p)}
                          className="p-1.5 rounded-lg text-stone-500 hover:bg-stone-100"
                          title={isAr ? 'تعديل' : 'Edit'}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(p.id)}
                          disabled={busyId === p.id}
                          className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50"
                          title={isAr ? 'حذف' : 'Delete'}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* 1-Tap Staff Toggles */}
                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        onClick={() => quickToggleProduct(p, 'is_available')}
                        disabled={busyId === p.id + 'is_available'}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all ${
                          available
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : 'bg-rose-50 text-rose-700 border-rose-200'
                        }`}
                      >
                        {available
                          ? isAr
                            ? 'متاح'
                            : 'Available'
                          : isAr
                            ? 'نفد'
                            : 'Sold Out'}
                      </button>

                      <button
                        onClick={() => quickToggleProduct(p, 'is_ready_now')}
                        disabled={busyId === p.id + 'is_ready_now'}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border flex items-center gap-1 transition-all ${
                          p.is_ready_now
                            ? 'bg-amber-50 text-amber-900 border-amber-300'
                            : 'bg-stone-50 text-stone-500 border-stone-200'
                        }`}
                      >
                        <Clock className="w-3 h-3" />
                        <span>{isAr ? 'جاهز اليوم 24h' : 'Ready Today 24h'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : categories.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-8 text-center space-y-2">
          <p className="text-sm font-semibold text-stone-700">
            {isAr ? 'لا توجد تصنيفات بعد' : 'No categories yet'}
          </p>
          <button
            onClick={openAddCategory}
            className="px-4 py-2 rounded-xl bg-emerald-950 text-white text-xs font-bold"
          >
            {isAr ? 'أضف أول تصنيف' : 'Add first category'}
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          {categories.map((c, idx) => {
            const visible = c.is_visible !== false;
            return (
              <div
                key={c.id}
                className={`rounded-2xl bg-white border p-3 flex items-center justify-between gap-2 ${
                  visible ? 'border-stone-200' : 'border-stone-200 opacity-60'
                }`}
              >
                <div className="min-w-0">
                  <div className="font-bold text-sm text-stone-900 truncate">
                    {isAr ? c.name_ar : c.name_en || c.name_ar}
                  </div>
                  {c.name_en && c.name_en !== c.name_ar && (
                    <div className="text-[11px] text-stone-500 truncate">{c.name_en}</div>
                  )}
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => handleReorderCategory(idx, -1)}
                    disabled={idx === 0}
                    className="p-1.5 rounded-lg text-stone-500 hover:bg-stone-100 disabled:opacity-30"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleReorderCategory(idx, 1)}
                    disabled={idx === categories.length - 1}
                    className="p-1.5 rounded-lg text-stone-500 hover:bg-stone-100 disabled:opacity-30"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleToggleCategoryVisible(c)}
                    className={`p-1.5 rounded-lg ${
                      visible ? 'text-emerald-700 hover:bg-emerald-50' : 'text-stone-400 hover:bg-stone-100'
                    }`}
                    title={visible ? (isAr ? 'إخفاء' : 'Hide') : isAr ? 'إظهار' : 'Show'}
                  >
                    {visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    onClick={() => openEditCategory(c)}
                    className="p-1.5 rounded-lg text-stone-500 hover:bg-stone-100"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDeleteCategory(c.id)}
                    className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Product Modal */}
      {productModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <form
            onSubmit={handleSaveProduct}
            className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl p-5 space-y-3.5 max-h-[90vh] overflow-y-auto shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-stone-900">
                {editingProduct
                  ? isAr
                    ? 'تعديل الباقة'
                    : 'Edit Bouquet'
                  : isAr
                    ? 'إضافة باقة جديدة'
                    : 'Add New Bouquet'}
              </h3>
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                className="p-1.5 rounded-full bg-stone-100 text-stone-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Image Upload */}
            <div className="flex items-center gap-3">
              <div className="w-20 h-24 rounded-2xl bg-stone-100 border border-stone-200 overflow-hidden shrink-0 flex items-center justify-center">
                {prodForm.image_url ? (
                  <img src={prodForm.image_url} alt="" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-2xl">🌸</span>
                )}
              </div>
              <label className="flex-1 cursor-pointer rounded-2xl border border-dashed border-stone-300 p-3 text-center hover:bg-stone-50 transition-colors">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
                <div className="flex flex-col items-center gap-1 text-xs font-semibold text-stone-700">
                  {uploadingImg ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Upload className="w-4 h-4" />
                  )}
                  <span>
                    {uploadingImg
                      ? isAr
                        ? 'جاري الضغط والرفع...'
                        : 'Compressing & uploading...'
                      : isAr
                        ? 'رفع صورة الباقة (WebP)'
                        : 'Upload Photo (WebP)'}
                  </span>
                </div>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="text-[11px] font-bold text-stone-600 block mb-1">
                  {isAr ? 'الاسم بالعربي *' : 'Arabic Name *'}
                </label>
                <input
                  required
                  value={prodForm.name_ar}
                  onChange={(e) => setProdForm({ ...prodForm, name_ar: e.target.value })}
                  placeholder={isAr ? 'مثال: باقة روز مخملية' : 'Arabic name'}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-stone-600 block mb-1">
                  {isAr ? 'الاسم بالإنجليزي (اختياري)' : 'English Name (optional)'}
                </label>
                <input
                  value={prodForm.name_en}
                  onChange={(e) => setProdForm({ ...prodForm, name_en: e.target.value })}
                  placeholder="Velvet Rose Bouquet"
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="text-[11px] font-bold text-stone-600 block mb-1">
                  {isAr ? 'السعر (ر.س) *' : 'Price (SAR) *'}
                </label>
                <input
                  required
                  type="number"
                  min="1"
                  value={prodForm.price}
                  onChange={(e) => setProdForm({ ...prodForm, price: e.target.value })}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-stone-600 block mb-1">
                  {isAr ? 'التصنيف' : 'Category'}
                </label>
                <select
                  value={prodForm.category_id}
                  onChange={(e) => setProdForm({ ...prodForm, category_id: e.target.value })}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm bg-white"
                >
                  <option value="">{isAr ? 'بدون تصنيف' : 'Uncategorized'}</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {isAr ? c.name_ar : c.name_en || c.name_ar}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="text-[11px] font-bold text-stone-600 block mb-1">
                {isAr ? 'الشكل' : 'Format'}
              </label>
              <div className="grid grid-cols-4 gap-1.5">
                {PRODUCT_TYPES.map((pt) => (
                  <button
                    key={pt.id}
                    type="button"
                    onClick={() => setProdForm({ ...prodForm, product_type: pt.id })}
                    className={`py-1.5 rounded-xl text-xs font-bold border ${
                      prodForm.product_type === pt.id
                        ? 'bg-emerald-950 text-white border-emerald-950'
                        : 'bg-stone-50 text-stone-700 border-stone-200'
                    }`}
                  >
                    {isAr ? pt.ar : pt.en}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3 pt-1">
              <label className="flex items-center gap-2 text-xs font-bold text-stone-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={prodForm.is_ready_now}
                  onChange={(e) => setProdForm({ ...prodForm, is_ready_now: e.target.checked })}
                  className="rounded"
                />
                <span>{isAr ? 'جاهز اليوم (24h)' : 'Ready Today (24h)'}</span>
              </label>
              <label className="flex items-center gap-2 text-xs font-bold text-stone-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={prodForm.is_available}
                  onChange={(e) => setProdForm({ ...prodForm, is_available: e.target.checked })}
                  className="rounded"
                />
                <span>{isAr ? 'متاح للطلب' : 'Available'}</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={busyId === 'save-prod' || uploadingImg}
              className="w-full py-3 rounded-2xl bg-emerald-950 text-white font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {busyId === 'save-prod' ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Check className="w-4 h-4" />
              )}
              <span>{isAr ? 'حفظ الباقة' : 'Save Bouquet'}</span>
            </button>
          </form>
        </div>
      )}

      {/* Category Modal */}
      {catModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <form
            onSubmit={handleSaveCategory}
            className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl p-5 space-y-3.5 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-stone-900">
                {editingCat
                  ? isAr
                    ? 'تعديل التصنيف'
                    : 'Edit Category'
                  : isAr
                    ? 'تصنيف جديد'
                    : 'New Category'}
              </h3>
              <button
                type="button"
                onClick={() => setCatModalOpen(false)}
                className="p-1.5 rounded-full bg-stone-100 text-stone-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="text-[11px] font-bold text-stone-600 block mb-1">
                {isAr ? 'الاسم بالعربي *' : 'Arabic Name *'}
              </label>
              <input
                required
                value={catForm.name_ar}
                onChange={(e) => setCatForm({ ...catForm, name_ar: e.target.value })}
                placeholder={isAr ? 'مثال: باقات تخرج' : 'Arabic category name'}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-stone-600 block mb-1">
                {isAr ? 'الاسم بالإنجليزي (اختياري)' : 'English Name (optional)'}
              </label>
              <input
                value={catForm.name_en}
                onChange={(e) => setCatForm({ ...catForm, name_en: e.target.value })}
                placeholder="Graduation"
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={busyId === 'save-cat'}
              className="w-full py-3 rounded-2xl bg-emerald-950 text-white font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {busyId === 'save-cat' ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Check className="w-4 h-4" />
              )}
              <span>{isAr ? 'حفظ التصنيف' : 'Save Category'}</span>
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
