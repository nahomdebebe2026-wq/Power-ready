import { useState } from 'react';
import { CheckCircle2, AlertTriangle, Shield } from 'lucide-react';
import type { AppLanguage, BusinessProfile, CacheMode } from '../../types/models';
import type { TranslationDictionary } from '../../i18n/translations';
import { BusinessOnboardingWizard } from '../onboarding/BusinessOnboardingWizard';

interface SettingsPageProps {
  t: TranslationDictionary;
  business: BusinessProfile;
  userEmail: string | null;
  emailVerified: boolean;
  isDemo: boolean;
  language: AppLanguage;
  cacheMode: CacheMode;
  lastSyncedAt: string | null;
  onLanguageChange: (lang: AppLanguage) => void;
  onUpdateBusiness: (
    data: Omit<BusinessProfile, 'id' | 'createdAt' | 'updatedAt' | 'hasPendingWrites'>
  ) => Promise<void>;
  onResendVerification: () => Promise<void>;
  onCheckVerification: () => Promise<void>;
  onSignOut: () => void;
}

export function SettingsPage({
  t,
  business,
  userEmail,
  emailVerified,
  isDemo,
  language,
  lastSyncedAt,
  onLanguageChange,
  onUpdateBusiness,
  onResendVerification,
  onCheckVerification,
  onSignOut,
}: SettingsPageProps) {
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [verifyFeedback, setVerifyFeedback] = useState<string | null>(null);
  const [busyVerify, setBusyVerify] = useState(false);

  const handleSaveBusiness = async (
    data: Omit<BusinessProfile, 'id' | 'createdAt' | 'updatedAt' | 'hasPendingWrites'>
  ) => {
    setSavedNotice(null);
    await onUpdateBusiness(data);
    setSavedNotice(t.settings.profileUpdated);
  };

  const handleResend = async () => {
    setBusyVerify(true);
    setVerifyFeedback(null);
    try {
      await onResendVerification();
      setVerifyFeedback(t.auth.verificationSent);
    } catch {
      setVerifyFeedback(t.settings.verificationSendFailed);
    } finally {
      setBusyVerify(false);
    }
  };

  const handleRefreshVerification = async () => {
    setBusyVerify(true);
    setVerifyFeedback(null);
    try {
      await onCheckVerification();
      setVerifyFeedback(t.settings.verificationRefreshed);
    } finally {
      setBusyVerify(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-[#111D2C] tracking-tight">
          {t.modules.settingsTitle}
        </h1>
        <p className="text-sm text-[#4B5B6E] mt-1">{t.modules.settingsSubtitle}</p>
      </div>

      <section className="bg-white border border-[#E2E6EC] rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-base font-semibold text-[#111D2C]">
            {t.settings.businessProfileTitle}
          </h2>
          {savedNotice && (
            <span className="text-xs font-medium text-[#0F6A5B]">{savedNotice}</span>
          )}
        </div>
        <BusinessOnboardingWizard
          t={t}
          initialBusiness={business}
          submitLabel={t.onboarding.saveProfileChanges}
          onSubmit={handleSaveBusiness}
        />
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white border border-[#E2E6EC] rounded-xl p-6 space-y-4">
          <h2 className="text-base font-semibold text-[#111D2C]">{t.settings.accountTitle}</h2>

          {isDemo ? (
            <p className="text-sm text-[#4B5B6E] leading-relaxed">
              {t.settings.demoAccountNotice}
            </p>
          ) : (
            <div className="space-y-4">
              <div className="text-sm space-y-1">
                <p className="text-[#5C6B7D] text-xs">{t.settings.signedInEmail}</p>
                <p className="font-medium text-[#111D2C]">{userEmail}</p>
              </div>

              <div className="flex items-center gap-2 text-sm">
                {emailVerified ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-[#0F6A5B]" aria-hidden="true" />
                    <span className="text-[#0F6A5B] font-medium">{t.settings.emailVerified}</span>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-4 h-4 text-[#B4690E]" aria-hidden="true" />
                    <span className="text-[#8C520B] font-medium">{t.settings.emailNotVerified}</span>
                  </>
                )}
              </div>

              {verifyFeedback && (
                <p className="text-xs text-[#334155] bg-[#F6F8FA] border border-[#E2E6EC] rounded-lg px-3 py-2">
                  {verifyFeedback}
                </p>
              )}

              {!emailVerified && (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleResend}
                    disabled={busyVerify}
                    className="px-3.5 py-2 text-xs font-medium bg-[#0F6A5B] text-white rounded-lg hover:bg-[#0B5347] disabled:opacity-50"
                  >
                    {t.auth.resendVerification}
                  </button>
                  <button
                    type="button"
                    onClick={handleRefreshVerification}
                    disabled={busyVerify}
                    className="px-3.5 py-2 text-xs font-medium border border-[#D8DEE6] rounded-lg hover:bg-[#F3F6F9] disabled:opacity-50"
                  >
                    {t.settings.refreshVerificationBtn}
                  </button>
                </div>
              )}

              <div className="pt-3 border-t border-[#E8ECF2]">
                <button
                  type="button"
                  onClick={onSignOut}
                  className="px-4 py-2 text-xs font-medium text-[#B42318] border border-[#F3C6C2] rounded-lg hover:bg-[#FEF3F2]"
                >
                  {t.nav.signOut}
                </button>
              </div>
            </div>
          )}
        </section>

        <section className="bg-white border border-[#E2E6EC] rounded-xl p-6 space-y-5">
          <div>
            <h2 className="text-base font-semibold text-[#111D2C] mb-2">
              {t.settings.languageTitle}
            </h2>
            <div className="inline-flex items-center gap-1 p-1 bg-[#F1F4F8] rounded-lg">
              <button
                type="button"
                onClick={() => onLanguageChange('en')}
                className={`px-4 py-1.5 text-xs font-medium rounded-md transition-colors ${
                  language === 'en' ? 'bg-white text-[#111D2C] shadow-sm' : 'text-[#4B5B6E]'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => onLanguageChange('am')}
                className={`px-4 py-1.5 text-xs font-medium rounded-md transition-colors ${
                  language === 'am' ? 'bg-white text-[#111D2C] shadow-sm' : 'text-[#4B5B6E]'
                }`}
              >
                አማርኛ (Amharic)
              </button>
            </div>
          </div>

          <div className="border-t border-[#E8ECF2] pt-4 space-y-2 text-xs text-[#4B5B6E] leading-relaxed">
            <div className="flex items-center gap-2 text-[#111D2C] font-semibold">
              <Shield className="w-4 h-4 text-[#0F6A5B]" aria-hidden="true" />
              <span>{t.settings.privacyTitle}</span>
            </div>
            <p>{t.settings.offlineStatusText}</p>
            {lastSyncedAt && (
              <p className="text-[#5C6B7D]">
                {t.sync.lastSynced}: {new Date(lastSyncedAt).toLocaleString()}
              </p>
            )}
            <p>{t.settings.costNoticeText}</p>
            <p>{t.auth.sharedDeviceNotice}</p>
          </div>
        </section>
      </div>

      <p className="text-xs text-[#5C6B7D]">
        {t.brandName} · {t.tagline} · {t.developerCredit}
      </p>
    </div>
  );
}
