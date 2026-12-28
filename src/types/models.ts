export type BusinessType =
  | 'Pharmacy'
  | 'Restaurant'
  | 'Retail shop'
  | 'Workshop'
  | 'Small manufacturing'
  | 'Grocery store'
  | 'Other';

export const BUSINESS_TYPES: BusinessType[] = [
  'Pharmacy',
  'Restaurant',
  'Retail shop',
  'Workshop',
  'Small manufacturing',
  'Grocery store',
  'Other',
];

export const ETHIOPIAN_CITIES = [
  'Addis Ababa',
  'Dire Dawa',
  'Adama',
  'Hawassa',
  'Bahir Dar',
  'Mekelle',
  'Jimma',
  'Other',
] as const;

export type OutageType = 'complete interruption' | 'voltage instability' | 'other';

export const OUTAGE_TYPES: OutageType[] = [
  'complete interruption',
  'voltage instability',
  'other',
];

export type ImportanceLevel = 'critical' | 'high' | 'medium' | 'low';

export const IMPORTANCE_LEVELS: ImportanceLevel[] = ['critical', 'high', 'medium', 'low'];

export type SyncState = 'synced' | 'saving' | 'pending_sync' | 'offline_cached' | 'sync_failed';

export type CacheMode = 'multi-tab' | 'single-tab' | 'memory';

export type AppLanguage = 'en' | 'am';

export type AppRoute =
  | 'overview'
  | 'powerwatch'
  | 'planner'
  | 'impact'
  | 'simulator'
  | 'reports'
  | 'settings';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  emailVerifiedStatus: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface BusinessProfile {
  id: string;
  businessName: string;
  businessType: BusinessType;
  city: string;
  operatingHoursPerDay: number;
  averageDailyRevenueETB: number | null;
  employeeCount: number | null;
  description: string;
  createdAt: string;
  updatedAt: string;
  hasPendingWrites?: boolean;
}

export interface OutageRecord {
  id: string;
  outageDate: string; // YYYY-MM-DD start date
  endDate: string; // YYYY-MM-DD end date (explicit for overnight outages)
  startTimestamp: string; // ISO string
  endTimestamp: string; // ISO string
  durationMinutes: number;
  outageType: OutageType;
  affectedActivities: string[];
  backupAvailable: boolean;
  estimatedDirectLossETB: number | null;
  notes: string;
  createdAt: string;
  updatedAt: string;
  hasPendingWrites?: boolean;
}

export interface EquipmentItem {
  id: string;
  name: string;
  category: string;
  importance: ImportanceLevel;
  dependsOnElectricity: boolean;
  operatingHoursPerDay: number;
  backupAvailable: boolean;
  backupCoverageHours: number;
  impactIfUnavailable: string;
  contingencyAction: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
  hasPendingWrites?: boolean;
}

export interface FinancialEstimate {
  id: string;
  title: string;
  outageDurationHours: number;
  affectedOperationsPercent: number;
  recoverableRevenuePercent: number;
  estimatedHourlyRevenueETB: number;
  estimatedRevenueExposedETB: number;
  estimatedDirectRevenueLossETB: number;
  additionalExpensesETB: number;
  totalEstimatedImpactETB: number;
  assumptions: string;
  createdAt: string;
  hasPendingWrites?: boolean;
}

export interface ContinuityPlan {
  id: string;
  title: string;
  checklistItems: string[];
  completedItems: string[];
  reviewedAt: string;
  createdAt: string;
  updatedAt: string;
  hasPendingWrites?: boolean;
}

export interface SavedScenario {
  id: string;
  title: string;
  outageDurationHours: number;
  backupCoverageHours: number;
  impactAssumptions: string;
  resultsSummary: string;
  createdAt: string;
  hasPendingWrites?: boolean;
}

export interface WorkspaceBackupPayload {
  schemaVersion: number;
  exportedAt: string;
  business: Omit<BusinessProfile, 'id' | 'hasPendingWrites' | 'createdAt' | 'updatedAt'>;
  outages: Array<Omit<OutageRecord, 'id' | 'hasPendingWrites' | 'createdAt' | 'updatedAt'>>;
  equipment: Array<Omit<EquipmentItem, 'id' | 'hasPendingWrites' | 'createdAt' | 'updatedAt'>>;
  financialEstimates: Array<Omit<FinancialEstimate, 'id' | 'hasPendingWrites' | 'createdAt'>>;
  continuityPlans: Array<
    Omit<ContinuityPlan, 'id' | 'hasPendingWrites' | 'createdAt' | 'updatedAt' | 'reviewedAt'> & {
      reviewedAt?: string;
    }
  >;
  savedScenarios: Array<Omit<SavedScenario, 'id' | 'hasPendingWrites' | 'createdAt'>>;
}

export interface SyncStatusInfo {
  state: SyncState;
  isOnline: boolean;
  cacheMode: CacheMode;
  fromCache: boolean;
  lastSyncedAt: string | null;
  pendingCount: number;
  errorMessage: string | null;
  conflictMessage: string | null;
}
