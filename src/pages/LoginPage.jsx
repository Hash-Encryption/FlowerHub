import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Loader2, Sparkles } from 'lucide-react';
import { supabase, getCurrentUserAndProfile } from '../lib/supabase';
import { useLang, LangToggle } from '../lib/i18n';

export default function LoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const nextUrl = searchParams.get('next');
  const { isAr } = useLang();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setInfo('');
    try {
      const { error: err } = await supabase.auth.signInWithPassword({ email, password });
      if (err) throw err;

      if (nextUrl) {
        navigate(nextUrl, { replace: true });
        return;
      }

      const { user, profile } = await getCurrentUserAndProfile();
      if (profile?.role === 'super_admin') {
        navigate('/admin', { replace: true });
        return;
      }

      const { data: myShop } = await supabase
        .from('shops')
        .select('slug')
        .eq('owner_id', user.id)
        .limit(1)
        .maybeSingle();

      if (myShop?.slug) {
        navigate(`/${myShop.slug}/owner`, { replace: true });
      } else {
        setInfo(
          isAr
            ? 'تم تسجيل الدخول، ولكن لا يوجد متجر مرتبط بحسابك حالياً. تواصل مع الإدارة.'
            : 'Signed in, but no store is linked to your account yet. Contact support.'
        );
      }
    } catch (err) {
      setError(err.message || (isAr ? 'فشل تسجيل الدخول' : 'Authentication failed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] flex flex-col items-center justify-center p-4 relative">
      <div className="absolute top-4 end-4">
        <LangToggle />
      </div>

      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm bg-white rounded-3xl border border-stone-200 p-6 shadow-xl space-y-4"
      >
        <div className="text-center space-y-1">
          <div className="w-11 h-11 rounded-2xl bg-emerald-950 text-white mx-auto flex items-center justify-center">
            <Sparkles className="w-5 h-5" />
          </div>
          <h1 className="font-bold text-lg text-stone-900">
            {isAr ? 'تسجيل الدخول • FlowerHub' : 'Sign In • FlowerHub'}
          </h1>
          <p className="text-xs text-stone-500">
            {isAr ? 'دخول أصحاب المتاجر وإدارة المنصة' : 'Shop owners & platform admin portal'}
          </p>
        </div>

        {error && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs p-3">
            {error}
          </div>
        )}
        {info && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs p-3">
            {info}
          </div>
        )}

        <div className="space-y-3">
          <div>
            <label className="text-xs font-bold text-stone-700 block mb-1">
              {isAr ? 'البريد الإلكتروني' : 'Email Address'}
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-stone-300 px-3 py-2.5 text-sm"
              placeholder="owner@shop.com"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-stone-700 block mb-1">
              {isAr ? 'كلمة المرور' : 'Password'}
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-stone-300 px-3 py-2.5 text-sm"
              placeholder="••••••••"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 rounded-2xl bg-emerald-950 text-white font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {loading && <Loader2 className="w-4 h-4 animate-spin" />}
          <span>{isAr ? 'دخول' : 'Sign In'}</span>
        </button>
      </form>
    </div>
  );
}
