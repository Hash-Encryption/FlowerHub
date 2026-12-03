import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Loader2, Sparkles } from 'lucide-react';
import { supabase, getCurrentUserAndProfile } from '../lib/supabase';

export default function LoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const nextUrl = searchParams.get('next');

  const [isSignUp, setIsSignUp] = useState(false);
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
      if (isSignUp) {
        const { error: err } = await supabase.auth.signUp({ email, password });
        if (err) throw err;
        setInfo('تم إنشاء الحساب! تحقق من بريدك أو سجل الدخول الآن.');
        setIsSignUp(false);
        return;
      }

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
        setInfo('تم تسجيل الدخول، ولكن لا يوجد متجر مرتبط بحسابك حالياً.');
      }
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div dir="rtl" className="min-h-screen bg-[#FAF8F5] flex items-center justify-center p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm bg-white rounded-3xl border border-stone-200 p-6 shadow-xl space-y-4"
      >
        <div className="text-center space-y-1">
          <div className="w-11 h-11 rounded-2xl bg-emerald-950 text-white mx-auto flex items-center justify-center">
            <Sparkles className="w-5 h-5" />
          </div>
          <h1 className="font-bold text-lg text-stone-900">
            {isSignUp ? 'إنشاء حساب تاجر' : 'تسجيل الدخول • FlowerHub'}
          </h1>
          <p className="text-xs text-stone-500">إدارة متجرك وباقاتك عبر الواتساب</p>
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
            <label className="text-xs font-bold text-stone-700 block mb-1">البريد الإلكتروني</label>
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
            <label className="text-xs font-bold text-stone-700 block mb-1">كلمة المرور</label>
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
          <span>{isSignUp ? 'إنشاء الحساب' : 'دخول'}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setIsSignUp((v) => !v);
            setError('');
          }}
          className="w-full text-center text-xs font-semibold text-stone-500 hover:text-stone-900"
        >
          {isSignUp ? 'لديك حساب بالفعل؟ سجل الدخول' : 'حساب جديد؟ أنشئ حسابك الآن'}
        </button>
      </form>
    </div>
  );
}
