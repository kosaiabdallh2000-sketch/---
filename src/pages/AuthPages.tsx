import React, { useState } from 'react';
import { LogIn, Mail, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLocale } from '../context/LocaleContext';
import { useStore } from '../store/useStore';

export function GoogleLogo({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

export function LoginPage({ onNavigate }: { onNavigate: (path: string) => void }) {
  const { user, profile, employee, loginWithEmail, loginWithGoogle } = useAuth();
  const { t } = useLocale();
  const { pushToast } = useStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { isAdmin } = await loginWithEmail(email, password);
      onNavigate(isAdmin ? '/admin' : '/account');
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Login failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleGoogle = async () => {
    setGoogleBusy(true);
    setBusy(true);
    try {
      const { isAdmin } = await loginWithGoogle();
      onNavigate(isAdmin ? '/admin' : '/account');
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Google sign-in failed.');
    } finally {
      setGoogleBusy(false);
      setBusy(false);
    }
  };

  if (user) {
    return (
      <div className="max-w-md mx-auto px-4 py-12">
        <div className="bg-white border border-[#E6E4EE] rounded-xl p-6 sm:p-8 text-center space-y-4">
          <h1 className="font-display text-xl font-bold text-[#15111E]">
            {t.auth.alreadySignedIn}
          </h1>
          <p className="text-sm text-[#5A546B]">
            {t.auth.welcomeWord}{' '}
            <span className="font-semibold text-[#15111E]">{profile?.fullName || user.displayName || user.email}</span>
          </p>
          <div className="space-y-2.5 pt-2">
            {employee && (
              <button
                type="button"
                onClick={() => onNavigate('/admin')}
                className="w-full h-11 rounded-lg bg-[#5B148C] hover:bg-[#460E6E] text-white text-sm font-semibold transition-colors"
              >
                {t.auth.openAdmin}
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('/account')}
              className="w-full h-11 rounded-lg border border-[#E6E4EE] bg-[#FAFAFC] hover:bg-[#F3F2F7] text-sm font-semibold text-[#15111E] transition-colors"
            >
              {t.auth.goAccount}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={handleGoogle}
              className="w-full h-11 rounded-lg border border-[#E6E4EE] bg-white hover:bg-[#F3F2F7] text-sm font-semibold text-[#15111E] inline-flex items-center justify-center gap-2.5 transition-colors disabled:opacity-50"
            >
              <GoogleLogo className="w-4 h-4 shrink-0" />
              <span>{googleBusy ? t.auth.googleBusy : t.auth.switchGoogle}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="bg-white border border-[#E6E4EE] rounded-xl p-6 sm:p-8 space-y-5">
        <div className="text-center space-y-1.5">
          <h1 className="font-display text-2xl font-bold text-[#15111E]">
            {t.auth.loginTitle}
          </h1>
          <p className="text-sm text-[#5A546B]">
            {t.auth.loginSubtitle}
          </p>
        </div>

        <button
          type="button"
          disabled={busy}
          onClick={handleGoogle}
          className="w-full h-11 rounded-lg border border-[#D4D0E2] bg-white hover:bg-[#FAFAFC] hover:border-[#5B148C]/40 text-sm font-semibold text-[#15111E] inline-flex items-center justify-center gap-2.5 shadow-xs transition-all disabled:opacity-50"
        >
          <GoogleLogo className="w-5 h-5 shrink-0" />
          <span>{googleBusy ? t.auth.googleBusy : t.auth.googleBtn}</span>
        </button>

        <div className="flex items-center gap-3 text-xs text-[#5A546B]">
          <div className="h-px flex-1 bg-[#E6E4EE]" />
          <span>{t.auth.orEmail}</span>
          <div className="h-px flex-1 bg-[#E6E4EE]" />
        </div>

        <form onSubmit={handleEmailLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#15111E] mb-1">
              {t.auth.email}
            </label>
            <input
              type="email"
              required
              dir="ltr"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full h-10 px-3 rounded-lg border border-[#E6E4EE] text-sm text-start"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#15111E] mb-1">
              {t.auth.password}
            </label>
            <input
              type="password"
              required
              dir="ltr"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-[#E6E4EE] text-sm text-start"
            />
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => onNavigate('/forgot-password')}
              className="text-xs text-[#5B148C] hover:underline font-medium"
            >
              {t.auth.forgotPassword}
            </button>
          </div>
          <button
            type="submit"
            disabled={busy}
            className="w-full h-11 rounded-lg bg-[#5B148C] hover:bg-[#460E6E] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <LogIn className="w-4 h-4" />
            <span>{busy ? t.auth.loggingIn : t.auth.loginBtn}</span>
          </button>
        </form>

        <div className="pt-3 border-t border-[#E6E4EE] text-center space-y-2 text-xs text-[#5A546B]">
          <p>
            {t.auth.noAccount}{' '}
            <button
              type="button"
              onClick={() => onNavigate('/register')}
              className="text-[#5B148C] font-semibold hover:underline"
            >
              {t.auth.createAccount}
            </button>
          </p>
          <p>
            <button
              type="button"
              onClick={() => onNavigate('/checkout')}
              className="text-[#EA580C] font-semibold hover:underline"
            >
              {t.auth.guestCheckout}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

export function RegisterPage({ onNavigate }: { onNavigate: (path: string) => void }) {
  const { registerWithEmail, loginWithGoogle } = useAuth();
  const { t } = useLocale();
  const { pushToast } = useStore();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 2) {
      pushToast('error', 'Please enter your full name.');
      return;
    }
    setBusy(true);
    try {
      await registerWithEmail(fullName, email, password);
      onNavigate('/account');
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Unable to register.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="bg-white border border-[#E6E4EE] rounded-xl p-6 sm:p-8 space-y-5">
        <div className="text-center space-y-1.5">
          <h1 className="font-display text-2xl font-bold text-[#15111E]">
            {t.auth.registerTitle}
          </h1>
          <p className="text-sm text-[#5A546B]">
            {t.auth.registerSubtitle}
          </p>
        </div>

        <button
          type="button"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            try {
              const { isAdmin } = await loginWithGoogle();
              onNavigate(isAdmin ? '/admin' : '/account');
            } catch (err) {
              pushToast('error', err instanceof Error ? err.message : 'Google sign-up failed.');
            } finally {
              setBusy(false);
            }
          }}
          className="w-full h-11 rounded-lg border border-[#D4D0E2] bg-white hover:bg-[#FAFAFC] hover:border-[#5B148C]/40 text-sm font-semibold text-[#15111E] inline-flex items-center justify-center gap-2.5 transition-all disabled:opacity-50"
        >
          <GoogleLogo className="w-5 h-5 shrink-0" />
          <span>{t.auth.registerGoogle}</span>
        </button>

        <div className="flex items-center gap-3 text-xs text-[#5A546B]">
          <div className="h-px flex-1 bg-[#E6E4EE]" />
          <span>{t.auth.orCreateEmail}</span>
          <div className="h-px flex-1 bg-[#E6E4EE]" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#15111E] mb-1">
              {t.auth.fullName}
            </label>
            <input
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder={t.auth.fullName}
              className="w-full h-10 px-3 rounded-lg border border-[#E6E4EE] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#15111E] mb-1">
              {t.auth.email}
            </label>
            <input
              type="email"
              required
              dir="ltr"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full h-10 px-3 rounded-lg border border-[#E6E4EE] text-sm text-start"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#15111E] mb-1">
              {t.auth.minPassHint}
            </label>
            <input
              type="password"
              required
              minLength={6}
              dir="ltr"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-[#E6E4EE] text-sm text-start"
            />
          </div>
          <button
            type="submit"
            disabled={busy}
            className="w-full h-11 rounded-lg bg-[#5B148C] hover:bg-[#460E6E] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <UserPlus className="w-4 h-4" />
            <span>{busy ? t.auth.creatingAccount : t.auth.registerBtn}</span>
          </button>
        </form>

        <p className="text-center text-xs text-[#5A546B]">
          {t.auth.haveAccount}{' '}
          <button
            type="button"
            onClick={() => onNavigate('/login')}
            className="text-[#5B148C] font-semibold hover:underline"
          >
            {t.auth.loginBtn}
          </button>
        </p>
      </div>
    </div>
  );
}

export function ForgotPasswordPage({ onNavigate }: { onNavigate: (path: string) => void }) {
  const { resetPassword } = useAuth();
  const { t } = useLocale();
  const { pushToast } = useStore();
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await resetPassword(email);
      onNavigate('/login');
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Unable to send reset link.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-[#E6E4EE] rounded-xl p-6 sm:p-8 space-y-4"
      >
        <h1 className="font-display text-2xl font-bold text-[#15111E] text-center">
          {t.auth.forgotTitle}
        </h1>
        <p className="text-sm text-[#5A546B] text-center">
          {t.auth.forgotSubtitle}
        </p>
        <div>
          <label className="block text-xs font-semibold text-[#15111E] mb-1">
            {t.auth.email}
          </label>
          <input
            type="email"
            required
            dir="ltr"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full h-10 px-3 rounded-lg border border-[#E6E4EE] text-sm text-start"
          />
        </div>
        <button
          type="submit"
          disabled={busy}
          className="w-full h-11 rounded-lg bg-[#5B148C] text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
        >
          <Mail className="w-4 h-4" />
          <span>{busy ? t.auth.sending : t.auth.sendReset}</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('/login')}
          className="w-full text-xs text-[#5A546B] hover:text-[#15111E]"
        >
          {t.auth.backToLogin}
        </button>
      </form>
    </div>
  );
}
