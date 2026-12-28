import { useState, type FormEvent } from 'react';
import { Eye, EyeOff, CheckCircle2, AlertCircle, Zap } from 'lucide-react';
import type { AppLanguage } from '../../types/models';
import type { TranslationDictionary } from '../../i18n/translations';
import {
  mapAuthErrorMessage,
  registerWithEmailPassword,
  requestPasswordReset,
  signInWithEmail,
} from '../../lib/auth';
import { ensureUserProfileDoc } from '../../lib/firestore';
import { isValidEmail, normalizeEmail } from '../../utils/validation';

type AuthMode = 'login' | 'register' | 'reset';

interface AuthScreenProps {
  t: TranslationDictionary;
  language: AppLanguage;
  onLanguageChange: (lang: AppLanguage) => void;
  onTryDemo: () => void;
  onAuthNotice?: (message: string) => void;
}

export function AuthScreen({
  t,
  language,
  onLanguageChange,
  onTryDemo,
  onAuthNotice,
}: AuthScreenProps) {
  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const resetFeedback = () => {
    setErrorMsg(null);
    setSuccessMsg(null);
  };

  const switchMode = (next: AuthMode) => {
    resetFeedback();
    setMode(next);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    resetFeedback();

    const cleanEmail = normalizeEmail(email);
    if (!isValidEmail(cleanEmail)) {
      setErrorMsg(t.auth.invalidEmail);
      return;
    }

    if (mode === 'reset') {
      setSubmitting(true);
      try {
        await requestPasswordReset(cleanEmail);
        setSuccessMsg(t.auth.resetSentNeutral);
      } catch (err) {
        const code =
          typeof err === 'object' && err !== null && 'code' in err
            ? String((err as { code: unknown }).code)
            : '';
        if (code === 'auth/user-not-found') {
          setSuccessMsg(t.auth.resetSentNeutral);
        } else {
          setErrorMsg(mapAuthErrorMessage(err));
        }
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (mode === 'login') {
      if (!password) {
        setErrorMsg(t.auth.enterPassword);
        return;
      }
      setSubmitting(true);
      try {
        await signInWithEmail(cleanEmail, password);
      } catch (err) {
        setErrorMsg(mapAuthErrorMessage(err));
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (password.length < 8) {
      setErrorMsg(t.auth.weakPassword);
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg(t.auth.passwordMismatch);
      return;
    }
    if (!acceptedTerms) {
      setErrorMsg(t.auth.termsRequired);
      return;
    }

    setSubmitting(true);
    try {
      const result = await registerWithEmailPassword(cleanEmail, password, displayName);
      await ensureUserProfileDoc({
        uid: result.user.uid,
        email: cleanEmail,
        displayName: displayName.trim(),
        emailVerified: result.user.emailVerified,
      });

      if (result.verificationSent) {
        onAuthNotice?.(t.auth.verificationSent);
      } else if (result.verificationError) {
        onAuthNotice?.(result.verificationError);
      }
    } catch (err) {
      setErrorMsg(mapAuthErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F8FA] flex flex-col">
      <header className="w-full max-w-6xl mx-auto px-6 py-5 flex items-center justify-between gap-6">
        <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
          <div className="w-8 h-8 rounded-lg bg-[#0F1B2D] flex items-center justify-center shrink-0">
            <Zap className="w-4 h-4 text-[#D49B38]" aria-hidden="true" />
          </div>
          <span className="text-lg font-bold tracking-tight text-[#0F1B2D]">
            {t.brandName}
          </span>
        </div>

        <div className="flex items-center gap-1 p-1 bg-white border border-[#E2E6EC] rounded-lg shrink-0">
          <button
            type="button"
            onClick={() => onLanguageChange('en')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              language === 'en'
                ? 'bg-[#0F1B2D] text-white'
                : 'text-[#4B5B6E] hover:text-[#111D2C]'
            }`}
          >
            English
          </button>
          <button
            type="button"
            onClick={() => onLanguageChange('am')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              language === 'am'
                ? 'bg-[#0F1B2D] text-white'
                : 'text-[#4B5B6E] hover:text-[#111D2C]'
            }`}
          >
            አማርኛ
          </button>
        </div>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-6 py-6 lg:py-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
        {/* Left editorial overview */}
        <section className="lg:col-span-6 space-y-6">
          <div className="space-y-3">
            <p className="text-sm font-medium text-[#0F6A5B]">
              {t.tagline}
            </p>
            <h1 className="text-3xl sm:text-4xl font-semibold text-[#0F1B2D] tracking-tight leading-tight text-balance">
              {t.auth.heroTitle}
            </h1>
            <p className="text-base text-[#4B5B6E] leading-relaxed max-w-xl">
              {t.auth.heroSubtitle}
            </p>
          </div>

          <div className="border-t border-[#DDE3EC] pt-6 grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm">
            <div>
              <h2 className="font-semibold text-[#111D2C]">{t.auth.feature1Title}</h2>
              <p className="text-[#4B5B6E] mt-1 leading-relaxed">{t.auth.feature1Desc}</p>
            </div>
            <div>
              <h2 className="font-semibold text-[#111D2C]">{t.auth.feature2Title}</h2>
              <p className="text-[#4B5B6E] mt-1 leading-relaxed">{t.auth.feature2Desc}</p>
            </div>
            <div>
              <h2 className="font-semibold text-[#111D2C]">{t.auth.feature3Title}</h2>
              <p className="text-[#4B5B6E] mt-1 leading-relaxed">{t.auth.feature3Desc}</p>
            </div>
            <div>
              <h2 className="font-semibold text-[#111D2C]">{t.auth.feature4Title}</h2>
              <p className="text-[#4B5B6E] mt-1 leading-relaxed">{t.auth.feature4Desc}</p>
            </div>
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={onTryDemo}
              className="px-5 py-2.5 text-sm font-medium text-[#0F6A5B] bg-white border border-[#0F6A5B] rounded-lg hover:bg-[#EDF7F5] transition-colors whitespace-nowrap"
            >
              {t.auth.tryDemo}
            </button>
            <p className="text-xs text-[#5C6B7D] mt-2 max-w-md leading-relaxed">
              {t.auth.tryDemoHint}
            </p>
          </div>
        </section>

        {/* Right authentication card */}
        <section className="lg:col-span-6 lg:max-w-md lg:ml-auto w-full">
          <div className="bg-white border border-[#E2E6EC] rounded-xl p-7 sm:p-8">
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-[#111D2C] tracking-tight">
                {mode === 'login' && t.auth.signInTitle}
                {mode === 'register' && t.auth.registerTitle}
                {mode === 'reset' && t.auth.resetTitle}
              </h2>
              <p className="text-sm text-[#4B5B6E] mt-1 leading-relaxed">
                {mode === 'login' && t.auth.signInSubtitle}
                {mode === 'register' && t.auth.registerSubtitle}
                {mode === 'reset' && t.auth.resetSubtitle}
              </p>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="mb-5 flex items-start gap-2.5 p-3.5 text-sm text-[#B42318] bg-[#FEF3F2] border border-[#F3C6C2] rounded-lg"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{errorMsg}</span>
              </div>
            )}

            {successMsg && (
              <div
                role="status"
                className="mb-5 flex items-start gap-2.5 p-3.5 text-sm text-[#0F6A5B] bg-[#EDF7F5] border border-[#B8E0D8] rounded-lg"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{successMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {mode === 'register' && (
                <div>
                  <label htmlFor="auth-display-name" className="block text-sm font-medium text-[#111D2C] mb-1.5">
                    {t.auth.displayNameLabel}
                  </label>
                  <input
                    id="auth-display-name"
                    type="text"
                    autoComplete="name"
                    maxLength={120}
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder={t.auth.displayNamePlaceholder}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD3DE] rounded-lg text-[#111D2C] placeholder:text-[#8B97A8] focus:border-[#0F6A5B] focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label htmlFor="auth-email" className="block text-sm font-medium text-[#111D2C] mb-1.5">
                  {t.auth.emailLabel}
                </label>
                <input
                  id="auth-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.auth.emailPlaceholder}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD3DE] rounded-lg text-[#111D2C] placeholder:text-[#8B97A8] focus:border-[#0F6A5B] focus:outline-none"
                />
              </div>

              {mode !== 'reset' && (
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="auth-password" className="block text-sm font-medium text-[#111D2C]">
                      {t.auth.passwordLabel}
                    </label>
                    {mode === 'login' && (
                      <button
                        type="button"
                        onClick={() => switchMode('reset')}
                        className="text-xs font-medium text-[#0F6A5B] hover:underline"
                      >
                        {t.auth.forgotPassword}
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <input
                      id="auth-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-3.5 pr-12 py-2.5 text-sm bg-white border border-[#CBD3DE] rounded-lg text-[#111D2C] focus:border-[#0F6A5B] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? t.auth.hidePassword : t.auth.showPassword}
                      className="absolute inset-y-0 right-0 px-3 flex items-center text-[#5C6B7D] hover:text-[#111D2C]"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <Eye className="w-4 h-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                  {mode === 'register' && (
                    <p className="text-xs text-[#5C6B7D] mt-1.5 leading-relaxed">
                      {t.auth.passwordGuidance}
                    </p>
                  )}
                </div>
              )}

              {mode === 'register' && (
                <>
                  <div>
                    <label htmlFor="auth-confirm-password" className="block text-sm font-medium text-[#111D2C] mb-1.5">
                      {t.auth.confirmPasswordLabel}
                    </label>
                    <div className="relative">
                      <input
                        id="auth-confirm-password"
                        type={showConfirm ? 'text' : 'password'}
                        required
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="w-full pl-3.5 pr-12 py-2.5 text-sm bg-white border border-[#CBD3DE] rounded-lg text-[#111D2C] focus:border-[#0F6A5B] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirm((prev) => !prev)}
                        aria-label={showConfirm ? t.auth.hidePassword : t.auth.showPassword}
                        className="absolute inset-y-0 right-0 px-3 flex items-center text-[#5C6B7D] hover:text-[#111D2C]"
                      >
                        {showConfirm ? (
                          <EyeOff className="w-4 h-4" aria-hidden="true" />
                        ) : (
                          <Eye className="w-4 h-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>

                  <label className="flex items-start gap-2.5 text-xs text-[#334155] leading-relaxed cursor-pointer">
                    <input
                      type="checkbox"
                      checked={acceptedTerms}
                      onChange={(e) => setAcceptedTerms(e.target.checked)}
                      className="mt-0.5 w-4 h-4 rounded border-[#CBD3DE] accent-[#0F6A5B] shrink-0"
                    />
                    <span>{t.auth.acceptTerms}</span>
                  </label>
                </>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 px-4 text-sm font-medium text-white bg-[#0F6A5B] rounded-lg hover:bg-[#0B5347] disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
              >
                {submitting
                  ? t.common.loading
                  : mode === 'login'
                    ? t.auth.signInButton
                    : mode === 'register'
                      ? t.auth.registerButton
                      : t.auth.resetButton}
              </button>
            </form>

            <div className="mt-5 pt-5 border-t border-[#E6EAF0] text-center space-y-2.5 text-sm">
              {mode === 'login' && (
                <button
                  type="button"
                  onClick={() => switchMode('register')}
                  className="font-medium text-[#0F6A5B] hover:underline"
                >
                  {t.auth.switchToRegister}
                </button>
              )}
              {mode === 'register' && (
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className="font-medium text-[#0F6A5B] hover:underline"
                >
                  {t.auth.switchToSignIn}
                </button>
              )}
              {mode === 'reset' && (
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className="font-medium text-[#0F6A5B] hover:underline"
                >
                  {t.auth.backToSignIn}
                </button>
              )}
              <p className="text-xs text-[#5C6B7D] leading-relaxed">
                {t.auth.sharedDeviceNotice}
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="w-full max-w-6xl mx-auto px-6 py-5 border-t border-[#E2E6EC] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#5C6B7D]">
        <span>{t.brandName} · {t.tagline}</span>
        <span>{t.developerCredit}</span>
      </footer>
    </div>
  );
}
