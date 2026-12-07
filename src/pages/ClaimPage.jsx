import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Loader2, Sparkles } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useLang, LangToggle } from '../lib/i18n';

export default function ClaimPage() {
  const { token } = useParams();
  const navigate = useNavigate();
  const { isAr } = useLang();

  const [user, setUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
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
      if (!slug) {
        throw new Error(
          isAr
            ? 'تعذر استلام المتجر، تأكد من صلاحية الرابط.'
            : 'Could not claim store. Please verify your link.'
        );
      }
      navigate(`/${slug}/owner`, { replace: true });
    } catch (err) {
      setError(err.message || (isAr ? 'فشل تفعيل المتجر' : 'Failed to claim store'));
      setBusy(false);
    }
  };

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUser(data?.user || null);
      setCheckingAuth(false);
    });
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const { data, error: err } = await supabase.auth.signInWithPassword({ email, password });
      if (err) throw err;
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
    <div className="min-h-screen bg-[#FAF8F5] flex flex-col items-center justify-center p-4 relative">
      <div className="absolute top-4 end-4">
        <LangToggle />
      </div>

      <div className="w-full max-w-sm bg-white rounded-3xl border border-stone-200 p-6 shadow-xl space-y-4">
        <div className="text-center space-y-1">
          <div className="w-11 h-11 rounded-2xl bg-emerald-950 text-white mx-auto flex items-center justify-center">
            <Sparkles className="w-5 h-5" />
          </div>
          <h1 className="font-bold text-lg text-stone-900">
            {isAr ? 'استلام متجرك في FlowerHub' : 'Claim Your FlowerHub Store'}
          </h1>
          <p className="text-xs text-stone-500">
            {user
              ? isAr
                ? `مسجل باسم ${user.email}`
                : `Signed in as ${user.email}`
              : isAr
                ? 'سجل الدخول بالبيانات التي أرسلها لك فريق FlowerHub لربط المتجر بحسابك'
                : 'Sign in with the credentials provided by FlowerHub to link this store'}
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
            <span>{isAr ? 'تفعيل واستلام المتجر الآن' : 'Claim & Activate Store'}</span>
          </button>
        ) : (
          <form onSubmit={handleLogin} className="space-y-3">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={isAr ? 'البريد الإلكتروني' : 'Email Address'}
              className="w-full rounded-xl border border-stone-300 px-3 py-2.5 text-sm"
            />
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={isAr ? 'كلمة المرور' : 'Password'}
              className="w-full rounded-xl border border-stone-300 px-3 py-2.5 text-sm"
            />
            <button
              type="submit"
              disabled={busy}
              className="w-full py-3 rounded-2xl bg-emerald-950 text-white font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {busy && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{isAr ? 'دخول واستلام المتجر' : 'Sign In & Claim Store'}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
