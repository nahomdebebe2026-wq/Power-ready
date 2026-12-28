import type {
  BusinessProfile,
  ContinuityPlan,
  EquipmentItem,
  FinancialEstimate,
  ImportanceLevel,
  OutageRecord,
} from '../types/models';

export interface OutageDurationResult {
  valid: boolean;
  error?: string;
  startIso?: string;
  endIso?: string;
  durationMinutes?: number;
  crossesMidnight?: boolean;
}

/**
 * Computes exact outage duration in minutes, handling overnight outages explicitly.
 */
export function calculateOutageDuration(
  startDate: string,
  startTime: string,
  endDate: string,
  endTime: string
): OutageDurationResult {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate) || !/^\d{4}-\d{2}-\d{2}$/.test(endDate)) {
    return { valid: false, error: 'Please select valid start and end dates.' };
  }
  if (!/^\d{2}:\d{2}$/.test(startTime) || !/^\d{2}:\d{2}$/.test(endTime)) {
    return { valid: false, error: 'Please select valid start and end times.' };
  }

  const startMs = new Date(`${startDate}T${startTime}:00`).getTime();
  const endMs = new Date(`${endDate}T${endTime}:00`).getTime();

  if (Number.isNaN(startMs) || Number.isNaN(endMs)) {
    return { valid: false, error: 'The entered date or time could not be parsed.' };
  }

  if (endMs <= startMs) {
    return {
      valid: false,
      error:
        'End date and time must be after start date and time. For overnight outages, set the end date to the next day.',
    };
  }

  const durationMinutes = Math.round((endMs - startMs) / 60000);
  if (durationMinutes < 1) {
    return { valid: false, error: 'Outage duration must be at least 1 minute.' };
  }
  if (durationMinutes > 43200) {
    return { valid: false, error: 'Outage duration cannot exceed 30 days (43,200 minutes).' };
  }

  return {
    valid: true,
    startIso: new Date(startMs).toISOString(),
    endIso: new Date(endMs).toISOString(),
    durationMinutes,
    crossesMidnight: endDate !== startDate,
  };
}

export function formatDuration(minutes: number): string {
  const safe = Math.max(0, Math.round(minutes));
  const hrs = Math.floor(safe / 60);
  const mins = safe % 60;
  if (hrs === 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${mins}m`;
}

export function formatHours(hours: number): string {
  const safe = Number.isFinite(hours) ? Math.max(0, hours) : 0;
  return `${safe.toFixed(safe % 1 === 0 ? 0 : 1)}h`;
}

export function formatETB(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || !Number.isFinite(amount)) {
    return '—';
  }
  return `ETB ${amount.toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
}

export interface FinancialImpactInput {
  averageDailyRevenueETB: number;
  operatingHoursPerDay: number;
  outageDurationHours: number;
  affectedOperationsPercent: number;
  recoverableRevenuePercent: number;
  additionalExpensesETB: number;
}

export interface FinancialImpactOutput {
  valid: boolean;
  error?: string;
  hourlyRevenueETB: number;
  effectiveAffectedHours: number;
  revenueExposedETB: number;
  directRevenueLossETB: number;
  additionalExpensesETB: number;
  totalEstimatedImpactETB: number;
}

/**
 * Deterministic financial impact formula from Section 12:
 * HourlyRevenue = AverageDailyRevenue / OperatingHoursPerDay
 * RevenueExposed = HourlyRevenue * min(OutageDurationHours, OperatingHoursPerDay) * (AffectedOperationsPercent / 100)
 * DirectRevenueLoss = RevenueExposed * (1 - RecoverableRevenuePercent / 100)
 * TotalEstimatedImpact = DirectRevenueLoss + AdditionalExpenses
 */
export function calculateFinancialImpact(input: FinancialImpactInput): FinancialImpactOutput {
  const empty: FinancialImpactOutput = {
    valid: false,
    hourlyRevenueETB: 0,
    effectiveAffectedHours: 0,
    revenueExposedETB: 0,
    directRevenueLossETB: 0,
    additionalExpensesETB: 0,
    totalEstimatedImpactETB: 0,
  };

  const {
    averageDailyRevenueETB,
    operatingHoursPerDay,
    outageDurationHours,
    affectedOperationsPercent,
    recoverableRevenuePercent,
    additionalExpensesETB,
  } = input;

  if (
    !Number.isFinite(averageDailyRevenueETB) ||
    !Number.isFinite(operatingHoursPerDay) ||
    !Number.isFinite(outageDurationHours) ||
    !Number.isFinite(affectedOperationsPercent) ||
    !Number.isFinite(recoverableRevenuePercent) ||
    !Number.isFinite(additionalExpensesETB)
  ) {
    return { ...empty, error: 'All financial inputs must be valid numbers.' };
  }

  if (operatingHoursPerDay <= 0 || operatingHoursPerDay > 24) {
    return { ...empty, error: 'Operating hours per day must be between 1 and 24.' };
  }
  if (averageDailyRevenueETB < 0) {
    return { ...empty, error: 'Average daily revenue cannot be negative.' };
  }
  if (outageDurationHours <= 0 || outageDurationHours > 720) {
    return { ...empty, error: 'Outage duration must be greater than 0 and up to 720 hours.' };
  }
  if (affectedOperationsPercent < 0 || affectedOperationsPercent > 100) {
    return { ...empty, error: 'Percentage of operations affected must be between 0 and 100.' };
  }
  if (recoverableRevenuePercent < 0 || recoverableRevenuePercent > 100) {
    return { ...empty, error: 'Recoverable revenue percentage must be between 0 and 100.' };
  }
  if (additionalExpensesETB < 0) {
    return { ...empty, error: 'Additional expenses cannot be negative.' };
  }

  const round2 = (n: number) => Math.round(n * 100) / 100;

  const hourlyRevenueETB = round2(averageDailyRevenueETB / operatingHoursPerDay);
  const effectiveAffectedHours = Math.min(outageDurationHours, operatingHoursPerDay);
  const revenueExposedETB = round2(
    (averageDailyRevenueETB / operatingHoursPerDay) *
      effectiveAffectedHours *
      (affectedOperationsPercent / 100)
  );
  const directRevenueLossETB = round2(revenueExposedETB * (1 - recoverableRevenuePercent / 100));
  const totalEstimatedImpactETB = round2(directRevenueLossETB + additionalExpensesETB);

  return {
    valid: true,
    hourlyRevenueETB,
    effectiveAffectedHours,
    revenueExposedETB,
    directRevenueLossETB,
    additionalExpensesETB: round2(additionalExpensesETB),
    totalEstimatedImpactETB,
  };
}

export interface EquipmentScenarioRow {
  item: EquipmentItem;
  coveredHours: number;
  uncoveredHours: number;
  isCriticalAtRisk: boolean;
}

export interface ScenarioSimulationResult {
  scenarioDurationHours: number;
  overrideBackupHours: number | null;
  rows: EquipmentScenarioRow[];
  dependentCount: number;
  insufficientBackupCount: number;
  criticalAtRiskCount: number;
  totalUncoveredHours: number;
  estimatedImpactETB: number | null;
}

/**
 * Deterministic resilience simulator formula from Section 13:
 * For each electricity-dependent item:
 *   CoveredHours = min(ScenarioDurationHours, BackupCoverageHours) if backup is available; otherwise 0.
 *   UncoveredHours = max(ScenarioDurationHours - CoveredHours, 0).
 *
 * When overrideBackupHours is provided (e.g. comparing 0h, 2h, 4h, 8h scenarios),
 * it models the impact if items had that backup coverage ceiling (without assuming
 * a single source can power all items simultaneously).
 */
export function simulateScenario(
  equipment: EquipmentItem[],
  scenarioDurationHours: number,
  overrideBackupHours: number | null,
  business: BusinessProfile | null
): ScenarioSimulationResult {
  const safeDuration = Math.max(0, scenarioDurationHours);
  const dependent = equipment.filter((e) => e.dependsOnElectricity);

  const rows: EquipmentScenarioRow[] = dependent.map((item) => {
    const effectiveBackup =
      overrideBackupHours !== null
        ? Math.max(0, overrideBackupHours)
        : item.backupAvailable
          ? Math.max(0, item.backupCoverageHours)
          : 0;

    const hasBackup = overrideBackupHours !== null ? effectiveBackup > 0 : item.backupAvailable;
    const coveredHours = hasBackup ? Math.min(safeDuration, effectiveBackup) : 0;
    const uncoveredHours = Math.max(safeDuration - coveredHours, 0);
    const isCriticalAtRisk = item.importance === 'critical' && uncoveredHours > 0;

    return {
      item,
      coveredHours: Math.round(coveredHours * 100) / 100,
      uncoveredHours: Math.round(uncoveredHours * 100) / 100,
      isCriticalAtRisk,
    };
  });

  const importanceRank: Record<ImportanceLevel, number> = {
    critical: 0,
    high: 1,
    medium: 2,
    low: 3,
  };
  rows.sort(
    (a, b) =>
      importanceRank[a.item.importance] - importanceRank[b.item.importance] ||
      b.uncoveredHours - a.uncoveredHours
  );

  const insufficientBackupCount = rows.filter((r) => r.uncoveredHours > 0).length;
  const criticalAtRiskCount = rows.filter((r) => r.isCriticalAtRisk).length;
  const totalUncoveredHours = Math.round(
    rows.reduce((sum, r) => sum + r.uncoveredHours, 0) * 100
  ) / 100;

  let estimatedImpactETB: number | null = null;
  if (
    business &&
    business.averageDailyRevenueETB !== null &&
    business.averageDailyRevenueETB > 0 &&
    business.operatingHoursPerDay > 0 &&
    dependent.length > 0 &&
    safeDuration > 0
  ) {
    const exposedFraction =
      rows.reduce((sum, r) => sum + (safeDuration > 0 ? r.uncoveredHours / safeDuration : 0), 0) /
      dependent.length;
    const financial = calculateFinancialImpact({
      averageDailyRevenueETB: business.averageDailyRevenueETB,
      operatingHoursPerDay: business.operatingHoursPerDay,
      outageDurationHours: safeDuration,
      affectedOperationsPercent: Math.min(100, Math.round(exposedFraction * 100)),
      recoverableRevenuePercent: 20,
      additionalExpensesETB: 0,
    });
    if (financial.valid) {
      estimatedImpactETB = financial.totalEstimatedImpactETB;
    }
  }

  return {
    scenarioDurationHours: safeDuration,
    overrideBackupHours,
    rows,
    dependentCount: dependent.length,
    insufficientBackupCount,
    criticalAtRiskCount,
    totalUncoveredHours,
    estimatedImpactETB,
  };
}

export interface PreparednessCriterion {
  id: string;
  label: string;
  earned: number;
  max: number;
  detail: string;
  action?: string;
}

export interface PreparednessScoreResult {
  hasEnoughData: boolean;
  totalScore: number;
  maxScore: number;
  band: 'insufficient' | 'starting' | 'developing' | 'strong';
  criteria: PreparednessCriterion[];
}

/**
 * Transparent 100-point preparedness rubric from Section 14.
 * Reflects documented preparedness actions, not outage frequency.
 */
export function calculatePreparednessScore(
  business: BusinessProfile | null,
  equipment: EquipmentItem[],
  plans: ContinuityPlan[]
): PreparednessScoreResult {
  const maxScore = 100;
  if (!business) {
    return {
      hasEnoughData: false,
      totalScore: 0,
      maxScore,
      band: 'insufficient',
      criteria: [],
    };
  }

  // 1. Business profile completed (15 pts)
  const profileChecks = [
    Boolean(business.businessName.trim()),
    Boolean(business.businessType),
    Boolean(business.city.trim()),
    business.operatingHoursPerDay >= 1 && business.operatingHoursPerDay <= 24,
    business.averageDailyRevenueETB !== null && business.averageDailyRevenueETB >= 0,
  ];
  const profileRatio = profileChecks.filter(Boolean).length / profileChecks.length;
  const profilePts = Math.round(profileRatio * 15);

  // 2. Critical electricity-dependent equipment identified (20 pts)
  const dependentEquipment = equipment.filter((e) => e.dependsOnElectricity);
  const criticalItems = dependentEquipment.filter((e) => e.importance === 'critical');
  let equipPts = 0;
  let equipDetail = 'No electricity-dependent equipment recorded yet.';
  if (criticalItems.length > 0) {
    equipPts = 20;
    equipDetail = `${criticalItems.length} critical electricity-dependent item(s) identified.`;
  } else if (dependentEquipment.length > 0) {
    equipPts = 10;
    equipDetail = `${dependentEquipment.length} electricity-dependent item(s) added, none marked critical yet.`;
  }

  // 3. Critical items have backup coverage or a documented contingency action (25 pts)
  let coveragePts = 0;
  let coverageDetail = 'Add critical equipment to measure backup or contingency coverage.';
  if (criticalItems.length > 0) {
    const coveredCount = criticalItems.filter(
      (item) =>
        (item.backupAvailable && item.backupCoverageHours > 0) ||
        item.contingencyAction.trim().length > 0
    ).length;
    coveragePts = Math.round((coveredCount / criticalItems.length) * 25);
    coverageDetail = `${coveredCount} of ${criticalItems.length} critical item(s) have backup power or a contingency action.`;
  }

  // 4. Continuity checklist completed (25 pts)
  const latestPlan = plans[0] ?? null;
  let checklistPts = 0;
  let checklistDetail = 'No continuity checklist saved yet.';
  if (latestPlan && latestPlan.checklistItems.length > 0) {
    const validCompleted = latestPlan.completedItems.filter((item) =>
      latestPlan.checklistItems.includes(item)
    ).length;
    checklistPts = Math.round((validCompleted / latestPlan.checklistItems.length) * 25);
    checklistDetail = `${validCompleted} of ${latestPlan.checklistItems.length} checklist items completed.`;
  }

  // 5. Plan reviewed in the last 90 days (15 pts)
  let reviewPts = 0;
  let reviewDetail = 'Continuity plan has not been reviewed yet.';
  if (latestPlan?.reviewedAt) {
    const reviewedMs = new Date(latestPlan.reviewedAt).getTime();
    const ageDays = (Date.now() - reviewedMs) / (1000 * 60 * 60 * 24);
    if (!Number.isNaN(reviewedMs) && ageDays <= 90) {
      reviewPts = 15;
      reviewDetail = `Last reviewed ${Math.max(0, Math.floor(ageDays))} day(s) ago.`;
    } else if (!Number.isNaN(reviewedMs)) {
      reviewDetail = `Last reviewed ${Math.floor(ageDays)} day(s) ago (over 90-day target).`;
    }
  }

  const hasEnoughData = equipment.length > 0 || (latestPlan !== null && latestPlan.checklistItems.length > 0);
  const totalScore = profilePts + equipPts + coveragePts + checklistPts + reviewPts;

  const band: PreparednessScoreResult['band'] = !hasEnoughData
    ? 'insufficient'
    : totalScore >= 75
      ? 'strong'
      : totalScore >= 45
        ? 'developing'
        : 'starting';

  return {
    hasEnoughData,
    totalScore,
    maxScore,
    band,
    criteria: [
      {
        id: 'profile',
        label: 'Business profile completed',
        earned: profilePts,
        max: 15,
        detail:
          profilePts === 15
            ? 'Core profile fields including daily revenue are complete.'
            : 'Complete your business profile and average daily revenue in Settings.',
        action: profilePts < 15 ? 'settings' : undefined,
      },
      {
        id: 'critical',
        label: 'Critical equipment identified',
        earned: equipPts,
        max: 20,
        detail: equipDetail,
        action: equipPts < 20 ? 'planner' : undefined,
      },
      {
        id: 'contingency',
        label: 'Backup or contingency documented',
        earned: coveragePts,
        max: 25,
        detail: coverageDetail,
        action: coveragePts < 25 ? 'planner' : undefined,
      },
      {
        id: 'checklist',
        label: 'Continuity checklist completed',
        earned: checklistPts,
        max: 25,
        detail: checklistDetail,
        action: checklistPts < 25 ? 'planner' : undefined,
      },
      {
        id: 'review',
        label: 'Plan reviewed within 90 days',
        earned: reviewPts,
        max: 15,
        detail: reviewDetail,
        action: reviewPts < 15 ? 'planner' : undefined,
      },
    ],
  };
}

export function buildMonthlyAnalytics(outages: OutageRecord[], estimates: FinancialEstimate[]) {
  const map = new Map<
    string,
    { month: string; hours: number; count: number; estimatedImpactETB: number; directLossETB: number }
  >();

  for (const o of outages) {
    const month = o.outageDate.slice(0, 7);
    const prev = map.get(month) ?? {
      month,
      hours: 0,
      count: 0,
      estimatedImpactETB: 0,
      directLossETB: 0,
    };
    prev.hours += o.durationMinutes / 60;
    prev.count += 1;
    if (o.estimatedDirectLossETB) {
      prev.directLossETB += o.estimatedDirectLossETB;
    }
    map.set(month, prev);
  }

  for (const est of estimates) {
    const month = est.createdAt.slice(0, 7);
    if (!/^\d{4}-\d{2}$/.test(month)) continue;
    const prev = map.get(month) ?? {
      month,
      hours: 0,
      count: 0,
      estimatedImpactETB: 0,
      directLossETB: 0,
    };
    prev.estimatedImpactETB += est.totalEstimatedImpactETB;
    map.set(month, prev);
  }

  return Array.from(map.values())
    .sort((a, b) => a.month.localeCompare(b.month))
    .map((entry) => ({
      ...entry,
      hours: Math.round(entry.hours * 100) / 100,
      estimatedImpactETB: Math.round(entry.estimatedImpactETB * 100) / 100,
      directLossETB: Math.round(entry.directLossETB * 100) / 100,
    }));
}

export function escapeCsvCell(value: string | number | boolean | null | undefined): string {
  if (value === null || value === undefined) return '';
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function downloadTextFile(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
