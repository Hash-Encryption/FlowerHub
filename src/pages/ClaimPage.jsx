import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Loader2, Sparkles } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function ClaimPage() {
  const { token } = useParams();
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [isSignUp, setIsSignUp] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const claimAndRedirect = async () => {
    setBusy(true);
    setError('');
    try {
      let { data, error: err } = await supabase.rpc('claim_shop', { p_token: token });
      if (err?.code === 'PGRST202') {
        const retry = await supabase.rpc('claim_shop', { token });
        data = retry.data;
        err = retry.error;
      }
      if (err) throw err;

      const slug = data?.slug || (typeof data === 'string' ? data : null);
      if (!slug) throw new Error('تعذر استلام المتجر، تأكد من صلاحية الرابط.');
      navigate(`/${slug}/owner`, { replace: true });
    } catch (err) {
      setError(err.message || 'فشل تفعيل المتجر');
      setBusy(false);
    }
  };

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUser(data?.user || null);
      setCheckingAuth(false);
    });
  }, []);

  const handleAuth = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const fn = isSignUp
        ? supabase.auth.signUp({ email, password })
        : supabase.auth.signInWithPassword({ email, password });
      const { data, error: err } = await fn;
      if (err) throw err;
      if (!data.session) {
        setError('تم إنشاء الحساب! إذا طُلب تأكيد البريد، أكده ثم سجل الدخول.');
        setIsSignUp(false);
        setBusy(false);
        return;
      }
      setUser(data.user);
      await claimAndRedirect();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center">
        <Loader2 className="w-7 h-7 animate-spin text-emerald-950" />
      </div>
    );
  }

  return (
    <div dir="rtl" className="min-h-screen bg-[#FAF8F5] flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-white rounded-3xl border border-stone-200 p-6 shadow-xl space-y-4">
        <div className="text-center space-y-1">
          <div className="w-11 h-11 rounded-2xl bg-emerald-950 text-white mx-auto flex items-center justify-center">
            <Sparkles className="w-5 h-5" />
          </div>
          <h1 className="font-bold text-lg text-stone-900">استلام متجرك في FlowerHub</h1>
          <p className="text-xs text-stone-500">
            {user
              ? `مسجل باسم ${user.email}`
              : 'أنشئ حسابك أو سجل دخولك لربط المتجر بحسابك فوراً'}
          </p>
        </div>

        {error && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs p-3">
            {error}
          </div>
        )}

        {user ? (
          <button
            onClick={claimAndRedirect}
            disabled={busy}
            className="w-full py-3 rounded-2xl bg-emerald-950 text-white font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {busy && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>تفعيل واستلام المتجر الآن</span>
          </button>
        ) : (
          <form onSubmit={handleAuth} className="space-y-3">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="البريد الإلكتروني"
              className="w-full rounded-xl border border-stone-300 px-3 py-2.5 text-sm"
            />
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="كلمة المرور (6 أحرف+)"
              className="w-full rounded-xl border border-stone-300 px-3 py-2.5 text-sm"
            />
            <button
              type="submit"
              disabled={busy}
              className="w-full py-3 rounded-2xl bg-emerald-950 text-white font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {busy && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{isSignUp ? 'إنشاء حساب واستلام المتجر' : 'دخول واستلام المتجر'}</span>
            </button>
            <button
              type="button"
              onClick={() => setIsSignUp((v) => !v)}
              className="w-full text-center text-xs font-semibold text-stone-500"
            >
              {isSignUp ? 'لديك حساب؟ سجل الدخول' : 'ليس لديك حساب؟ أنشئ حساباً'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
