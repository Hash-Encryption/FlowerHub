import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Loader2,
  Plus,
  Copy,
  Check,
  ExternalLink,
  ShieldAlert,
  X,
  LogOut,
  UserPlus,
  Inbox,
  Store,
} from 'lucide-react';
import { supabase, getCurrentUserAndProfile } from '../lib/supabase';
import { useLang, LangToggle } from '../lib/i18n';

const STATUS_OPTIONS = ['demo', 'trial', 'active', 'past_due', 'suspended'];

const STARTER_BOUQUETS = [
  { name_ar: 'باقة جوري مخملية', name_en: 'Velvet Rose Bouquet', price: 240, product_type: 'bouquet', is_ready_now: true },
  { name_ar: 'فازة أزهار بيضاء ملكية', name_en: 'Royal White Vase', price: 380, product_type: 'vase', is_ready_now: true },
  { name_ar: 'بوكس هيدرنجيا وردي', name_en: 'Pink Hydrangea Box', price: 290, product_type: 'box', is_ready_now: false },
  { name_ar: 'باقة التخرج المبهجة', name_en: 'Graduation Joy', price: 195, product_type: 'bouquet', is_ready_now: false },
];

export default function AdminPage() {
  const navigate = useNavigate();
  const { isAr } = useLang();

  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [debugAuth, setDebugAuth] = useState(null);
  const [adminTab, setAdminTab] = useState('shops');
  const [shops, setShops] = useState([]);
  const [requests, setRequests] = useState([]);
  const [requestsMissingTable, setRequestsMissingTable] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');
  const [copiedId, setCopiedId] = useState('');

  const [createOpen, setCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [seedStarter, setSeedStarter] = useState(false);
  const [newShop, setNewShop] = useState({
    name_ar: '',
    name_en: '',
    slug: '',
    city: '',
    whatsapp: '',
    theme: 'botanical',
  });

  const [assignShop, setAssignShop] = useState(null);
  const [ownerEmail, setOwnerEmail] = useState('');
  const [ownerPass, setOwnerPass] = useState('');
  const [assigning, setAssigning] = useState(false);

  const [edits, setEdits] = useState({});
  const [savingId, setSavingId] = useState('');

  const loadShops = useCallback(async () => {
    const { data } = await supabase
      .from('shops')
      .select('*')
      .order('created_at', { ascending: false });
    setShops(data || []);
  }, []);

  const loadRequests = useCallback(async () => {
    const { data, error } = await supabase
      .from('lead_requests')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) {
      setRequestsMissingTable(true);
      setRequests([]);
    } else {
      setRequestsMissingTable(false);
      setRequests(data || []);
    }
  }, []);

  useEffect(() => {
    async function init() {
      const { user, profile, profileError } = await getCurrentUserAndProfile();
      if (!user) {
        navigate('/login?next=/admin', { replace: true });
        return;
      }
      if (profile?.role !== 'super_admin') {
        setDebugAuth({
          email: user.email,
          id: user.id,
          role: profile?.role || 'no profile row',
          error: profileError?.message || '',
        });
        setAuthorized(false);
        setLoading(false);
        return;
      }
      setAuthorized(true);
      await Promise.all([loadShops(), loadRequests()]);
      setLoading(false);
    }
    init();
  }, [navigate, loadShops, loadRequests]);

  const handleCreateDemo = async (e) => {
    e.preventDefault();
    if (!newShop.name_ar.trim() || !newShop.slug.trim()) return;
    setCreating(true);
    try {
      const cleanSlug = newShop.slug.trim().toLowerCase().replace(/[^a-z0-9-]/g, '-');
      const basePayload = {
        name_ar: newShop.name_ar.trim(),
        name_en: newShop.name_en.trim() || newShop.name_ar.trim(),
        slug: cleanSlug,
        city: newShop.city.trim() || null,
        theme: newShop.theme,
        status: 'demo',
      };
      const phoneVal = newShop.whatsapp.trim();
      let created = null;
      let error = null;

      for (const col of ['whatsapp_number', 'whatsapp', 'phone', null]) {
        const payload = col ? { ...basePayload, [col]: phoneVal || null } : basePayload;
        const res = await supabase.from('shops').insert(payload).select().single();
        created = res.data;
        error = res.error;
        if (!error || !error.message?.includes('schema cache')) break;
      }

      if (error) throw error;

      if (seedStarter && created?.id) {
        const { data: cats } = await supabase
          .from('categories')
          .insert([
            { shop_id: created.id, name_ar: 'باقات الحب', name_en: 'Romance', sort_order: 0, is_visible: true },
            { shop_id: created.id, name_ar: 'تخرج وتهاني', name_en: 'Celebrations', sort_order: 1, is_visible: true },
          ])
          .select();

        const firstCatId = cats?.[0]?.id || null;
        await supabase.from('products').insert(
          STARTER_BOUQUETS.map((b) => ({
            ...b,
            shop_id: created.id,
            category_id: firstCatId,
            is_available: true,
          }))
        );
      }

      setCreateOpen(false);
      setNewShop({ name_ar: '', name_en: '', slug: '', city: '', whatsapp: '', theme: 'botanical' });
      await loadShops();
    } catch (err) {
      alert(err.message);
    } finally {
      setCreating(false);
    }
  };

  const handleAssignOwner = async (e) => {
    e.preventDefault();
    if (!assignShop || !ownerEmail.trim() || !ownerPass.trim()) return;
    setAssigning(true);
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      const res = await fetch('/api/admin-invite-owner', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session?.access_token || ''}`,
        },
        body: JSON.stringify({
          email: ownerEmail.trim(),
          password: ownerPass.trim(),
          shop_id: assignShop.id,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to assign owner');
      setAssignShop(null);
      setOwnerEmail('');
      setOwnerPass('');
      await loadShops();
      alert(isAr ? 'تم إنشاء حساب المالك وربطه بالمتجر بنجاح' : 'Owner account created & linked');
    } catch (err) {
      alert(err.message);
    } finally {
      setAssigning(false);
    }
  };

  const handleSaveBilling = async (shop) => {
    const patch = edits[shop.id];
    if (!patch) return;
    setSavingId(shop.id);
    try {
      const { error } = await supabase
        .from('shops')
        .update({
          status: patch.status ?? shop.status,
          paid_until: patch.paid_until ?? shop.paid_until,
          billing_notes: patch.billing_notes ?? shop.billing_notes,
        })
        .eq('id', shop.id);
      if (error) throw error;
      await loadShops();
    } catch (err) {
      alert(err.message);
    } finally {
      setSavingId('');
    }
  };

  const handleUpdateRequestStatus = async (id, status) => {
    await supabase.from('lead_requests').update({ status }).eq('id', id);
    loadRequests();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center">
        <Loader2 className="w-7 h-7 animate-spin text-emerald-950" />
      </div>
    );
  }

  if (!authorized) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] flex flex-col items-center justify-center p-6 text-center relative">
        <div className="absolute top-4 end-4">
          <LangToggle />
        </div>
        <div className="max-w-sm bg-white rounded-3xl border border-stone-200 p-6 space-y-3">
          <ShieldAlert className="w-8 h-8 text-rose-600 mx-auto" />
          <h1 className="font-bold text-base text-stone-900">
            {isAr ? 'صلاحية Super Admin مطلوبة' : 'Super Admin Access Required'}
          </h1>
          {debugAuth && (
            <div className="text-[11px] text-stone-500 bg-stone-50 rounded-xl p-2.5 text-left font-mono break-all space-y-0.5" dir="ltr">
              <div>email: {debugAuth.email}</div>
              <div>id: {debugAuth.id}</div>
              <div>role: {debugAuth.role}</div>
              {debugAuth.error && <div className="text-rose-600">err: {debugAuth.error}</div>}
            </div>
          )}
          <div className="flex gap-2 justify-center">
            <Link to="/login" className="px-4 py-2 rounded-xl bg-emerald-950 text-white text-xs font-bold">
              {isAr ? 'تسجيل الدخول' : 'Sign In'}
            </Link>
            <button
              onClick={async () => {
                await supabase.auth.signOut();
                navigate('/login');
              }}
              className="px-4 py-2 rounded-xl bg-stone-100 text-stone-700 text-xs font-bold"
            >
              {isAr ? 'تسجيل الخروج' : 'Sign Out'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const visibleShops = statusFilter === 'all' ? shops : shops.filter((s) => s.status === statusFilter);

  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      <header className="sticky top-0 z-30 bg-white border-b border-stone-200 px-4 py-3">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
          <div>
            <h1 className="font-bold text-base text-stone-900">
              {isAr ? 'إدارة منصة FlowerHub' : 'FlowerHub Platform Admin'}
            </h1>
            <span className="text-xs text-stone-500">
              {isAr
                ? `${shops.length} متجر • ${requests.length} طلب جديد`
                : `${shops.length} shops • ${requests.length} requests`}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <LangToggle />
            <button
              onClick={() => setCreateOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-emerald-950 text-white text-xs font-bold flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>{isAr ? 'إنشاء متجر Demo' : 'Create Demo Shop'}</span>
            </button>
            <button
              onClick={async () => {
                await supabase.auth.signOut();
                navigate('/login');
              }}
              className="p-2 rounded-xl bg-stone-100 text-stone-600"
              title={isAr ? 'تسجيل الخروج' : 'Sign Out'}
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="max-w-4xl mx-auto mt-3 flex items-center justify-between gap-2 flex-wrap">
          <div className="flex gap-1.5">
            <button
              onClick={() => setAdminTab('shops')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 border ${
                adminTab === 'shops'
                  ? 'bg-emerald-950 text-white border-emerald-950'
                  : 'bg-stone-50 text-stone-600 border-stone-200'
              }`}
            >
              <Store className="w-3.5 h-3.5" />
              <span>{isAr ? `المتاجر (${shops.length})` : `Shops (${shops.length})`}</span>
            </button>
            <button
              onClick={() => setAdminTab('requests')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 border ${
                adminTab === 'requests'
                  ? 'bg-emerald-950 text-white border-emerald-950'
                  : 'bg-stone-50 text-stone-600 border-stone-200'
              }`}
            >
              <Inbox className="w-3.5 h-3.5" />
              <span>
                {isAr ? `طلبات الانضمام (${requests.length})` : `Requests (${requests.length})`}
              </span>
            </button>
          </div>

          {adminTab === 'shops' && (
            <div className="flex gap-1 overflow-x-auto no-scrollbar">
              {['all', ...STATUS_OPTIONS].map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border ${
                    statusFilter === st
                      ? 'bg-stone-900 text-white border-stone-900'
                      : 'bg-stone-50 text-stone-600 border-stone-200'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          )}
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-4 space-y-3 pb-16">
        {adminTab === 'requests' ? (
          requestsMissingTable ? (
            <div className="bg-white rounded-3xl border border-stone-200 p-6 text-center space-y-2">
              <p className="text-sm font-bold text-stone-800">
                {isAr ? 'جدول lead_requests غير منشأ بعد' : 'lead_requests table not created yet'}
              </p>
              <p className="text-xs text-stone-500">
                {isAr
                  ? 'نفذ استعلام SQL الخاص بإنشاء جدول الطلبات في Supabase لتظهر الطلبات هنا.'
                  : 'Run the lead_requests SQL migration in Supabase to see incoming requests here.'}
              </p>
            </div>
          ) : requests.length === 0 ? (
            <div className="bg-white rounded-3xl border border-stone-200 p-8 text-center text-xs text-stone-500">
              {isAr ? 'لا توجد طلبات انضمام بعد.' : 'No requests yet.'}
            </div>
          ) : (
            requests.map((req) => (
              <div
                key={req.id}
                className="bg-white rounded-3xl border border-stone-200 p-4 flex flex-wrap items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="font-bold text-sm text-stone-900">
                    {req.shop_name} {req.city ? `• ${req.city}` : ''}
                  </div>
                  <div className="text-xs text-stone-600">
                    {isAr ? 'واتساب/جوال:' : 'WhatsApp/Phone:'}{' '}
                    <span className="font-mono">{req.phone}</span>
                    {req.email ? ` • ${req.email}` : ''}
                  </div>
                  {req.notes && <div className="text-xs text-stone-500">{req.notes}</div>}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setNewShop({
                        name_ar: req.shop_name || '',
                        name_en: '',
                        slug: '',
                        city: req.city || '',
                        whatsapp: req.phone || '',
                        theme: 'botanical',
                      });
                      setCreateOpen(true);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-emerald-950 text-white text-xs font-bold"
                  >
                    {isAr ? 'إنشاء متجر له' : 'Create Shop'}
                  </button>
                  <select
                    value={req.status || 'new'}
                    onChange={(e) => handleUpdateRequestStatus(req.id, e.target.value)}
                    className="rounded-xl border border-stone-300 px-2.5 py-1.5 text-xs bg-white font-bold"
                  >
                    <option value="new">{isAr ? 'جديد' : 'New'}</option>
                    <option value="contacted">{isAr ? 'تم التواصل' : 'Contacted'}</option>
                    <option value="onboarded">{isAr ? 'تم التفعيل' : 'Onboarded'}</option>
                  </select>
                </div>
              </div>
            ))
          )
        ) : (
          visibleShops.map((shop) => {
            const draft = edits[shop.id] || {};
            const claimUrl = `${window.location.origin}/claim/${shop.claim_token}`;

            return (
              <div key={shop.id} className="bg-white rounded-3xl border border-stone-200 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-bold text-sm text-stone-900">
                      {isAr ? shop.name_ar : shop.name_en || shop.name_ar}{' '}
                      <span className="text-stone-400 font-mono text-xs">/{shop.slug}</span>
                    </div>
                    <div className="text-xs text-stone-500">
                      {shop.city || '—'} •{' '}
                      {shop.whatsapp_number || shop.whatsapp || shop.phone || (isAr ? 'بدون واتساب' : 'No WhatsApp')} •{' '}
                      {shop.owner_id
                        ? isAr ? '✅ مرتبط بمالك' : '✅ Owner linked'
                        : isAr ? '⏳ بدون مالك' : '⏳ Unclaimed'}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <Link
                      to={`/${shop.slug}`}
                      target="_blank"
                      className="px-2.5 py-1.5 rounded-xl bg-stone-100 text-stone-700 text-xs font-bold flex items-center gap-1"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>{isAr ? 'المتجر' : 'Store'}</span>
                    </Link>
                    <Link
                      to={`/${shop.slug}/owner`}
                      className="px-2.5 py-1.5 rounded-xl bg-emerald-950 text-white text-xs font-bold"
                    >
                      {isAr ? 'دخول المالك' : 'Owner View'}
                    </Link>
                    <button
                      onClick={() => {
                        setAssignShop(shop);
                        setOwnerEmail('');
                        setOwnerPass('');
                      }}
                      className="px-2.5 py-1.5 rounded-xl bg-amber-50 text-amber-900 border border-amber-200 text-xs font-bold flex items-center gap-1"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>{isAr ? 'تعيين إيميل مالك' : 'Assign Owner'}</span>
                    </button>
                    {shop.claim_token && (
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(claimUrl);
                          setCopiedId(shop.id);
                          setTimeout(() => setCopiedId(''), 1800);
                        }}
                        className="px-2.5 py-1.5 rounded-xl border border-stone-300 text-xs font-bold flex items-center gap-1"
                      >
                        {copiedId === shop.id ? (
                          <Check className="w-3.5 h-3.5 text-emerald-700" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        <span>{isAr ? 'رابط الاستلام' : 'Claim Link'}</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 pt-2 border-t border-stone-100">
                  <select
                    value={draft.status ?? shop.status}
                    onChange={(e) =>
                      setEdits((prev) => ({ ...prev, [shop.id]: { ...draft, status: e.target.value } }))
                    }
                    className="rounded-xl border border-stone-300 px-2.5 py-1.5 text-xs bg-white font-bold"
                  >
                    {STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>

                  <input
                    type="date"
                    value={(draft.paid_until ?? shop.paid_until ?? '').slice(0, 10)}
                    onChange={(e) =>
                      setEdits((prev) => ({
                        ...prev,
                        [shop.id]: { ...draft, paid_until: e.target.value || null },
                      }))
                    }
                    className="rounded-xl border border-stone-300 px-2.5 py-1.5 text-xs"
                  />

                  <input
                    value={draft.billing_notes ?? shop.billing_notes ?? ''}
                    onChange={(e) =>
                      setEdits((prev) => ({
                        ...prev,
                        [shop.id]: { ...draft, billing_notes: e.target.value },
                      }))
                    }
                    placeholder={isAr ? 'ملاحظات الفوترة' : 'Billing notes'}
                    className="rounded-xl border border-stone-300 px-2.5 py-1.5 text-xs"
                  />

                  <button
                    onClick={() => handleSaveBilling(shop)}
                    disabled={savingId === shop.id || !edits[shop.id]}
                    className="rounded-xl bg-stone-900 text-white text-xs font-bold py-1.5 disabled:opacity-40"
                  >
                    {savingId === shop.id ? '...' : isAr ? 'حفظ الحالة' : 'Save Status'}
                  </button>
                </div>
              </div>
            );
          })
        )}
      </main>

      {/* Create Demo Shop Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateDemo}
            className="bg-white w-full max-w-md rounded-3xl p-5 space-y-3 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-stone-900">
                {isAr ? 'إنشاء متجر Demo جديد' : 'Create New Demo Shop'}
              </h3>
              <button type="button" onClick={() => setCreateOpen(false)} className="p-1.5 rounded-full bg-stone-100">
                <X className="w-4 h-4" />
              </button>
            </div>

            <input
              required
              value={newShop.name_ar}
              onChange={(e) => setNewShop({ ...newShop, name_ar: e.target.value })}
              placeholder={isAr ? 'اسم المتجر بالعربي *' : 'Arabic Shop Name *'}
              className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
            />
            <input
              value={newShop.name_en}
              onChange={(e) => setNewShop({ ...newShop, name_en: e.target.value })}
              placeholder={isAr ? 'الاسم بالإنجليزي' : 'English Shop Name'}
              className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
            />
            <input
              required
              value={newShop.slug}
              onChange={(e) => setNewShop({ ...newShop, slug: e.target.value })}
              placeholder={isAr ? 'الرابط (slug) مثال: ward-riyadh *' : 'Slug e.g. ward-riyadh *'}
              className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm font-mono"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                value={newShop.city}
                onChange={(e) => setNewShop({ ...newShop, city: e.target.value })}
                placeholder={isAr ? 'المدينة' : 'City'}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
              <input
                value={newShop.whatsapp}
                onChange={(e) => setNewShop({ ...newShop, whatsapp: e.target.value })}
                placeholder={isAr ? 'واتساب 9665...' : 'WhatsApp 9665...'}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
            </div>

            <label className="flex items-center gap-2 text-xs font-bold text-stone-800 cursor-pointer">
              <input
                type="checkbox"
                checked={seedStarter}
                onChange={(e) => setSeedStarter(e.target.checked)}
              />
              <span>
                {isAr
                  ? 'إضافة تصنيفات وباقات تجريبية تلقائياً'
                  : 'Seed starter categories & bouquets'}
              </span>
            </label>

            <button
              type="submit"
              disabled={creating}
              className="w-full py-3 rounded-2xl bg-emerald-950 text-white font-bold text-sm"
            >
              {creating
                ? isAr ? 'جاري الإنشاء...' : 'Creating...'
                : isAr ? 'إنشاء المتجر' : 'Create Shop'}
            </button>
          </form>
        </div>
      )}

      {/* Assign Owner Email Modal */}
      {assignShop && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleAssignOwner}
            className="bg-white w-full max-w-md rounded-3xl p-5 space-y-3 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-stone-900">
                {isAr ? `تعيين مالك لمتجر: ${assignShop.name_ar}` : `Assign Owner: ${assignShop.name_en || assignShop.name_ar}`}
              </h3>
              <button type="button" onClick={() => setAssignShop(null)} className="p-1.5 rounded-full bg-stone-100">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-stone-500">
              {isAr
                ? 'يُنشئ حساباً مفعّلاً فوراً بدون رسالة تأكيد ويربطه بهذا المتجر.'
                : 'Creates an immediately confirmed owner account and links it to this shop.'}
            </p>
            <input
              type="email"
              required
              value={ownerEmail}
              onChange={(e) => setOwnerEmail(e.target.value)}
              placeholder={isAr ? 'بريد المالك (owner@shop.com)' : 'Owner Email (owner@shop.com)'}
              className="w-full rounded-xl border border-stone-300 px-3 py-2.5 text-sm"
            />
            <input
              type="text"
              required
              minLength={6}
              value={ownerPass}
              onChange={(e) => setOwnerPass(e.target.value)}
              placeholder={isAr ? 'كلمة مرور مؤقتة (6 أحرف+)' : 'Temporary Password (6+ chars)'}
              className="w-full rounded-xl border border-stone-300 px-3 py-2.5 text-sm"
            />
            <button
              type="submit"
              disabled={assigning}
              className="w-full py-3 rounded-2xl bg-emerald-950 text-white font-bold text-sm"
            >
              {assigning
                ? isAr ? 'جاري الإنشاء والربط...' : 'Creating & Linking...'
                : isAr ? 'إنشاء الحساب وربط المتجر' : 'Create Account & Link Shop'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
