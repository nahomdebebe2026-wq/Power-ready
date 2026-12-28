import { useState, type ReactNode } from 'react';
import {
  Activity,
  BarChart3,
  Calculator,
  ClipboardList,
  FileText,
  LogOut,
  Menu,
  Settings,
  Sliders,
  X,
  Zap,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import type { AppLanguage, AppRoute, BusinessProfile, SyncStatusInfo } from '../types/models';
import type { TranslationDictionary } from '../i18n/translations';
import { SyncStatusControl } from './SyncBanner';

interface AppLayoutProps {
  activeRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  business: BusinessProfile;
  userEmail: string | null;
  emailVerified: boolean;
  isDemo: boolean;
  language: AppLanguage;
  onLanguageChange: (lang: AppLanguage) => void;
  sync: SyncStatusInfo;
  t: TranslationDictionary;
  cacheInitNotice: string | null;
  authNotice: string | null;
  onDismissAuthNotice: () => void;
  onResendVerification: () => Promise<void>;
  onRefresh: () => void;
  onRetrySync: () => void;
  onSignOut: () => void;
  onResetDemo: () => void;
  onExitDemo: () => void;
  children: ReactNode;
}

const NAV_ITEMS: Array<{
  id: AppRoute;
  icon: typeof BarChart3;
  key: 'overview' | 'powerwatch' | 'planner' | 'impact' | 'simulator' | 'reports' | 'settings';
}> = [
  { id: 'overview', icon: BarChart3, key: 'overview' },
  { id: 'powerwatch', icon: Activity, key: 'powerwatch' },
  { id: 'planner', icon: ClipboardList, key: 'planner' },
  { id: 'impact', icon: Calculator, key: 'impact' },
  { id: 'simulator', icon: Sliders, key: 'simulator' },
  { id: 'reports', icon: FileText, key: 'reports' },
  { id: 'settings', icon: Settings, key: 'settings' },
];

export function AppLayout({
  activeRoute,
  onNavigate,
  business,
  userEmail,
  emailVerified,
  isDemo,
  language,
  onLanguageChange,
  sync,
  t,
  cacheInitNotice,
  authNotice,
  onDismissAuthNotice,
  onResendVerification,
  onRefresh,
  onRetrySync,
  onSignOut,
  onResetDemo,
  onExitDemo,
  children,
}: AppLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [resending, setResending] = useState(false);
  const [verifyMsg, setVerifyMsg] = useState<string | null>(null);

  const handleResend = async () => {
    setResending(true);
    setVerifyMsg(null);
    try {
      await onResendVerification();
      setVerifyMsg(t.auth.verificationSent);
    } catch {
      setVerifyMsg(t.auth.verificationSendFailed);
    } finally {
      setResending(false);
    }
  };

  const handleNavClick = (route: AppRoute) => {
    onNavigate(route);
    setMobileMenuOpen(false);
  };

  const bizTypeLabel = t.enums.businessTypes[business.businessType] ?? business.businessType;

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#0F1B2D] text-[#E6ECF3]">
      <div className="px-5 py-5 border-b border-white/10 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-[#1A2D47] border border-white/10 flex items-center justify-center shrink-0">
            <Zap className="w-4 h-4 text-[#D49B38]" aria-hidden="true" />
          </div>
          <span className="font-semibold text-[15px] tracking-tight text-white truncate whitespace-nowrap">
            {t.brandName}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          aria-label={t.nav.closeMenu}
          className="lg:hidden p-1.5 text-[#CBD5E1] hover:text-white"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>

      <div className="px-5 py-3.5 border-b border-white/10">
        <p className="text-sm font-medium text-white truncate">{business.businessName}</p>
        <p className="text-xs text-[#9FB0C4] truncate mt-0.5">
          {bizTypeLabel} · {business.city}
        </p>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Main navigation">
        {NAV_ITEMS.map(({ id, icon: Icon, key }) => {
          const active = activeRoute === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => handleNavClick(id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors text-left ${
                active
                  ? 'bg-[#0F6A5B] text-white'
                  : 'text-[#C6D2E0] hover:bg-white/5 hover:text-white'
              }`}
              aria-current={active ? 'page' : undefined}
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{t.nav[key]}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/10 space-y-3">
        <div className="flex items-center gap-1 p-1 bg-white/5 rounded-lg">
          <button
            type="button"
            onClick={() => onLanguageChange('en')}
            className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors ${
              language === 'en' ? 'bg-white text-[#0F1B2D]' : 'text-[#C6D2E0] hover:text-white'
            }`}
          >
            English
          </button>
          <button
            type="button"
            onClick={() => onLanguageChange('am')}
            className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors ${
              language === 'am' ? 'bg-white text-[#0F1B2D]' : 'text-[#C6D2E0] hover:text-white'
            }`}
          >
            አማርኛ
          </button>
        </div>

        {isDemo ? (
          <button
            type="button"
            onClick={onExitDemo}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-white bg-white/10 hover:bg-white/15 rounded-lg transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.exitDemo}</span>
          </button>
        ) : (
          <div className="space-y-2">
            {userEmail && (
              <p className="text-[11px] text-[#9FB0C4] truncate px-1" title={userEmail}>
                {userEmail}
              </p>
            )}
            <button
              type="button"
              onClick={onSignOut}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-[#E6ECF3] bg-white/10 hover:bg-white/15 rounded-lg transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.nav.signOut}</span>
            </button>
          </div>
        )}

        <p className="text-[11px] text-[#8FA2B8] text-center pt-1">
          {t.developerCredit}
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F6F8FA] flex">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0 lg:fixed lg:inset-y-0 lg:left-0 no-print">
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden no-print" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-[#0F1B2D]/60"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 w-72 max-w-[85vw] z-10">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main viewport */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0 print-full-width">
        <header className="sticky top-0 z-30 bg-white border-b border-[#E2E6EC] px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label={t.nav.openMenu}
              className="lg:hidden p-1.5 -ml-1.5 text-[#334155] hover:text-[#111D2C] rounded-md"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
            <span className="text-sm font-medium text-[#5C6B7D] truncate whitespace-nowrap">
              {t.nav[NAV_ITEMS.find((n) => n.id === activeRoute)?.key ?? 'overview']}
            </span>
          </div>

          <SyncStatusControl
            sync={sync}
            t={t}
            isDemo={isDemo}
            onRefresh={onRefresh}
            onRetry={onRetrySync}
          />
        </header>

        {/* Sample Example Mode Banner */}
        {isDemo && (
          <div className="bg-[#FFF7E6] border-b border-[#F2D399] px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs text-[#6B4200]">
            <div className="flex items-center gap-2 font-medium">
              <AlertTriangle className="w-4 h-4 shrink-0 text-[#B4690E]" aria-hidden="true" />
              <span>{t.demoBanner}</span>
            </div>
            <div className="flex items-center gap-3 no-print">
              <button
                type="button"
                onClick={onResetDemo}
                className="font-medium underline hover:text-[#4A2E00] whitespace-nowrap"
              >
                {t.demoReset}
              </button>
              <button
                type="button"
                onClick={onExitDemo}
                className="font-medium underline hover:text-[#4A2E00] whitespace-nowrap"
              >
                {t.exitDemo}
              </button>
            </div>
          </div>
        )}

        {/* Email verification reminder */}
        {!isDemo && !emailVerified && (
          <div className="bg-[#FFFBEB] border-b border-[#F3E1A4] px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs text-[#734A08] no-print">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-[#B4690E]" aria-hidden="true" />
              <span>{verifyMsg ?? t.auth.emailVerifiedWarning}</span>
            </div>
            <button
              type="button"
              onClick={handleResend}
              disabled={resending}
              className="font-semibold text-[#0F6A5B] hover:underline disabled:opacity-50 whitespace-nowrap"
            >
              {resending ? t.common.loading : t.auth.resendVerification}
            </button>
          </div>
        )}

        {/* Notices */}
        {(authNotice || cacheInitNotice || sync.conflictMessage || sync.errorMessage) && (
          <div className="px-4 sm:px-6 lg:px-8 pt-4 space-y-2 no-print">
            {authNotice && (
              <div className="flex items-center justify-between gap-3 p-3 text-xs text-[#0F6A5B] bg-[#EDF7F5] border border-[#B8E0D8] rounded-lg">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{authNotice}</span>
                </div>
                <button
                  type="button"
                  onClick={onDismissAuthNotice}
                  className="text-[#0F6A5B] hover:text-[#0B5347] font-medium"
                >
                  {t.sync.dismiss}
                </button>
              </div>
            )}
            {cacheInitNotice && (
              <div className="p-3 text-xs text-[#734A08] bg-[#FFFBEB] border border-[#F3E1A4] rounded-lg">
                {cacheInitNotice}
              </div>
            )}
            {sync.conflictMessage && (
              <div className="p-3 text-xs text-[#734A08] bg-[#FFFBEB] border border-[#F3E1A4] rounded-lg">
                {sync.conflictMessage}
              </div>
            )}
            {sync.errorMessage && (
              <div className="p-3 text-xs text-[#B42318] bg-[#FEF3F2] border border-[#F3C6C2] rounded-lg">
                {sync.errorMessage}
              </div>
            )}
          </div>
        )}

        {/* Page Content */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {children}
        </main>

        <footer className="px-4 sm:px-6 lg:px-8 py-5 border-t border-[#E2E6EC] text-xs text-[#5C6B7D] flex flex-col sm:flex-row items-center justify-between gap-2 no-print">
          <span>
            {t.brandName} · {t.tagline}
          </span>
          <span>{t.developerCredit}</span>
        </footer>
      </div>
    </div>
  );
}
