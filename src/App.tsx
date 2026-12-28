import { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import type { QueryDocumentSnapshot, DocumentData } from 'firebase/firestore';
import {
  auth,
  cacheInitNotice,
  cacheMode,
  isFirebaseConfigured,
  missingFirebaseKeys,
  testConnection,
} from './lib/firebase';
import { refreshAuthUser, resendVerificationForCurrentUser, signOutUser } from './lib/auth';
import {
  getLastSyncedAt,
  getStoredLanguage,
  isCacheStale,
  setLastSyncedAt,
  setStoredLanguage,
} from './lib/cache';
import {
  createBusinessProfile,
  createEquipment,
  createFinancialEstimate,
  createOutage,
  createSavedScenario,
  deleteEquipment,
  deleteFinancialEstimate,
  deleteOutage,
  deleteSavedScenario,
  ensureUserProfileDoc,
  fetchBusinesses,
  fetchContinuityPlans,
  fetchEquipment,
  fetchFinancialEstimates,
  fetchOutages,
  fetchSavedScenarios,
  getFriendlyFirestoreError,
  importBackupUnderCurrentUser,
  saveContinuityPlan,
  updateBusinessProfile,
  updateEquipment,
  updateOutage,
} from './lib/firestore';
import { translations } from './i18n/translations';
import type {
  AppLanguage,
  AppRoute,
  BusinessProfile,
  ContinuityPlan,
  EquipmentItem,
  FinancialEstimate,
  OutageRecord,
  SavedScenario,
  SyncStatusInfo,
  WorkspaceBackupPayload,
} from './types/models';
import { createDemoWorkspace } from './utils/demoData';
import { ConfigMissingScreen } from './components/ConfigMissingScreen';
import { AuthScreen } from './features/auth/AuthScreen';
import { BusinessOnboardingWizard } from './features/onboarding/BusinessOnboardingWizard';
import { AppLayout } from './components/AppLayout';
import { OverviewDashboard } from './features/dashboard/OverviewDashboard';
import { PowerWatchPage } from './features/powerwatch/PowerWatchPage';
import { SurvivalPlannerPage } from './features/planner/SurvivalPlannerPage';
import { FinancialImpactPage } from './features/impact/FinancialImpactPage';
import { ResilienceSimulatorPage } from './features/simulator/ResilienceSimulatorPage';
import { ReportsPage } from './features/reports/ReportsPage';
import { SettingsPage } from './features/settings/SettingsPage';

function makeLocalId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export default function App() {
  const [language, setLanguage] = useState<AppLanguage>(() => getStoredLanguage());
  const [authReady, setAuthReady] = useState(!isFirebaseConfigured);
  const [user, setUser] = useState<User | null>(null);
  const [isDemo, setIsDemo] = useState(false);
  const [activeRoute, setActiveRoute] = useState<AppRoute>('overview');
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  // Authenticated workspace state (cleared completely on sign-out!)
  const [business, setBusiness] = useState<BusinessProfile | null>(null);
  const [businessLoaded, setBusinessLoaded] = useState(false);
  const [outages, setOutages] = useState<OutageRecord[]>([]);
  const [outageCursor, setOutageCursor] = useState<QueryDocumentSnapshot<DocumentData> | null>(null);
  const [hasMoreOutages, setHasMoreOutages] = useState(false);
  const [loadingMoreOutages, setLoadingMoreOutages] = useState(false);
  const [equipment, setEquipment] = useState<EquipmentItem[]>([]);
  const [estimates, setEstimates] = useState<FinancialEstimate[]>([]);
  const [plans, setPlans] = useState<ContinuityPlan[]>([]);
  const [scenarios, setScenarios] = useState<SavedScenario[]>([]);

  // Demo workspace state (completely isolated in memory!)
  const [demoState, setDemoState] = useState(() => createDemoWorkspace());

  // Sync / connectivity metadata
  const [isOnline, setIsOnline] = useState(
    typeof navigator === 'undefined' ? true : navigator.onLine
  );
  const [sync, setSync] = useState<SyncStatusInfo>({
    state: typeof navigator === 'undefined' || navigator.onLine ? 'synced' : 'offline_cached',
    isOnline: typeof navigator === 'undefined' ? true : navigator.onLine,
    cacheMode,
    fromCache: false,
    lastSyncedAt: null,
    pendingCount: 0,
    errorMessage: null,
    conflictMessage: null,
  });

  const lastLoadUserRef = useRef<string | null>(null);
  const t = translations[language];

  const handleLanguageChange = useCallback((lang: AppLanguage) => {
    setLanguage(lang);
    setStoredLanguage(lang);
  }, []);

  useEffect(() => {
    document.title = 'PowerReady Ethiopia';
    document.documentElement.lang = language;
  }, [language]);

  const clearAuthenticatedData = useCallback(() => {
    setBusiness(null);
    setBusinessLoaded(false);
    setOutages([]);
    setOutageCursor(null);
    setHasMoreOutages(false);
    setEquipment([]);
    setEstimates([]);
    setPlans([]);
    setScenarios([]);
    lastLoadUserRef.current = null;
    setSync((prev) => ({
      ...prev,
      fromCache: false,
      lastSyncedAt: null,
      pendingCount: 0,
      errorMessage: null,
      conflictMessage: null,
    }));
  }, []);

  const loadBusinessSubcollections = useCallback(
    async (uid: string, bizId: string, forceServer: boolean) => {
      setSync((prev) => ({
        ...prev,
        state: forceServer ? 'saving' : prev.isOnline ? 'synced' : 'offline_cached',
        errorMessage: null,
      }));

      try {
        const storedLastSync = getLastSyncedAt(uid, bizId);
        const shouldRefreshServer =
          forceServer || (navigator.onLine && isCacheStale(storedLastSync));

        const [outRes, eqRes, estRes, planRes, scRes] = await Promise.all([
          fetchOutages(uid, bizId, { preferServer: shouldRefreshServer, pageSize: 50 }),
          fetchEquipment(uid, bizId, shouldRefreshServer),
          fetchFinancialEstimates(uid, bizId, shouldRefreshServer),
          fetchContinuityPlans(uid, bizId, shouldRefreshServer),
          fetchSavedScenarios(uid, bizId, shouldRefreshServer),
        ]);

        setOutages(outRes.items);
        setOutageCursor(outRes.lastDoc);
        setHasMoreOutages(outRes.hasMore);
        setEquipment(eqRes.data);
        setEstimates(estRes.data);
        setPlans(planRes.data);
        setScenarios(scRes.data);

        const anyPending =
          outRes.hasPendingWrites ||
          eqRes.hasPendingWrites ||
          estRes.hasPendingWrites ||
          planRes.hasPendingWrites ||
          scRes.hasPendingWrites;
        const fromCache =
          outRes.fromCache ||
          eqRes.fromCache ||
          estRes.fromCache ||
          planRes.fromCache ||
          scRes.fromCache;

        let syncedIso = storedLastSync;
        if (!fromCache && navigator.onLine) {
          syncedIso = new Date().toISOString();
          setLastSyncedAt(uid, bizId, syncedIso);
        }

        const pendingCount =
          outRes.items.filter((i) => i.hasPendingWrites).length +
          eqRes.data.filter((i) => i.hasPendingWrites).length +
          estRes.data.filter((i) => i.hasPendingWrites).length +
          planRes.data.filter((i) => i.hasPendingWrites).length +
          scRes.data.filter((i) => i.hasPendingWrites).length;

        setSync((prev) => ({
          ...prev,
          state: !navigator.onLine
            ? 'offline_cached'
            : anyPending
              ? 'pending_sync'
              : 'synced',
          fromCache,
          lastSyncedAt: syncedIso,
          pendingCount,
          errorMessage: null,
        }));
      } catch (error) {
        setSync((prev) => ({
          ...prev,
          state: navigator.onLine ? 'sync_failed' : 'offline_cached',
          errorMessage: getFriendlyFirestoreError(error),
        }));
      }
    },
    []
  );

  // Boot connectivity check once
  useEffect(() => {
    if (isFirebaseConfigured) {
      void testConnection();
    }
  }, []);

  // Online / offline listeners
  useEffect(() => {
    const onOnline = () => {
      setIsOnline(true);
      setSync((prev) => ({ ...prev, isOnline: true, state: 'synced' }));
      if (user && business && !isDemo) {
        void loadBusinessSubcollections(user.uid, business.id, true);
      }
    };
    const onOffline = () => {
      setIsOnline(false);
      setSync((prev) => ({ ...prev, isOnline: false, state: 'offline_cached' }));
    };
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, [user, business, isDemo, loadBusinessSubcollections]);

  // Single source of truth: onAuthStateChanged
  useEffect(() => {
    if (!auth) {
      setAuthReady(true);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      if (!nextUser) {
        setUser(null);
        clearAuthenticatedData();
        setAuthReady(true);
        return;
      }

      setIsDemo(false);
      setUser(nextUser);
      setAuthReady(true);

      if (lastLoadUserRef.current === nextUser.uid) return;
      lastLoadUserRef.current = nextUser.uid;

      try {
        await ensureUserProfileDoc({
          uid: nextUser.uid,
          email: nextUser.email ?? '',
          displayName: nextUser.displayName ?? '',
          emailVerified: nextUser.emailVerified,
        });
      } catch {
        // Non-blocking if offline during initial sign-in restore
      }

      try {
        const bizRes = await fetchBusinesses(nextUser.uid, false);
        const primary = bizRes.data[0] ?? null;
        setBusiness(primary);
        setBusinessLoaded(true);
        if (primary) {
          await loadBusinessSubcollections(nextUser.uid, primary.id, false);
        }
      } catch (error) {
        setBusinessLoaded(true);
        setSync((prev) => ({
          ...prev,
          state: navigator.onLine ? 'sync_failed' : 'offline_cached',
          errorMessage: getFriendlyFirestoreError(error),
        }));
      }
    });

    return unsubscribe;
  }, [clearAuthenticatedData, loadBusinessSubcollections]);

  const handleRefresh = useCallback(() => {
    if (!user || !business || isDemo) return;
    void loadBusinessSubcollections(user.uid, business.id, true);
  }, [user, business, isDemo, loadBusinessSubcollections]);

  const handleSignOut = useCallback(async () => {
    await signOutUser();
    clearAuthenticatedData();
    setAuthNotice(null);
    setActiveRoute('overview');
  }, [clearAuthenticatedData]);

  const handleEnterDemo = () => {
    setDemoState(createDemoWorkspace());
    setIsDemo(true);
    setActiveRoute('overview');
  };

  const handleResetDemo = () => {
    setDemoState(createDemoWorkspace());
  };

  const handleExitDemo = () => {
    setIsDemo(false);
    setActiveRoute('overview');
  };

  // Mark local write sync status helper
  const markWriteResult = (pendingSync: boolean) => {
    setSync((prev) => ({
      ...prev,
      state: pendingSync ? 'pending_sync' : isOnline ? 'synced' : 'offline_cached',
      lastSyncedAt: !pendingSync && isOnline ? new Date().toISOString() : prev.lastSyncedAt,
      pendingCount: pendingSync ? prev.pendingCount + 1 : prev.pendingCount,
      errorMessage: null,
    }));
  };

  // Missing Firebase config screen (unless exploring isolated Demo Mode)
  if (!isFirebaseConfigured && !isDemo) {
    return (
      <ConfigMissingScreen
        missingKeys={missingFirebaseKeys}
        onTryDemo={handleEnterDemo}
      />
    );
  }

  // Initial auth readiness gate
  if (!authReady && !isDemo) {
    return (
      <div className="min-h-screen bg-[#F6F8FA] flex items-center justify-center p-6">
        <div className="text-center space-y-2">
          <p className="text-base font-semibold text-[#0F1B2D]">{t.brandName}</p>
          <p className="text-sm text-[#5C6B7D]">{t.auth.loadingSession}</p>
        </div>
      </div>
    );
  }

  // Auth screens when signed out and not in demo mode
  if (!user && !isDemo) {
    return (
      <AuthScreen
        t={t}
        language={language}
        onLanguageChange={handleLanguageChange}
        onTryDemo={handleEnterDemo}
        onAuthNotice={(msg) => setAuthNotice(msg)}
      />
    );
  }

  // Loading business profile for real user
  if (!isDemo && !businessLoaded) {
    return (
      <div className="min-h-screen bg-[#F6F8FA] flex items-center justify-center p-6">
        <p className="text-sm text-[#5C6B7D]">{t.common.loading}</p>
      </div>
    );
  }

  // First-time business setup wizard
  if (!isDemo && user && !business) {
    return (
      <BusinessOnboardingWizard
        t={t}
        onSignOut={handleSignOut}
        onSubmit={async (data) => {
          setSync((prev) => ({ ...prev, state: 'saving' }));
          const res = await createBusinessProfile(user.uid, data);
          setBusiness(res.business);
          markWriteResult(res.pendingSync);
          if (!res.pendingSync) {
            setLastSyncedAt(user.uid, res.business.id, new Date().toISOString());
          }
          setActiveRoute('overview');
        }}
      />
    );
  }

  // Active workspace data source (isolated demo vs real Firestore)
  const activeBusiness = isDemo ? demoState.business : business!;
  const activeOutages = isDemo ? demoState.outages : outages;
  const activeEquipment = isDemo ? demoState.equipment : equipment;
  const activeEstimates = isDemo ? demoState.financialEstimates : estimates;
  const activePlans = isDemo ? demoState.continuityPlans : plans;
  const activeScenarios = isDemo ? demoState.savedScenarios : scenarios;

  // CRUD Handlers (cleanly separated between demo memory and Firestore)
  const handleUpdateBusiness = async (
    input: Omit<BusinessProfile, 'id' | 'createdAt' | 'updatedAt' | 'hasPendingWrites'>
  ) => {
    if (isDemo) {
      setDemoState((prev) => ({
        ...prev,
        business: { ...prev.business, ...input, updatedAt: new Date().toISOString() },
      }));
      return;
    }
    if (!user || !business) return;
    setSync((prev) => ({ ...prev, state: 'saving', conflictMessage: null }));
    const res = await updateBusinessProfile(user.uid, business.id, input, business.updatedAt);
    setBusiness((prev) =>
      prev
        ? {
            ...prev,
            ...input,
            updatedAt: new Date().toISOString(),
            hasPendingWrites: res.pendingSync,
          }
        : prev
    );
    if (res.conflictDetected) {
      setSync((prev) => ({
        ...prev,
        conflictMessage: t.sync.conflictNotice,
      }));
    }
    markWriteResult(res.pendingSync);
  };

  const handleCreateOutage = async (
    input: Omit<OutageRecord, 'id' | 'createdAt' | 'updatedAt' | 'hasPendingWrites'>
  ) => {
    if (isDemo) {
      const now = new Date().toISOString();
      setDemoState((prev) => ({
        ...prev,
        outages: [{ id: makeLocalId('demo-out'), ...input, createdAt: now, updatedAt: now }, ...prev.outages],
      }));
      return;
    }
    if (!user || !business) return;
    setSync((prev) => ({ ...prev, state: 'saving' }));
    const { record, pendingSync } = await createOutage(user.uid, business.id, input);
    setOutages((prev) => [record, ...prev]);
    markWriteResult(pendingSync);
  };

  const handleUpdateOutage = async (
    id: string,
    input: Omit<OutageRecord, 'id' | 'createdAt' | 'updatedAt' | 'hasPendingWrites'>
  ) => {
    if (isDemo) {
      setDemoState((prev) => ({
        ...prev,
        outages: prev.outages.map((o) =>
          o.id === id ? { ...o, ...input, updatedAt: new Date().toISOString() } : o
        ),
      }));
      return;
    }
    if (!user || !business) return;
    setSync((prev) => ({ ...prev, state: 'saving' }));
    const { pendingSync } = await updateOutage(user.uid, business.id, id, input);
    setOutages((prev) =>
      prev.map((o) =>
        o.id === id
          ? { ...o, ...input, updatedAt: new Date().toISOString(), hasPendingWrites: pendingSync }
          : o
      )
    );
    markWriteResult(pendingSync);
  };

  const handleDeleteOutage = async (id: string) => {
    if (isDemo) {
      setDemoState((prev) => ({ ...prev, outages: prev.outages.filter((o) => o.id !== id) }));
      return;
    }
    if (!user || !business) return;
    setSync((prev) => ({ ...prev, state: 'saving' }));
    const pendingSync = await deleteOutage(user.uid, business.id, id);
    setOutages((prev) => prev.filter((o) => o.id !== id));
    markWriteResult(pendingSync);
  };

  const handleLoadMoreOutages = async () => {
    if (isDemo || !user || !business || !outageCursor || loadingMoreOutages) return;
    setLoadingMoreOutages(true);
    try {
      const res = await fetchOutages(user.uid, business.id, {
        preferServer: isOnline,
        pageSize: 50,
        cursor: outageCursor,
      });
      setOutages((prev) => {
        const seen = new Set(prev.map((p) => p.id));
        return [...prev, ...res.items.filter((i) => !seen.has(i.id))];
      });
      setOutageCursor(res.lastDoc);
      setHasMoreOutages(res.hasMore);
    } finally {
      setLoadingMoreOutages(false);
    }
  };

  const handleCreateEquipment = async (
    input: Omit<EquipmentItem, 'id' | 'createdAt' | 'updatedAt' | 'hasPendingWrites'>
  ) => {
    if (isDemo) {
      const now = new Date().toISOString();
      setDemoState((prev) => ({
        ...prev,
        equipment: [{ id: makeLocalId('demo-eq'), ...input, createdAt: now, updatedAt: now }, ...prev.equipment],
      }));
      return;
    }
    if (!user || !business) return;
    setSync((prev) => ({ ...prev, state: 'saving' }));
    const { item, pendingSync } = await createEquipment(user.uid, business.id, input);
    setEquipment((prev) => [item, ...prev]);
    markWriteResult(pendingSync);
  };

  const handleUpdateEquipment = async (
    id: string,
    input: Omit<EquipmentItem, 'id' | 'createdAt' | 'updatedAt' | 'hasPendingWrites'>
  ) => {
    if (isDemo) {
      setDemoState((prev) => ({
        ...prev,
        equipment: prev.equipment.map((e) =>
          e.id === id ? { ...e, ...input, updatedAt: new Date().toISOString() } : e
        ),
      }));
      return;
    }
    if (!user || !business) return;
    setSync((prev) => ({ ...prev, state: 'saving' }));
    const { pendingSync } = await updateEquipment(user.uid, business.id, id, input);
    setEquipment((prev) =>
      prev.map((e) =>
        e.id === id
          ? { ...e, ...input, updatedAt: new Date().toISOString(), hasPendingWrites: pendingSync }
          : e
      )
    );
    markWriteResult(pendingSync);
  };

  const handleDeleteEquipment = async (id: string) => {
    if (isDemo) {
      setDemoState((prev) => ({ ...prev, equipment: prev.equipment.filter((e) => e.id !== id) }));
      return;
    }
    if (!user || !business) return;
    setSync((prev) => ({ ...prev, state: 'saving' }));
    const pendingSync = await deleteEquipment(user.uid, business.id, id);
    setEquipment((prev) => prev.filter((e) => e.id !== id));
    markWriteResult(pendingSync);
  };

  const handleSavePlan = async (
    existingPlanId: string | null,
    input: { title: string; checklistItems: string[]; completedItems: string[]; markReviewed?: boolean }
  ) => {
    if (isDemo) {
      const now = new Date().toISOString();
      setDemoState((prev) => {
        const updatedPlan: ContinuityPlan = {
          id: existingPlanId ?? makeLocalId('demo-plan'),
          title: input.title,
          checklistItems: input.checklistItems,
          completedItems: input.completedItems,
          reviewedAt: now,
          createdAt: prev.continuityPlans[0]?.createdAt ?? now,
          updatedAt: now,
        };
        return { ...prev, continuityPlans: [updatedPlan] };
      });
      return;
    }
    if (!user || !business) return;
    setSync((prev) => ({ ...prev, state: 'saving' }));
    const { plan, pendingSync } = await saveContinuityPlan(
      user.uid,
      business.id,
      existingPlanId,
      input
    );
    setPlans((prev) => {
      const rest = prev.filter((p) => p.id !== plan.id);
      return [plan, ...rest];
    });
    markWriteResult(pendingSync);
  };

  const handleCreateEstimate = async (
    input: Omit<FinancialEstimate, 'id' | 'createdAt' | 'hasPendingWrites'>
  ) => {
    if (isDemo) {
      setDemoState((prev) => ({
        ...prev,
        financialEstimates: [
          { id: makeLocalId('demo-est'), ...input, createdAt: new Date().toISOString() },
          ...prev.financialEstimates,
        ],
      }));
      return;
    }
    if (!user || !business) return;
    setSync((prev) => ({ ...prev, state: 'saving' }));
    const { estimate, pendingSync } = await createFinancialEstimate(user.uid, business.id, input);
    setEstimates((prev) => [estimate, ...prev]);
    markWriteResult(pendingSync);
  };

  const handleDeleteEstimate = async (id: string) => {
    if (isDemo) {
      setDemoState((prev) => ({
        ...prev,
        financialEstimates: prev.financialEstimates.filter((e) => e.id !== id),
      }));
      return;
    }
    if (!user || !business) return;
    setSync((prev) => ({ ...prev, state: 'saving' }));
    const pendingSync = await deleteFinancialEstimate(user.uid, business.id, id);
    setEstimates((prev) => prev.filter((e) => e.id !== id));
    markWriteResult(pendingSync);
  };

  const handleSaveScenario = async (
    input: Omit<SavedScenario, 'id' | 'createdAt' | 'hasPendingWrites'>
  ) => {
    if (isDemo) {
      setDemoState((prev) => ({
        ...prev,
        savedScenarios: [
          { id: makeLocalId('demo-sc'), ...input, createdAt: new Date().toISOString() },
          ...prev.savedScenarios,
        ],
      }));
      return;
    }
    if (!user || !business) return;
    setSync((prev) => ({ ...prev, state: 'saving' }));
    const { scenario, pendingSync } = await createSavedScenario(user.uid, business.id, input);
    setScenarios((prev) => [scenario, ...prev]);
    markWriteResult(pendingSync);
  };

  const handleDeleteScenario = async (id: string) => {
    if (isDemo) {
      setDemoState((prev) => ({
        ...prev,
        savedScenarios: prev.savedScenarios.filter((s) => s.id !== id),
      }));
      return;
    }
    if (!user || !business) return;
    setSync((prev) => ({ ...prev, state: 'saving' }));
    const pendingSync = await deleteSavedScenario(user.uid, business.id, id);
    setScenarios((prev) => prev.filter((s) => s.id !== id));
    markWriteResult(pendingSync);
  };

  const handleImportBackup = async (payload: WorkspaceBackupPayload) => {
    if (isDemo) {
      const now = new Date().toISOString();
      setDemoState((prev) => ({
        business: { ...prev.business, ...payload.business, updatedAt: now },
        outages: [
          ...payload.outages.map((o) => ({
            ...o,
            id: makeLocalId('demo-imp-out'),
            createdAt: now,
            updatedAt: now,
          })),
          ...prev.outages,
        ],
        equipment: [
          ...payload.equipment.map((eq) => ({
            ...eq,
            id: makeLocalId('demo-imp-eq'),
            createdAt: now,
            updatedAt: now,
          })),
          ...prev.equipment,
        ],
        financialEstimates: [
          ...payload.financialEstimates.map((est) => ({
            ...est,
            id: makeLocalId('demo-imp-est'),
            createdAt: now,
          })),
          ...prev.financialEstimates,
        ],
        continuityPlans: [
          ...payload.continuityPlans.map((pl) => ({
            ...pl,
            id: makeLocalId('demo-imp-plan'),
            reviewedAt: pl.reviewedAt ?? now,
            createdAt: now,
            updatedAt: now,
          })),
          ...prev.continuityPlans,
        ],
        savedScenarios: [
          ...payload.savedScenarios.map((sc) => ({
            ...sc,
            id: makeLocalId('demo-imp-sc'),
            createdAt: now,
          })),
          ...prev.savedScenarios,
        ],
      }));
      return;
    }
    if (!user || !business) return;
    setSync((prev) => ({ ...prev, state: 'saving' }));
    await importBackupUnderCurrentUser(user.uid, business.id, payload);
    setBusiness((prev) => (prev ? { ...prev, ...payload.business } : prev));
    await loadBusinessSubcollections(user.uid, business.id, true);
  };

  const handleCheckVerification = async () => {
    const refreshed = await refreshAuthUser();
    if (refreshed) {
      setUser({ ...refreshed } as User);
      await ensureUserProfileDoc({
        uid: refreshed.uid,
        email: refreshed.email ?? '',
        displayName: refreshed.displayName ?? '',
        emailVerified: refreshed.emailVerified,
      });
    }
  };

  return (
    <AppLayout
      activeRoute={activeRoute}
      onNavigate={setActiveRoute}
      business={activeBusiness}
      userEmail={isDemo ? null : user?.email ?? null}
      emailVerified={isDemo ? true : Boolean(user?.emailVerified)}
      isDemo={isDemo}
      language={language}
      onLanguageChange={handleLanguageChange}
      sync={sync}
      t={t}
      cacheInitNotice={isDemo ? null : cacheInitNotice}
      authNotice={authNotice}
      onDismissAuthNotice={() => setAuthNotice(null)}
      onResendVerification={resendVerificationForCurrentUser}
      onRefresh={handleRefresh}
      onRetrySync={handleRefresh}
      onSignOut={handleSignOut}
      onResetDemo={handleResetDemo}
      onExitDemo={handleExitDemo}
    >
      {activeRoute === 'overview' && (
        <OverviewDashboard
          t={t}
          business={activeBusiness}
          outages={activeOutages}
          equipment={activeEquipment}
          estimates={activeEstimates}
          plans={activePlans}
          isDemo={isDemo}
          onNavigate={setActiveRoute}
        />
      )}

      {activeRoute === 'powerwatch' && (
        <PowerWatchPage
          t={t}
          outages={activeOutages}
          hasMore={isDemo ? false : hasMoreOutages}
          loadingMore={loadingMoreOutages}
          onLoadMore={handleLoadMoreOutages}
          onCreate={handleCreateOutage}
          onUpdate={handleUpdateOutage}
          onDelete={handleDeleteOutage}
        />
      )}

      {activeRoute === 'planner' && (
        <SurvivalPlannerPage
          t={t}
          business={activeBusiness}
          equipment={activeEquipment}
          plans={activePlans}
          onCreateEquipment={handleCreateEquipment}
          onUpdateEquipment={handleUpdateEquipment}
          onDeleteEquipment={handleDeleteEquipment}
          onSavePlan={handleSavePlan}
        />
      )}

      {activeRoute === 'impact' && (
        <FinancialImpactPage
          t={t}
          business={activeBusiness}
          estimates={activeEstimates}
          onCreateEstimate={handleCreateEstimate}
          onDeleteEstimate={handleDeleteEstimate}
        />
      )}

      {activeRoute === 'simulator' && (
        <ResilienceSimulatorPage
          t={t}
          business={activeBusiness}
          equipment={activeEquipment}
          savedScenarios={activeScenarios}
          onSaveScenario={handleSaveScenario}
          onDeleteScenario={handleDeleteScenario}
        />
      )}

      {activeRoute === 'reports' && (
        <ReportsPage
          t={t}
          business={activeBusiness}
          outages={activeOutages}
          equipment={activeEquipment}
          estimates={activeEstimates}
          plans={activePlans}
          scenarios={activeScenarios}
          isDemo={isDemo}
          onImportBackup={handleImportBackup}
        />
      )}

      {activeRoute === 'settings' && (
        <SettingsPage
          t={t}
          business={activeBusiness}
          userEmail={isDemo ? null : user?.email ?? null}
          emailVerified={isDemo ? true : Boolean(user?.emailVerified)}
          isDemo={isDemo}
          language={language}
          cacheMode={cacheMode}
          lastSyncedAt={sync.lastSyncedAt}
          onLanguageChange={handleLanguageChange}
          onUpdateBusiness={handleUpdateBusiness}
          onResendVerification={resendVerificationForCurrentUser}
          onCheckVerification={handleCheckVerification}
          onSignOut={handleSignOut}
        />
      )}
    </AppLayout>
  );
}
