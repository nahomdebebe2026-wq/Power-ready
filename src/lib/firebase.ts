import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import {
  initializeAuth,
  getAuth,
  browserLocalPersistence,
  inMemoryPersistence,
  type Auth,
} from 'firebase/auth';
import {
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  persistentSingleTabManager,
  memoryLocalCache,
  doc,
  getDocFromServer,
  type Firestore,
} from 'firebase/firestore';
import type { CacheMode } from '../types/models';
import appletConfig from '../../firebase-applet-config.json';

interface ResolvedFirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  appId: string;
  databaseId?: string;
}

const env = import.meta.env;

function resolveConfig(): {
  config: ResolvedFirebaseConfig | null;
  missingKeys: string[];
  source: 'env' | 'applet' | 'none';
} {
  const hasAnyEnv = Boolean(
    env.VITE_FIREBASE_API_KEY ||
      env.VITE_FIREBASE_AUTH_DOMAIN ||
      env.VITE_FIREBASE_PROJECT_ID ||
      env.VITE_FIREBASE_APP_ID
  );

  if (hasAnyEnv) {
    const missing: string[] = [];
    if (!env.VITE_FIREBASE_API_KEY) missing.push('VITE_FIREBASE_API_KEY');
    if (!env.VITE_FIREBASE_AUTH_DOMAIN) missing.push('VITE_FIREBASE_AUTH_DOMAIN');
    if (!env.VITE_FIREBASE_PROJECT_ID) missing.push('VITE_FIREBASE_PROJECT_ID');
    if (!env.VITE_FIREBASE_APP_ID) missing.push('VITE_FIREBASE_APP_ID');

    if (missing.length > 0) {
      return { config: null, missingKeys: missing, source: 'env' };
    }

    return {
      config: {
        apiKey: String(env.VITE_FIREBASE_API_KEY),
        authDomain: String(env.VITE_FIREBASE_AUTH_DOMAIN),
        projectId: String(env.VITE_FIREBASE_PROJECT_ID),
        appId: String(env.VITE_FIREBASE_APP_ID),
        databaseId: env.VITE_FIREBASE_DATABASE_ID ? String(env.VITE_FIREBASE_DATABASE_ID) : undefined,
      },
      missingKeys: [],
      source: 'env',
    };
  }

  // Fallback to AI Studio provisioned firebase-applet-config.json
  const fallback = appletConfig as {
    apiKey?: string;
    authDomain?: string;
    projectId?: string;
    appId?: string;
    firestoreDatabaseId?: string;
  };

  const missing: string[] = [];
  if (!fallback?.apiKey) missing.push('VITE_FIREBASE_API_KEY');
  if (!fallback?.authDomain) missing.push('VITE_FIREBASE_AUTH_DOMAIN');
  if (!fallback?.projectId || fallback.projectId === 'remixed-project-id') {
    missing.push('VITE_FIREBASE_PROJECT_ID');
  }
  if (!fallback?.appId) missing.push('VITE_FIREBASE_APP_ID');

  if (missing.length > 0) {
    return { config: null, missingKeys: missing, source: 'none' };
  }

  return {
    config: {
      apiKey: fallback.apiKey!,
      authDomain: fallback.authDomain!,
      projectId: fallback.projectId!,
      appId: fallback.appId!,
      databaseId: fallback.firestoreDatabaseId || undefined,
    },
    missingKeys: [],
    source: 'applet',
  };
}

const resolved = resolveConfig();

export const isFirebaseConfigured = resolved.config !== null;
export const missingFirebaseKeys = resolved.missingKeys;
export const firebaseConfigSource = resolved.source;
export const firebaseProjectId = resolved.config?.projectId ?? null;
export const firestoreDatabaseId = resolved.config?.databaseId ?? null;

let appInstance: FirebaseApp | null = null;
let authInstance: Auth | null = null;
let dbInstance: Firestore | null = null;
let activeCacheMode: CacheMode = 'memory';
let cacheNoticeMessage: string | null = null;

if (resolved.config) {
  appInstance = getApps().length > 0 ? getApps()[0] : initializeApp(resolved.config);

  try {
    authInstance = initializeAuth(appInstance, {
      persistence: [browserLocalPersistence, inMemoryPersistence],
    });
  } catch {
    authInstance = getAuth(appInstance);
  }

  // Initialize Firestore ONCE with persistent local IndexedDB cache and graceful fallback
  const initDb = (mode: CacheMode): Firestore => {
    const dbId = resolved.config!.databaseId;
    if (mode === 'multi-tab') {
      const settings = {
        localCache: persistentLocalCache({
          tabManager: persistentMultipleTabManager(),
        }),
      };
      return dbId ? initializeFirestore(appInstance!, settings, dbId) : initializeFirestore(appInstance!, settings);
    }
    if (mode === 'single-tab') {
      const settings = {
        localCache: persistentLocalCache({
          tabManager: persistentSingleTabManager({}),
        }),
      };
      return dbId ? initializeFirestore(appInstance!, settings, dbId) : initializeFirestore(appInstance!, settings);
    }
    const settings = {
      localCache: memoryLocalCache(),
    };
    return dbId ? initializeFirestore(appInstance!, settings, dbId) : initializeFirestore(appInstance!, settings);
  };

  try {
    dbInstance = initDb('multi-tab');
    activeCacheMode = 'multi-tab';
  } catch {
    try {
      dbInstance = initDb('single-tab');
      activeCacheMode = 'single-tab';
      cacheNoticeMessage = 'Multi-tab offline persistence is unavailable in this browser. Using single-tab offline cache.';
    } catch {
      dbInstance = initDb('memory');
      activeCacheMode = 'memory';
      cacheNoticeMessage = 'Browser IndexedDB persistence is unavailable. Records are cached in memory for this session only.';
    }
  }
}

export const firebaseApp = appInstance;
export const auth = authInstance;
export const db = dbInstance;
export const cacheMode: CacheMode = activeCacheMode;
export const cacheInitNotice: string | null = cacheNoticeMessage;

let connectionTested = false;

/**
 * Startup connectivity check. Permission denial confirms the server responded
 * under default-deny rules; "client is offline" surfaces misconfiguration.
 */
export async function testConnection(): Promise<boolean> {
  if (!db || connectionTested || (typeof navigator !== 'undefined' && !navigator.onLine)) {
    return false;
  }
  connectionTested = true;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.toLowerCase().includes('the client is offline')) {
      console.error('Firestore appears offline. Please check your Firebase configuration.');
      return false;
    }
    return true;
  }
}
