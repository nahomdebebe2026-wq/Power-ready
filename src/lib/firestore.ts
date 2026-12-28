import {
  collection,
  doc,
  getDoc,
  getDocFromCache,
  getDocFromServer,
  getDocs,
  getDocsFromCache,
  getDocsFromServer,
  setDoc,
  updateDoc,
  deleteDoc,
  addDoc,
  query,
  orderBy,
  limit,
  startAfter,
  serverTimestamp,
  Timestamp,
  type QueryDocumentSnapshot,
  type DocumentData,
} from 'firebase/firestore';
import { auth, db } from './firebase';
import type {
  BusinessProfile,
  ContinuityPlan,
  EquipmentItem,
  FinancialEstimate,
  OutageRecord,
  SavedScenario,
  UserProfile,
  WorkspaceBackupPayload,
} from '../types/models';
import { clampString } from '../utils/validation';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth?.currentUser?.uid,
      email: auth?.currentUser?.email,
      emailVerified: auth?.currentUser?.emailVerified,
      isAnonymous: auth?.currentUser?.isAnonymous,
      tenantId: auth?.currentUser?.tenantId,
      providerInfo:
        auth?.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export function getFriendlyFirestoreError(error: unknown): string {
  const raw = error instanceof Error ? error.message : String(error);
  const lower = raw.toLowerCase();

  if (lower.includes('quota exceeded') || lower.includes('resource-exhausted')) {
    return 'Daily free-tier Firestore quota exceeded. No billing has been enabled. Local cached records remain viewable; please retry after the daily reset.';
  }
  if (lower.includes('missing or insufficient permissions') || lower.includes('permission-denied')) {
    return 'Permission denied by Firestore security rules. Please verify you are signed in to the correct account.';
  }
  if (lower.includes('unavailable') || lower.includes('the client is offline') || lower.includes('network')) {
    return 'You appear to be offline. Cached records remain visible and changes will sync when connectivity returns.';
  }
  if (lower.includes('failed-precondition')) {
    return 'A database precondition or browser persistence issue occurred. Refresh the page and try again.';
  }
  return 'Could not complete the database request right now. Please try again.';
}

function toIsoString(val: unknown): string {
  if (val instanceof Timestamp) {
    return val.toDate().toISOString();
  }
  if (typeof val === 'string') return val;
  if (val && typeof val === 'object' && 'seconds' in val) {
    const secs = Number((val as { seconds: number }).seconds);
    if (Number.isFinite(secs)) return new Date(secs * 1000).toISOString();
  }
  return new Date().toISOString();
}

function isOnlineNow(): boolean {
  return typeof navigator === 'undefined' ? true : navigator.onLine;
}

function requireDb() {
  if (!db) {
    throw new Error('Cloud Firestore is not configured.');
  }
  return db;
}

export interface FetchResult<T> {
  data: T;
  fromCache: boolean;
  hasPendingWrites: boolean;
}

export interface PagedResult<T> {
  items: T[];
  fromCache: boolean;
  hasPendingWrites: boolean;
  lastDoc: QueryDocumentSnapshot<DocumentData> | null;
  hasMore: boolean;
}

// ---------------------------------------------------------------------------
// 1. User Profile (users/{uid})
// ---------------------------------------------------------------------------
export async function ensureUserProfileDoc(params: {
  uid: string;
  email: string;
  displayName: string;
  emailVerified: boolean;
}): Promise<UserProfile> {
  const firestore = requireDb();
  const path = `users/${params.uid}`;
  const ref = doc(firestore, 'users', params.uid);

  try {
    let existingSnap;
    try {
      existingSnap = await getDocFromCache(ref);
    } catch {
      existingSnap = isOnlineNow() ? await getDoc(ref) : null;
    }

    if (existingSnap && existingSnap.exists()) {
      const d = existingSnap.data();
      // Sync verification status if changed while online
      if (isOnlineNow() && d.emailVerifiedStatus !== params.emailVerified) {
        await updateDoc(ref, {
          emailVerifiedStatus: params.emailVerified,
          updatedAt: serverTimestamp(),
        });
      }
      return {
        uid: String(d.uid),
        email: String(d.email),
        displayName: String(d.displayName ?? ''),
        emailVerifiedStatus: params.emailVerified,
        createdAt: toIsoString(d.createdAt),
        updatedAt: toIsoString(d.updatedAt),
      };
    }

    const safeName = clampString(params.displayName, 120);
    const payload = {
      uid: params.uid,
      email: params.email.trim().toLowerCase().slice(0, 254),
      displayName: safeName,
      emailVerifiedStatus: params.emailVerified,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    await setDoc(ref, payload);
    const nowIso = new Date().toISOString();
    return {
      uid: params.uid,
      email: payload.email,
      displayName: safeName,
      emailVerifiedStatus: params.emailVerified,
      createdAt: nowIso,
      updatedAt: nowIso,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateUserProfileDisplayName(uid: string, displayName: string): Promise<void> {
  const firestore = requireDb();
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(firestore, 'users', uid), {
      displayName: clampString(displayName, 120),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// ---------------------------------------------------------------------------
// 2. Business Profiles (users/{uid}/businesses/{businessId})
// ---------------------------------------------------------------------------
function mapBusiness(id: string, d: DocumentData, hasPendingWrites: boolean): BusinessProfile {
  return {
    id,
    businessName: String(d.businessName ?? ''),
    businessType: d.businessType,
    city: String(d.city ?? ''),
    operatingHoursPerDay: Number(d.operatingHoursPerDay ?? 8),
    averageDailyRevenueETB:
      d.averageDailyRevenueETB === null || d.averageDailyRevenueETB === undefined
        ? null
        : Number(d.averageDailyRevenueETB),
    employeeCount:
      d.employeeCount === null || d.employeeCount === undefined ? null : Number(d.employeeCount),
    description: String(d.description ?? ''),
    createdAt: toIsoString(d.createdAt),
    updatedAt: toIsoString(d.updatedAt),
    hasPendingWrites,
  };
}

export async function fetchBusinesses(
  uid: string,
  preferServer = false
): Promise<FetchResult<BusinessProfile[]>> {
  const firestore = requireDb();
  const path = `users/${uid}/businesses`;
  const q = query(collection(firestore, path), orderBy('updatedAt', 'desc'), limit(20));

  try {
    if (!preferServer) {
      try {
        const cached = await getDocsFromCache(q);
        if (!cached.empty) {
          return {
            data: cached.docs.map((snap) =>
              mapBusiness(snap.id, snap.data(), snap.metadata.hasPendingWrites)
            ),
            fromCache: true,
            hasPendingWrites: cached.metadata.hasPendingWrites,
          };
        }
      } catch {
        // Cache miss
      }
    }

    if (!isOnlineNow()) {
      const cached = await getDocsFromCache(q).catch(() => null);
      if (cached) {
        return {
          data: cached.docs.map((snap) =>
            mapBusiness(snap.id, snap.data(), snap.metadata.hasPendingWrites)
          ),
          fromCache: true,
          hasPendingWrites: cached.metadata.hasPendingWrites,
        };
      }
      return { data: [], fromCache: true, hasPendingWrites: false };
    }

    const snap = preferServer ? await getDocsFromServer(q) : await getDocs(q);
    return {
      data: snap.docs.map((d) => mapBusiness(d.id, d.data(), d.metadata.hasPendingWrites)),
      fromCache: snap.metadata.fromCache,
      hasPendingWrites: snap.metadata.hasPendingWrites,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createBusinessProfile(
  uid: string,
  input: Omit<BusinessProfile, 'id' | 'createdAt' | 'updatedAt' | 'hasPendingWrites'>
): Promise<{ business: BusinessProfile; pendingSync: boolean }> {
  const firestore = requireDb();
  const path = `users/${uid}/businesses`;
  const newRef = doc(collection(firestore, path));
  const payload = {
    businessName: clampString(input.businessName, 140),
    businessType: input.businessType,
    city: clampString(input.city, 80),
    operatingHoursPerDay: Math.min(24, Math.max(1, Number(input.operatingHoursPerDay))),
    averageDailyRevenueETB:
      input.averageDailyRevenueETB === null ? null : Math.max(0, Number(input.averageDailyRevenueETB)),
    employeeCount:
      input.employeeCount === null ? null : Math.max(0, Math.round(Number(input.employeeCount))),
    description: clampString(input.description ?? '', 500),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    const writePromise = setDoc(newRef, payload);
    const pendingSync = !isOnlineNow();
    if (!pendingSync) {
      await writePromise;
    } else {
      void writePromise.catch((err) => handleFirestoreError(err, OperationType.CREATE, `${path}/${newRef.id}`));
    }
    const nowIso = new Date().toISOString();
    return {
      business: {
        id: newRef.id,
        ...payload,
        createdAt: nowIso,
        updatedAt: nowIso,
        hasPendingWrites: pendingSync,
      },
      pendingSync,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${path}/${newRef.id}`);
  }
}

export async function updateBusinessProfile(
  uid: string,
  businessId: string,
  input: Omit<BusinessProfile, 'id' | 'createdAt' | 'updatedAt' | 'hasPendingWrites'>,
  knownUpdatedAt?: string
): Promise<{ pendingSync: boolean; conflictDetected: boolean; serverUpdatedAt?: string }> {
  const firestore = requireDb();
  const path = `users/${uid}/businesses/${businessId}`;
  const ref = doc(firestore, path);

  try {
    let conflictDetected = false;
    let serverUpdatedAt: string | undefined;

    if (isOnlineNow() && knownUpdatedAt) {
      try {
        const srv = await getDocFromServer(ref);
        if (srv.exists()) {
          const srvIso = toIsoString(srv.data().updatedAt);
          if (new Date(srvIso).getTime() > new Date(knownUpdatedAt).getTime() + 2000) {
            conflictDetected = true;
            serverUpdatedAt = srvIso;
          }
        }
      } catch {
        // Proceed if server check unavailable
      }
    }

    const payload = {
      businessName: clampString(input.businessName, 140),
      businessType: input.businessType,
      city: clampString(input.city, 80),
      operatingHoursPerDay: Math.min(24, Math.max(1, Number(input.operatingHoursPerDay))),
      averageDailyRevenueETB:
        input.averageDailyRevenueETB === null ? null : Math.max(0, Number(input.averageDailyRevenueETB)),
      employeeCount:
        input.employeeCount === null ? null : Math.max(0, Math.round(Number(input.employeeCount))),
      description: clampString(input.description ?? '', 500),
      updatedAt: serverTimestamp(),
    };

    const writePromise = updateDoc(ref, payload);
    const pendingSync = !isOnlineNow();
    if (!pendingSync) {
      await writePromise;
    } else {
      void writePromise.catch((err) => handleFirestoreError(err, OperationType.UPDATE, path));
    }
    return { pendingSync, conflictDetected, serverUpdatedAt };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// ---------------------------------------------------------------------------
// 3. Outages (users/{uid}/businesses/{businessId}/outages/{outageId})
// ---------------------------------------------------------------------------
function mapOutage(id: string, d: DocumentData, hasPendingWrites: boolean): OutageRecord {
  return {
    id,
    outageDate: String(d.outageDate ?? ''),
    endDate: String(d.endDate ?? d.outageDate ?? ''),
    startTimestamp: toIsoString(d.startTimestamp),
    endTimestamp: toIsoString(d.endTimestamp),
    durationMinutes: Number(d.durationMinutes ?? 0),
    outageType: d.outageType,
    affectedActivities: Array.isArray(d.affectedActivities)
      ? d.affectedActivities.map(String)
      : [],
    backupAvailable: Boolean(d.backupAvailable),
    estimatedDirectLossETB:
      d.estimatedDirectLossETB === null || d.estimatedDirectLossETB === undefined
        ? null
        : Number(d.estimatedDirectLossETB),
    notes: String(d.notes ?? ''),
    createdAt: toIsoString(d.createdAt),
    updatedAt: toIsoString(d.updatedAt),
    hasPendingWrites,
  };
}

export async function fetchOutages(
  uid: string,
  businessId: string,
  options: { preferServer?: boolean; pageSize?: number; cursor?: QueryDocumentSnapshot<DocumentData> | null } = {}
): Promise<PagedResult<OutageRecord>> {
  const firestore = requireDb();
  const pageSize = options.pageSize ?? 50;
  const path = `users/${uid}/businesses/${businessId}/outages`;
  const q = options.cursor
    ? query(collection(firestore, path), orderBy('startTimestamp', 'desc'), startAfter(options.cursor), limit(pageSize))
    : query(collection(firestore, path), orderBy('startTimestamp', 'desc'), limit(pageSize));

  try {
    if (!options.preferServer && !options.cursor) {
      try {
        const cached = await getDocsFromCache(q);
        if (!cached.empty) {
          return {
            items: cached.docs.map((d) => mapOutage(d.id, d.data(), d.metadata.hasPendingWrites)),
            fromCache: true,
            hasPendingWrites: cached.metadata.hasPendingWrites,
            lastDoc: cached.docs[cached.docs.length - 1] ?? null,
            hasMore: cached.docs.length === pageSize,
          };
        }
      } catch {
        // Cache miss
      }
    }

    if (!isOnlineNow()) {
      const cached = await getDocsFromCache(q).catch(() => null);
      return {
        items: cached ? cached.docs.map((d) => mapOutage(d.id, d.data(), d.metadata.hasPendingWrites)) : [],
        fromCache: true,
        hasPendingWrites: cached ? cached.metadata.hasPendingWrites : false,
        lastDoc: cached ? cached.docs[cached.docs.length - 1] ?? null : null,
        hasMore: cached ? cached.docs.length === pageSize : false,
      };
    }

    const snap = options.preferServer ? await getDocsFromServer(q) : await getDocs(q);
    return {
      items: snap.docs.map((d) => mapOutage(d.id, d.data(), d.metadata.hasPendingWrites)),
      fromCache: snap.metadata.fromCache,
      hasPendingWrites: snap.metadata.hasPendingWrites,
      lastDoc: snap.docs[snap.docs.length - 1] ?? null,
      hasMore: snap.docs.length === pageSize,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createOutage(
  uid: string,
  businessId: string,
  input: Omit<OutageRecord, 'id' | 'createdAt' | 'updatedAt' | 'hasPendingWrites'>
): Promise<{ record: OutageRecord; pendingSync: boolean }> {
  const firestore = requireDb();
  const path = `users/${uid}/businesses/${businessId}/outages`;
  const newRef = doc(collection(firestore, path));
  const cleanActivities = input.affectedActivities
    .map((s) => clampString(s, 100))
    .filter(Boolean)
    .slice(0, 20);

  const payload = {
    outageDate: input.outageDate,
    endDate: input.endDate,
    startTimestamp: Timestamp.fromDate(new Date(input.startTimestamp)),
    endTimestamp: Timestamp.fromDate(new Date(input.endTimestamp)),
    durationMinutes: Math.round(input.durationMinutes),
    outageType: input.outageType,
    affectedActivities: cleanActivities,
    backupAvailable: Boolean(input.backupAvailable),
    estimatedDirectLossETB:
      input.estimatedDirectLossETB === null ? null : Math.max(0, Number(input.estimatedDirectLossETB)),
    notes: clampString(input.notes ?? '', 1000),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    const pendingSync = !isOnlineNow();
    const p = setDoc(newRef, payload);
    if (!pendingSync) await p;
    else void p.catch((err) => handleFirestoreError(err, OperationType.CREATE, `${path}/${newRef.id}`));
    const nowIso = new Date().toISOString();
    return {
      record: {
        id: newRef.id,
        ...input,
        affectedActivities: cleanActivities,
        notes: payload.notes,
        createdAt: nowIso,
        updatedAt: nowIso,
        hasPendingWrites: pendingSync,
      },
      pendingSync,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${path}/${newRef.id}`);
  }
}

export async function updateOutage(
  uid: string,
  businessId: string,
  outageId: string,
  input: Omit<OutageRecord, 'id' | 'createdAt' | 'updatedAt' | 'hasPendingWrites'>
): Promise<{ pendingSync: boolean }> {
  const firestore = requireDb();
  const path = `users/${uid}/businesses/${businessId}/outages/${outageId}`;
  const cleanActivities = input.affectedActivities
    .map((s) => clampString(s, 100))
    .filter(Boolean)
    .slice(0, 20);

  const payload = {
    outageDate: input.outageDate,
    endDate: input.endDate,
    startTimestamp: Timestamp.fromDate(new Date(input.startTimestamp)),
    endTimestamp: Timestamp.fromDate(new Date(input.endTimestamp)),
    durationMinutes: Math.round(input.durationMinutes),
    outageType: input.outageType,
    affectedActivities: cleanActivities,
    backupAvailable: Boolean(input.backupAvailable),
    estimatedDirectLossETB:
      input.estimatedDirectLossETB === null ? null : Math.max(0, Number(input.estimatedDirectLossETB)),
    notes: clampString(input.notes ?? '', 1000),
    updatedAt: serverTimestamp(),
  };

  try {
    const pendingSync = !isOnlineNow();
    const p = updateDoc(doc(firestore, path), payload);
    if (!pendingSync) await p;
    else void p.catch((err) => handleFirestoreError(err, OperationType.UPDATE, path));
    return { pendingSync };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteOutage(uid: string, businessId: string, outageId: string): Promise<boolean> {
  const firestore = requireDb();
  const path = `users/${uid}/businesses/${businessId}/outages/${outageId}`;
  try {
    const pendingSync = !isOnlineNow();
    const p = deleteDoc(doc(firestore, path));
    if (!pendingSync) await p;
    else void p.catch((err) => handleFirestoreError(err, OperationType.DELETE, path));
    return pendingSync;
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ---------------------------------------------------------------------------
// 4. Equipment (users/{uid}/businesses/{businessId}/equipment/{equipmentId})
// ---------------------------------------------------------------------------
function mapEquipment(id: string, d: DocumentData, hasPendingWrites: boolean): EquipmentItem {
  return {
    id,
    name: String(d.name ?? ''),
    category: String(d.category ?? ''),
    importance: d.importance,
    dependsOnElectricity: Boolean(d.dependsOnElectricity),
    operatingHoursPerDay: Number(d.operatingHoursPerDay ?? 0),
    backupAvailable: Boolean(d.backupAvailable),
    backupCoverageHours: Number(d.backupCoverageHours ?? 0),
    impactIfUnavailable: String(d.impactIfUnavailable ?? ''),
    contingencyAction: String(d.contingencyAction ?? ''),
    notes: String(d.notes ?? ''),
    createdAt: toIsoString(d.createdAt),
    updatedAt: toIsoString(d.updatedAt),
    hasPendingWrites,
  };
}

export async function fetchEquipment(
  uid: string,
  businessId: string,
  preferServer = false
): Promise<FetchResult<EquipmentItem[]>> {
  const firestore = requireDb();
  const path = `users/${uid}/businesses/${businessId}/equipment`;
  const q = query(collection(firestore, path), orderBy('updatedAt', 'desc'), limit(100));

  try {
    if (!preferServer) {
      try {
        const cached = await getDocsFromCache(q);
        if (!cached.empty) {
          return {
            data: cached.docs.map((d) => mapEquipment(d.id, d.data(), d.metadata.hasPendingWrites)),
            fromCache: true,
            hasPendingWrites: cached.metadata.hasPendingWrites,
          };
        }
      } catch {
        // Cache miss
      }
    }
    if (!isOnlineNow()) {
      const cached = await getDocsFromCache(q).catch(() => null);
      return {
        data: cached ? cached.docs.map((d) => mapEquipment(d.id, d.data(), d.metadata.hasPendingWrites)) : [],
        fromCache: true,
        hasPendingWrites: cached ? cached.metadata.hasPendingWrites : false,
      };
    }
    const snap = preferServer ? await getDocsFromServer(q) : await getDocs(q);
    return {
      data: snap.docs.map((d) => mapEquipment(d.id, d.data(), d.metadata.hasPendingWrites)),
      fromCache: snap.metadata.fromCache,
      hasPendingWrites: snap.metadata.hasPendingWrites,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createEquipment(
  uid: string,
  businessId: string,
  input: Omit<EquipmentItem, 'id' | 'createdAt' | 'updatedAt' | 'hasPendingWrites'>
): Promise<{ item: EquipmentItem; pendingSync: boolean }> {
  const firestore = requireDb();
  const path = `users/${uid}/businesses/${businessId}/equipment`;
  const newRef = doc(collection(firestore, path));

  const payload = {
    name: clampString(input.name, 140),
    category: clampString(input.category, 80),
    importance: input.importance,
    dependsOnElectricity: Boolean(input.dependsOnElectricity),
    operatingHoursPerDay: Math.min(24, Math.max(0, Number(input.operatingHoursPerDay))),
    backupAvailable: Boolean(input.backupAvailable),
    backupCoverageHours: input.backupAvailable
      ? Math.min(720, Math.max(0, Number(input.backupCoverageHours)))
      : 0,
    impactIfUnavailable: clampString(input.impactIfUnavailable ?? '', 400),
    contingencyAction: clampString(input.contingencyAction ?? '', 400),
    notes: clampString(input.notes ?? '', 600),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    const pendingSync = !isOnlineNow();
    const p = setDoc(newRef, payload);
    if (!pendingSync) await p;
    else void p.catch((err) => handleFirestoreError(err, OperationType.CREATE, `${path}/${newRef.id}`));
    const nowIso = new Date().toISOString();
    return {
      item: {
        id: newRef.id,
        ...payload,
        createdAt: nowIso,
        updatedAt: nowIso,
        hasPendingWrites: pendingSync,
      },
      pendingSync,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${path}/${newRef.id}`);
  }
}

export async function updateEquipment(
  uid: string,
  businessId: string,
  equipmentId: string,
  input: Omit<EquipmentItem, 'id' | 'createdAt' | 'updatedAt' | 'hasPendingWrites'>
): Promise<{ pendingSync: boolean }> {
  const firestore = requireDb();
  const path = `users/${uid}/businesses/${businessId}/equipment/${equipmentId}`;
  const payload = {
    name: clampString(input.name, 140),
    category: clampString(input.category, 80),
    importance: input.importance,
    dependsOnElectricity: Boolean(input.dependsOnElectricity),
    operatingHoursPerDay: Math.min(24, Math.max(0, Number(input.operatingHoursPerDay))),
    backupAvailable: Boolean(input.backupAvailable),
    backupCoverageHours: input.backupAvailable
      ? Math.min(720, Math.max(0, Number(input.backupCoverageHours)))
      : 0,
    impactIfUnavailable: clampString(input.impactIfUnavailable ?? '', 400),
    contingencyAction: clampString(input.contingencyAction ?? '', 400),
    notes: clampString(input.notes ?? '', 600),
    updatedAt: serverTimestamp(),
  };

  try {
    const pendingSync = !isOnlineNow();
    const p = updateDoc(doc(firestore, path), payload);
    if (!pendingSync) await p;
    else void p.catch((err) => handleFirestoreError(err, OperationType.UPDATE, path));
    return { pendingSync };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteEquipment(uid: string, businessId: string, equipmentId: string): Promise<boolean> {
  const firestore = requireDb();
  const path = `users/${uid}/businesses/${businessId}/equipment/${equipmentId}`;
  try {
    const pendingSync = !isOnlineNow();
    const p = deleteDoc(doc(firestore, path));
    if (!pendingSync) await p;
    else void p.catch((err) => handleFirestoreError(err, OperationType.DELETE, path));
    return pendingSync;
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ---------------------------------------------------------------------------
// 5. Financial Estimates
// ---------------------------------------------------------------------------
function mapEstimate(id: string, d: DocumentData, hasPendingWrites: boolean): FinancialEstimate {
  return {
    id,
    title: String(d.title ?? ''),
    outageDurationHours: Number(d.outageDurationHours ?? 0),
    affectedOperationsPercent: Number(d.affectedOperationsPercent ?? 0),
    recoverableRevenuePercent: Number(d.recoverableRevenuePercent ?? 0),
    estimatedHourlyRevenueETB: Number(d.estimatedHourlyRevenueETB ?? 0),
    estimatedRevenueExposedETB: Number(d.estimatedRevenueExposedETB ?? 0),
    estimatedDirectRevenueLossETB: Number(d.estimatedDirectRevenueLossETB ?? 0),
    additionalExpensesETB: Number(d.additionalExpensesETB ?? 0),
    totalEstimatedImpactETB: Number(d.totalEstimatedImpactETB ?? 0),
    assumptions: String(d.assumptions ?? ''),
    createdAt: toIsoString(d.createdAt),
    hasPendingWrites,
  };
}

export async function fetchFinancialEstimates(
  uid: string,
  businessId: string,
  preferServer = false
): Promise<FetchResult<FinancialEstimate[]>> {
  const firestore = requireDb();
  const path = `users/${uid}/businesses/${businessId}/financialEstimates`;
  const q = query(collection(firestore, path), orderBy('createdAt', 'desc'), limit(50));

  try {
    if (!preferServer) {
      try {
        const cached = await getDocsFromCache(q);
        if (!cached.empty) {
          return {
            data: cached.docs.map((d) => mapEstimate(d.id, d.data(), d.metadata.hasPendingWrites)),
            fromCache: true,
            hasPendingWrites: cached.metadata.hasPendingWrites,
          };
        }
      } catch {
        // Cache miss
      }
    }
    if (!isOnlineNow()) {
      const cached = await getDocsFromCache(q).catch(() => null);
      return {
        data: cached ? cached.docs.map((d) => mapEstimate(d.id, d.data(), d.metadata.hasPendingWrites)) : [],
        fromCache: true,
        hasPendingWrites: cached ? cached.metadata.hasPendingWrites : false,
      };
    }
    const snap = preferServer ? await getDocsFromServer(q) : await getDocs(q);
    return {
      data: snap.docs.map((d) => mapEstimate(d.id, d.data(), d.metadata.hasPendingWrites)),
      fromCache: snap.metadata.fromCache,
      hasPendingWrites: snap.metadata.hasPendingWrites,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createFinancialEstimate(
  uid: string,
  businessId: string,
  input: Omit<FinancialEstimate, 'id' | 'createdAt' | 'hasPendingWrites'>
): Promise<{ estimate: FinancialEstimate; pendingSync: boolean }> {
  const firestore = requireDb();
  const path = `users/${uid}/businesses/${businessId}/financialEstimates`;
  const newRef = doc(collection(firestore, path));
  const payload = {
    title: clampString(input.title, 140),
    outageDurationHours: Number(input.outageDurationHours),
    affectedOperationsPercent: Number(input.affectedOperationsPercent),
    recoverableRevenuePercent: Number(input.recoverableRevenuePercent),
    estimatedHourlyRevenueETB: Number(input.estimatedHourlyRevenueETB),
    estimatedRevenueExposedETB: Number(input.estimatedRevenueExposedETB),
    estimatedDirectRevenueLossETB: Number(input.estimatedDirectRevenueLossETB),
    additionalExpensesETB: Number(input.additionalExpensesETB),
    totalEstimatedImpactETB: Number(input.totalEstimatedImpactETB),
    assumptions: clampString(input.assumptions ?? '', 1000),
    createdAt: serverTimestamp(),
  };

  try {
    const pendingSync = !isOnlineNow();
    const p = setDoc(newRef, payload);
    if (!pendingSync) await p;
    else void p.catch((err) => handleFirestoreError(err, OperationType.CREATE, `${path}/${newRef.id}`));
    return {
      estimate: {
        id: newRef.id,
        ...payload,
        createdAt: new Date().toISOString(),
        hasPendingWrites: pendingSync,
      },
      pendingSync,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${path}/${newRef.id}`);
  }
}

export async function deleteFinancialEstimate(
  uid: string,
  businessId: string,
  estimateId: string
): Promise<boolean> {
  const firestore = requireDb();
  const path = `users/${uid}/businesses/${businessId}/financialEstimates/${estimateId}`;
  try {
    const pendingSync = !isOnlineNow();
    const p = deleteDoc(doc(firestore, path));
    if (!pendingSync) await p;
    else void p.catch((err) => handleFirestoreError(err, OperationType.DELETE, path));
    return pendingSync;
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ---------------------------------------------------------------------------
// 6. Continuity Plans
// ---------------------------------------------------------------------------
function mapPlan(id: string, d: DocumentData, hasPendingWrites: boolean): ContinuityPlan {
  return {
    id,
    title: String(d.title ?? ''),
    checklistItems: Array.isArray(d.checklistItems) ? d.checklistItems.map(String) : [],
    completedItems: Array.isArray(d.completedItems) ? d.completedItems.map(String) : [],
    reviewedAt: toIsoString(d.reviewedAt),
    createdAt: toIsoString(d.createdAt),
    updatedAt: toIsoString(d.updatedAt),
    hasPendingWrites,
  };
}

export async function fetchContinuityPlans(
  uid: string,
  businessId: string,
  preferServer = false
): Promise<FetchResult<ContinuityPlan[]>> {
  const firestore = requireDb();
  const path = `users/${uid}/businesses/${businessId}/continuityPlans`;
  const q = query(collection(firestore, path), orderBy('updatedAt', 'desc'), limit(20));

  try {
    if (!preferServer) {
      try {
        const cached = await getDocsFromCache(q);
        if (!cached.empty) {
          return {
            data: cached.docs.map((d) => mapPlan(d.id, d.data(), d.metadata.hasPendingWrites)),
            fromCache: true,
            hasPendingWrites: cached.metadata.hasPendingWrites,
          };
        }
      } catch {
        // Cache miss
      }
    }
    if (!isOnlineNow()) {
      const cached = await getDocsFromCache(q).catch(() => null);
      return {
        data: cached ? cached.docs.map((d) => mapPlan(d.id, d.data(), d.metadata.hasPendingWrites)) : [],
        fromCache: true,
        hasPendingWrites: cached ? cached.metadata.hasPendingWrites : false,
      };
    }
    const snap = preferServer ? await getDocsFromServer(q) : await getDocs(q);
    return {
      data: snap.docs.map((d) => mapPlan(d.id, d.data(), d.metadata.hasPendingWrites)),
      fromCache: snap.metadata.fromCache,
      hasPendingWrites: snap.metadata.hasPendingWrites,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveContinuityPlan(
  uid: string,
  businessId: string,
  existingPlanId: string | null,
  input: { title: string; checklistItems: string[]; completedItems: string[]; markReviewed?: boolean }
): Promise<{ plan: ContinuityPlan; pendingSync: boolean }> {
  const firestore = requireDb();
  const colPath = `users/${uid}/businesses/${businessId}/continuityPlans`;
  const checklist = input.checklistItems.map((s) => clampString(s, 160)).filter(Boolean).slice(0, 50);
  const completed = input.completedItems
    .map((s) => clampString(s, 160))
    .filter((s) => checklist.includes(s))
    .slice(0, 50);
  const nowIso = new Date().toISOString();
  const pendingSync = !isOnlineNow();

  try {
    if (existingPlanId) {
      const docPath = `${colPath}/${existingPlanId}`;
      const p = updateDoc(doc(firestore, docPath), {
        title: clampString(input.title, 140),
        checklistItems: checklist,
        completedItems: completed,
        reviewedAt: input.markReviewed ? serverTimestamp() : Timestamp.fromDate(new Date(nowIso)),
        updatedAt: serverTimestamp(),
      });
      if (!pendingSync) await p;
      else void p.catch((err) => handleFirestoreError(err, OperationType.UPDATE, docPath));
      return {
        plan: {
          id: existingPlanId,
          title: clampString(input.title, 140),
          checklistItems: checklist,
          completedItems: completed,
          reviewedAt: nowIso,
          createdAt: nowIso,
          updatedAt: nowIso,
          hasPendingWrites: pendingSync,
        },
        pendingSync,
      };
    }

    const ref = doc(collection(firestore, colPath));
    const p = setDoc(ref, {
      title: clampString(input.title, 140),
      checklistItems: checklist,
      completedItems: completed,
      reviewedAt: serverTimestamp(),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    if (!pendingSync) await p;
    else void p.catch((err) => handleFirestoreError(err, OperationType.CREATE, `${colPath}/${ref.id}`));
    return {
      plan: {
        id: ref.id,
        title: clampString(input.title, 140),
        checklistItems: checklist,
        completedItems: completed,
        reviewedAt: nowIso,
        createdAt: nowIso,
        updatedAt: nowIso,
        hasPendingWrites: pendingSync,
      },
      pendingSync,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, colPath);
  }
}

// ---------------------------------------------------------------------------
// 7. Saved Scenarios
// ---------------------------------------------------------------------------
function mapScenario(id: string, d: DocumentData, hasPendingWrites: boolean): SavedScenario {
  return {
    id,
    title: String(d.title ?? ''),
    outageDurationHours: Number(d.outageDurationHours ?? 0),
    backupCoverageHours: Number(d.backupCoverageHours ?? 0),
    impactAssumptions: String(d.impactAssumptions ?? ''),
    resultsSummary: String(d.resultsSummary ?? ''),
    createdAt: toIsoString(d.createdAt),
    hasPendingWrites,
  };
}

export async function fetchSavedScenarios(
  uid: string,
  businessId: string,
  preferServer = false
): Promise<FetchResult<SavedScenario[]>> {
  const firestore = requireDb();
  const path = `users/${uid}/businesses/${businessId}/savedScenarios`;
  const q = query(collection(firestore, path), orderBy('createdAt', 'desc'), limit(50));

  try {
    if (!preferServer) {
      try {
        const cached = await getDocsFromCache(q);
        if (!cached.empty) {
          return {
            data: cached.docs.map((d) => mapScenario(d.id, d.data(), d.metadata.hasPendingWrites)),
            fromCache: true,
            hasPendingWrites: cached.metadata.hasPendingWrites,
          };
        }
      } catch {
        // Cache miss
      }
    }
    if (!isOnlineNow()) {
      const cached = await getDocsFromCache(q).catch(() => null);
      return {
        data: cached ? cached.docs.map((d) => mapScenario(d.id, d.data(), d.metadata.hasPendingWrites)) : [],
        fromCache: true,
        hasPendingWrites: cached ? cached.metadata.hasPendingWrites : false,
      };
    }
    const snap = preferServer ? await getDocsFromServer(q) : await getDocs(q);
    return {
      data: snap.docs.map((d) => mapScenario(d.id, d.data(), d.metadata.hasPendingWrites)),
      fromCache: snap.metadata.fromCache,
      hasPendingWrites: snap.metadata.hasPendingWrites,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createSavedScenario(
  uid: string,
  businessId: string,
  input: Omit<SavedScenario, 'id' | 'createdAt' | 'hasPendingWrites'>
): Promise<{ scenario: SavedScenario; pendingSync: boolean }> {
  const firestore = requireDb();
  const path = `users/${uid}/businesses/${businessId}/savedScenarios`;
  const newRef = doc(collection(firestore, path));
  const payload = {
    title: clampString(input.title, 140),
    outageDurationHours: Number(input.outageDurationHours),
    backupCoverageHours: Number(input.backupCoverageHours),
    impactAssumptions: clampString(input.impactAssumptions ?? '', 1000),
    resultsSummary: clampString(input.resultsSummary ?? '', 1500),
    createdAt: serverTimestamp(),
  };

  try {
    const pendingSync = !isOnlineNow();
    const p = setDoc(newRef, payload);
    if (!pendingSync) await p;
    else void p.catch((err) => handleFirestoreError(err, OperationType.CREATE, `${path}/${newRef.id}`));
    return {
      scenario: {
        id: newRef.id,
        ...payload,
        createdAt: new Date().toISOString(),
        hasPendingWrites: pendingSync,
      },
      pendingSync,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${path}/${newRef.id}`);
  }
}

export async function deleteSavedScenario(
  uid: string,
  businessId: string,
  scenarioId: string
): Promise<boolean> {
  const firestore = requireDb();
  const path = `users/${uid}/businesses/${businessId}/savedScenarios/${scenarioId}`;
  try {
    const pendingSync = !isOnlineNow();
    const p = deleteDoc(doc(firestore, path));
    if (!pendingSync) await p;
    else void p.catch((err) => handleFirestoreError(err, OperationType.DELETE, path));
    return pendingSync;
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ---------------------------------------------------------------------------
// 8. Scoped JSON Backup Import (always writes beneath authenticated user's UID)
// ---------------------------------------------------------------------------
export async function importBackupUnderCurrentUser(
  uid: string,
  targetBusinessId: string,
  backup: WorkspaceBackupPayload
): Promise<void> {
  const firestore = requireDb();
  const bizPath = `users/${uid}/businesses/${targetBusinessId}`;

  try {
    await updateDoc(doc(firestore, bizPath), {
      businessName: backup.business.businessName,
      businessType: backup.business.businessType,
      city: backup.business.city,
      operatingHoursPerDay: backup.business.operatingHoursPerDay,
      averageDailyRevenueETB: backup.business.averageDailyRevenueETB,
      employeeCount: backup.business.employeeCount,
      description: backup.business.description,
      updatedAt: serverTimestamp(),
    });

    for (const o of backup.outages) {
      await addDoc(collection(firestore, `${bizPath}/outages`), {
        outageDate: o.outageDate,
        endDate: o.endDate,
        startTimestamp: Timestamp.fromDate(new Date(o.startTimestamp)),
        endTimestamp: Timestamp.fromDate(new Date(o.endTimestamp)),
        durationMinutes: o.durationMinutes,
        outageType: o.outageType,
        affectedActivities: o.affectedActivities,
        backupAvailable: o.backupAvailable,
        estimatedDirectLossETB: o.estimatedDirectLossETB,
        notes: o.notes,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const eq of backup.equipment) {
      await addDoc(collection(firestore, `${bizPath}/equipment`), {
        ...eq,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const est of backup.financialEstimates) {
      await addDoc(collection(firestore, `${bizPath}/financialEstimates`), {
        ...est,
        createdAt: serverTimestamp(),
      });
    }

    for (const pl of backup.continuityPlans) {
      await addDoc(collection(firestore, `${bizPath}/continuityPlans`), {
        title: pl.title,
        checklistItems: pl.checklistItems,
        completedItems: pl.completedItems,
        reviewedAt: pl.reviewedAt ? Timestamp.fromDate(new Date(pl.reviewedAt)) : serverTimestamp(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const sc of backup.savedScenarios) {
      await addDoc(collection(firestore, `${bizPath}/savedScenarios`), {
        ...sc,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, bizPath);
  }
}
