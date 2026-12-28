const SYNC_META_PREFIX = 'powerready_sync_meta_v1:';
const LANG_KEY = 'powerready_language_v1';
export const STALE_THRESHOLD_MS = 10 * 60 * 1000; // 10 minutes

export function getSyncMetaKey(uid: string, businessId: string): string {
  return `${SYNC_META_PREFIX}${uid}:${businessId}`;
}

export function getLastSyncedAt(uid: string, businessId: string): string | null {
  try {
    return window.localStorage.getItem(getSyncMetaKey(uid, businessId));
  } catch {
    return null;
  }
}

export function setLastSyncedAt(uid: string, businessId: string, iso: string): void {
  try {
    window.localStorage.setItem(getSyncMetaKey(uid, businessId), iso);
  } catch {
    // Non-fatal when localStorage is blocked
  }
}

export function clearUserSyncMeta(uid: string): void {
  try {
    const keysToDelete: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith(`${SYNC_META_PREFIX}${uid}:`)) {
        keysToDelete.push(k);
      }
    }
    for (const k of keysToDelete) {
      window.localStorage.removeItem(k);
    }
  } catch {
    // Non-fatal
  }
}

export function isCacheStale(lastSyncedAt: string | null, thresholdMs = STALE_THRESHOLD_MS): boolean {
  if (!lastSyncedAt) return true;
  const ts = new Date(lastSyncedAt).getTime();
  if (Number.isNaN(ts)) return true;
  return Date.now() - ts > thresholdMs;
}

export function getStoredLanguage(): 'en' | 'am' {
  try {
    const val = window.localStorage.getItem(LANG_KEY);
    return val === 'am' ? 'am' : 'en';
  } catch {
    return 'en';
  }
}

export function setStoredLanguage(lang: 'en' | 'am'): void {
  try {
    window.localStorage.setItem(LANG_KEY, lang);
  } catch {
    // Non-fatal
  }
}
