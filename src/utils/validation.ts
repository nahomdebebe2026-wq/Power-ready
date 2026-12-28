import {
  BUSINESS_TYPES,
  IMPORTANCE_LEVELS,
  OUTAGE_TYPES,
  type BusinessType,
  type ImportanceLevel,
  type OutageType,
  type WorkspaceBackupPayload,
} from '../types/models';

export function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

export function clampString(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

export function validateBackupPayload(raw: unknown): {
  valid: boolean;
  error?: string;
  payload?: WorkspaceBackupPayload;
} {
  if (!raw || typeof raw !== 'object') {
    return { valid: false, error: 'Backup file must be a JSON object.' };
  }

  const obj = raw as Record<string, unknown>;
  if (!obj.business || typeof obj.business !== 'object') {
    return { valid: false, error: 'Missing business profile object in backup.' };
  }

  const biz = obj.business as Record<string, unknown>;
  const businessName = typeof biz.businessName === 'string' ? clampString(biz.businessName, 140) : '';
  const businessType = biz.businessType as BusinessType;
  const city = typeof biz.city === 'string' ? clampString(biz.city, 80) : '';
  const operatingHoursPerDay = Number(biz.operatingHoursPerDay);

  if (!businessName) return { valid: false, error: 'Business name is missing or invalid.' };
  if (!BUSINESS_TYPES.includes(businessType)) {
    return { valid: false, error: 'Business type is not supported.' };
  }
  if (!city) return { valid: false, error: 'City is missing or invalid.' };
  if (!Number.isFinite(operatingHoursPerDay) || operatingHoursPerDay < 1 || operatingHoursPerDay > 24) {
    return { valid: false, error: 'Operating hours per day must be between 1 and 24.' };
  }

  const rawOutages = Array.isArray(obj.outages) ? obj.outages : [];
  const rawEquipment = Array.isArray(obj.equipment) ? obj.equipment : [];
  const rawEstimates = Array.isArray(obj.financialEstimates) ? obj.financialEstimates : [];
  const rawPlans = Array.isArray(obj.continuityPlans) ? obj.continuityPlans : [];
  const rawScenarios = Array.isArray(obj.savedScenarios) ? obj.savedScenarios : [];

  if (
    rawOutages.length > 500 ||
    rawEquipment.length > 300 ||
    rawEstimates.length > 300 ||
    rawPlans.length > 100 ||
    rawScenarios.length > 200
  ) {
    return { valid: false, error: 'Backup exceeds safe import record limits.' };
  }

  const outages = rawOutages.map((entry, idx) => {
    const r = entry as Record<string, unknown>;
    const outageDate = String(r.outageDate ?? '');
    const endDate = String(r.endDate ?? outageDate);
    const startTimestamp = String(r.startTimestamp ?? '');
    const endTimestamp = String(r.endTimestamp ?? '');
    const durationMinutes = Number(r.durationMinutes);
    const outageType = r.outageType as OutageType;

    if (!/^\d{4}-\d{2}-\d{2}$/.test(outageDate) || !/^\d{4}-\d{2}-\d{2}$/.test(endDate)) {
      throw new Error(`Outage #${idx + 1} has an invalid date format.`);
    }
    const sMs = new Date(startTimestamp).getTime();
    const eMs = new Date(endTimestamp).getTime();
    if (Number.isNaN(sMs) || Number.isNaN(eMs) || eMs <= sMs) {
      throw new Error(`Outage #${idx + 1} has invalid start or end timestamps.`);
    }
    if (!Number.isFinite(durationMinutes) || durationMinutes < 1 || durationMinutes > 43200) {
      throw new Error(`Outage #${idx + 1} has an invalid duration.`);
    }
    if (!OUTAGE_TYPES.includes(outageType)) {
      throw new Error(`Outage #${idx + 1} has an unsupported outage type.`);
    }

    const activities = Array.isArray(r.affectedActivities)
      ? r.affectedActivities
          .filter((v): v is string => typeof v === 'string')
          .map((v) => clampString(v, 100))
          .filter(Boolean)
          .slice(0, 20)
      : [];

    const lossVal =
      r.estimatedDirectLossETB === null || r.estimatedDirectLossETB === undefined
        ? null
        : Number(r.estimatedDirectLossETB);

    return {
      outageDate,
      endDate,
      startTimestamp: new Date(sMs).toISOString(),
      endTimestamp: new Date(eMs).toISOString(),
      durationMinutes: Math.round(durationMinutes),
      outageType,
      affectedActivities: activities,
      backupAvailable: Boolean(r.backupAvailable),
      estimatedDirectLossETB:
        lossVal !== null && Number.isFinite(lossVal) && lossVal >= 0 && lossVal <= 100000000
          ? lossVal
          : null,
      notes: typeof r.notes === 'string' ? clampString(r.notes, 1000) : '',
    };
  });

  const equipment = rawEquipment.map((entry, idx) => {
    const r = entry as Record<string, unknown>;
    const name = typeof r.name === 'string' ? clampString(r.name, 140) : '';
    const category = typeof r.category === 'string' ? clampString(r.category, 80) : 'General';
    const importance = r.importance as ImportanceLevel;
    const opHrs = Number(r.operatingHoursPerDay ?? 8);
    const covHrs = Number(r.backupCoverageHours ?? 0);

    if (!name) throw new Error(`Equipment #${idx + 1} is missing a name.`);
    if (!IMPORTANCE_LEVELS.includes(importance)) {
      throw new Error(`Equipment #${idx + 1} has an invalid importance level.`);
    }

    return {
      name,
      category,
      importance,
      dependsOnElectricity: Boolean(r.dependsOnElectricity),
      operatingHoursPerDay: Number.isFinite(opHrs) ? Math.min(24, Math.max(0, opHrs)) : 8,
      backupAvailable: Boolean(r.backupAvailable),
      backupCoverageHours: Number.isFinite(covHrs) ? Math.min(720, Math.max(0, covHrs)) : 0,
      impactIfUnavailable:
        typeof r.impactIfUnavailable === 'string' ? clampString(r.impactIfUnavailable, 400) : '',
      contingencyAction:
        typeof r.contingencyAction === 'string' ? clampString(r.contingencyAction, 400) : '',
      notes: typeof r.notes === 'string' ? clampString(r.notes, 600) : '',
    };
  });

  const financialEstimates = rawEstimates.map((entry, idx) => {
    const r = entry as Record<string, unknown>;
    const title = typeof r.title === 'string' ? clampString(r.title, 140) : `Estimate ${idx + 1}`;
    const outageDurationHours = Number(r.outageDurationHours);
    const affectedOperationsPercent = Number(r.affectedOperationsPercent);
    const recoverableRevenuePercent = Number(r.recoverableRevenuePercent);
    const estimatedHourlyRevenueETB = Number(r.estimatedHourlyRevenueETB);
    const estimatedRevenueExposedETB = Number(r.estimatedRevenueExposedETB);
    const estimatedDirectRevenueLossETB = Number(r.estimatedDirectRevenueLossETB);
    const additionalExpensesETB = Number(r.additionalExpensesETB);
    const totalEstimatedImpactETB = Number(r.totalEstimatedImpactETB);

    if (
      !Number.isFinite(outageDurationHours) ||
      outageDurationHours <= 0 ||
      outageDurationHours > 720 ||
      !Number.isFinite(affectedOperationsPercent) ||
      affectedOperationsPercent < 0 ||
      affectedOperationsPercent > 100 ||
      !Number.isFinite(recoverableRevenuePercent) ||
      recoverableRevenuePercent < 0 ||
      recoverableRevenuePercent > 100
    ) {
      throw new Error(`Financial estimate #${idx + 1} has out-of-range values.`);
    }

    return {
      title,
      outageDurationHours,
      affectedOperationsPercent,
      recoverableRevenuePercent,
      estimatedHourlyRevenueETB: Math.max(0, estimatedHourlyRevenueETB || 0),
      estimatedRevenueExposedETB: Math.max(0, estimatedRevenueExposedETB || 0),
      estimatedDirectRevenueLossETB: Math.max(0, estimatedDirectRevenueLossETB || 0),
      additionalExpensesETB: Math.max(0, additionalExpensesETB || 0),
      totalEstimatedImpactETB: Math.max(0, totalEstimatedImpactETB || 0),
      assumptions: typeof r.assumptions === 'string' ? clampString(r.assumptions, 1000) : '',
    };
  });

  const continuityPlans = rawPlans.map((entry, idx) => {
    const r = entry as Record<string, unknown>;
    const title = typeof r.title === 'string' ? clampString(r.title, 140) : `Continuity Plan ${idx + 1}`;
    const checklistItems = Array.isArray(r.checklistItems)
      ? r.checklistItems
          .filter((v): v is string => typeof v === 'string')
          .map((v) => clampString(v, 160))
          .filter(Boolean)
          .slice(0, 50)
      : [];
    const completedItems = Array.isArray(r.completedItems)
      ? r.completedItems
          .filter((v): v is string => typeof v === 'string')
          .map((v) => clampString(v, 160))
          .filter((v) => checklistItems.includes(v))
          .slice(0, 50)
      : [];

    return {
      title,
      checklistItems,
      completedItems,
      reviewedAt: typeof r.reviewedAt === 'string' ? r.reviewedAt : new Date().toISOString(),
    };
  });

  const savedScenarios = rawScenarios.map((entry, idx) => {
    const r = entry as Record<string, unknown>;
    const title = typeof r.title === 'string' ? clampString(r.title, 140) : `Scenario ${idx + 1}`;
    const outageDurationHours = Number(r.outageDurationHours);
    const backupCoverageHours = Number(r.backupCoverageHours);
    if (
      !Number.isFinite(outageDurationHours) ||
      outageDurationHours <= 0 ||
      outageDurationHours > 720 ||
      !Number.isFinite(backupCoverageHours) ||
      backupCoverageHours < 0 ||
      backupCoverageHours > 720
    ) {
      throw new Error(`Saved scenario #${idx + 1} has invalid duration values.`);
    }

    return {
      title,
      outageDurationHours,
      backupCoverageHours,
      impactAssumptions:
        typeof r.impactAssumptions === 'string' ? clampString(r.impactAssumptions, 1000) : '',
      resultsSummary:
        typeof r.resultsSummary === 'string' ? clampString(r.resultsSummary, 1500) : '',
    };
  });

  const avgRev =
    biz.averageDailyRevenueETB === null || biz.averageDailyRevenueETB === undefined
      ? null
      : Number(biz.averageDailyRevenueETB);
  const empCount =
    biz.employeeCount === null || biz.employeeCount === undefined
      ? null
      : Number(biz.employeeCount);

  return {
    valid: true,
    payload: {
      schemaVersion: 1,
      exportedAt: typeof obj.exportedAt === 'string' ? obj.exportedAt : new Date().toISOString(),
      business: {
        businessName,
        businessType,
        city,
        operatingHoursPerDay,
        averageDailyRevenueETB:
          avgRev !== null && Number.isFinite(avgRev) && avgRev >= 0 ? avgRev : null,
        employeeCount:
          empCount !== null && Number.isFinite(empCount) && empCount >= 0
            ? Math.round(empCount)
            : null,
        description: typeof biz.description === 'string' ? clampString(biz.description, 500) : '',
      },
      outages,
      equipment,
      financialEstimates,
      continuityPlans,
      savedScenarios,
    },
  };
}
