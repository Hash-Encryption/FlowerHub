import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Lock, LogOut, Store, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useLang, LangToggle } from '../lib/i18n';
import MenuManager from '../components/MenuManager';

export default function CashierPage() {
  const { slug } = useParams();
  const { lang, isAr } = useLang();
  const storageKey = `fh_cashier_pin_${slug}`;

  const [pinInput, setPinInput] = useState('');
  const [verifiedPin, setVerifiedPin] = useState(() => sessionStorage.getItem(storageKey) || '');
  const [shopInfo, setShopInfo] = useState(null);
  const [checking, setChecking] = useState(Boolean(verifiedPin));
  const [error, setError] = useState('');

  const verifyPin = async (pinToTry) => {
    setChecking(true);
    setError('');
    try {
      const { data, error: err } = await supabase.rpc('verify_cashier_pin', {
        p_slug: slug,
        p_pin: pinToTry,
      });
      if (err) throw err;
      if (!data?.ok) {
        sessionStorage.removeItem(storageKey);
        setVerifiedPin('');
        setError(isAr ? 'رمز الكاشير غير صحيح' : 'Invalid cashier PIN');
        return;
      }
      sessionStorage.setItem(storageKey, pinToTry);
      setVerifiedPin(pinToTry);
      setShopInfo(data);
    } catch (err) {
      setError(err.message || (isAr ? 'تعذر التحقق من الرمز' : 'Verification failed'));
    } finally {
      setChecking(false);
    }
  };

  useEffect(() => {
    if (verifiedPin) {
      verifyPin(verifiedPin);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!pinInput.trim()) return;
    verifyPin(pinInput.trim());
  };

  const handleLogout = () => {
    sessionStorage.removeItem(storageKey);
    setVerifiedPin('');
    setShopInfo(null);
    setPinInput('');
  };

  if (checking && !shopInfo) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center">
        <Loader2 className="w-7 h-7 animate-spin text-emerald-950" />
      </div>
    );
  }

  if (!verifiedPin || !shopInfo) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] flex flex-col items-center justify-center p-4 relative">
        <div className="absolute top-4 end-4">
          <LangToggle />
        </div>

        <form
          onSubmit={handleSubmit}
          className="w-full max-w-sm bg-white rounded-3xl border border-stone-200 p-6 shadow-xl space-y-4 text-center"
        >
          <div className="w-12 h-12 rounded-2xl bg-emerald-950 text-white mx-auto flex items-center justify-center">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-lg text-stone-900">
              {isAr ? 'بوابة الكاشير والطاقم' : 'Cashier & Staff Portal'}
            </h1>
            <p className="text-xs text-stone-500 mt-1">
              {isAr ? 'أدخل رمز الدخول السريع لإدارة باقات' : 'Enter staff PIN to manage'}{' '}
              <span className="font-bold">{slug}</span>
            </p>
          </div>

          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs py-2 px-3">
              {error}
            </div>
          )}

          <input
            type="password"
            inputMode="numeric"
            autoFocus
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value)}
            placeholder="••••"
            className="w-full text-center tracking-[0.4em] text-xl font-bold rounded-2xl border border-stone-300 py-3 focus:outline-none focus:border-emerald-950"
          />

          <button
            type="submit"
            disabled={checking}
            className="w-full py-3 rounded-2xl bg-emerald-950 text-white font-bold text-sm hover:bg-emerald-900 disabled:opacity-50"
          >
            {checking ? (isAr ? 'جاري التحقق...' : 'Verifying...') : isAr ? 'دخول' : 'Enter'}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-stone-200 px-4 py-3">
        <div className="max-w-lg mx-auto flex items-center justify-between gap-2">
          <div>
            <h1 className="font-bold text-sm text-stone-900">
              {isAr ? shopInfo.name_ar || slug : shopInfo.name_en || shopInfo.name_ar || slug} •{' '}
              {isAr ? 'إدارة المنيو' : 'Menu Manager'}
            </h1>
            <span className="text-[11px] text-emerald-700 font-semibold">
              {isAr ? 'وضع الكاشير السريع' : 'Fast Cashier Mode'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <LangToggle />
            <Link
              to={`/${slug}`}
              target="_blank"
              className="px-2.5 py-1.5 rounded-xl bg-stone-100 text-stone-700 text-xs font-bold flex items-center gap-1"
            >
              <Store className="w-3.5 h-3.5" />
              <span>{isAr ? 'المتجر' : 'Store'}</span>
            </Link>
            <button
              onClick={handleLogout}
              className="p-2 rounded-xl bg-stone-100 text-stone-600 hover:bg-rose-50 hover:text-rose-600"
              title={isAr ? 'تسجيل الخروج' : 'Sign Out'}
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-lg mx-auto p-4 pb-16">
        <MenuManager
          mode="cashier"
          slug={slug}
          pin={verifiedPin}
          shopId={shopInfo.shop_id}
          lang={lang}
        />
      </main>
    </div>
  );
}
