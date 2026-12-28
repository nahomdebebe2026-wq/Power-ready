import { useRef, useState, type ChangeEvent } from 'react';
import { Download, Printer, Upload, CheckCircle2, AlertCircle } from 'lucide-react';
import type {
  BusinessProfile,
  ContinuityPlan,
  EquipmentItem,
  FinancialEstimate,
  OutageRecord,
  SavedScenario,
  WorkspaceBackupPayload,
} from '../../types/models';
import type { TranslationDictionary } from '../../i18n/translations';
import {
  calculatePreparednessScore,
  downloadTextFile,
  escapeCsvCell,
  formatDuration,
  formatETB,
  formatHours,
} from '../../utils/calculations';
import { validateBackupPayload } from '../../utils/validation';

interface ReportsPageProps {
  t: TranslationDictionary;
  business: BusinessProfile;
  outages: OutageRecord[];
  equipment: EquipmentItem[];
  estimates: FinancialEstimate[];
  plans: ContinuityPlan[];
  scenarios: SavedScenario[];
  isDemo: boolean;
  onImportBackup: (payload: WorkspaceBackupPayload) => Promise<void>;
}

export function ReportsPage({
  t,
  business,
  outages,
  equipment,
  estimates,
  plans,
  scenarios,
  isDemo,
  onImportBackup,
}: ReportsPageProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [pendingImport, setPendingImport] = useState<WorkspaceBackupPayload | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [importSuccess, setImportSuccess] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);

  const totalMinutes = outages.reduce((sum, o) => sum + o.durationMinutes, 0);
  const avgMinutes = outages.length > 0 ? totalMinutes / outages.length : 0;
  const longestMinutes = outages.reduce((max, o) => Math.max(max, o.durationMinutes), 0);
  const preparedness = calculatePreparednessScore(business, equipment, plans);

  const exportOutagesCsv = () => {
    const header = [
      'Start Date',
      'End Date',
      'Start ISO',
      'End ISO',
      'Duration (min)',
      'Outage Type',
      'Affected Activities',
      'Backup Available',
      'User Direct Loss (ETB)',
      'Notes',
    ];
    const rows = outages.map((o) =>
      [
        o.outageDate,
        o.endDate,
        o.startTimestamp,
        o.endTimestamp,
        o.durationMinutes,
        o.outageType,
        o.affectedActivities.join('; '),
        o.backupAvailable ? 'Yes' : 'No',
        o.estimatedDirectLossETB ?? '',
        o.notes,
      ]
        .map(escapeCsvCell)
        .join(',')
    );
    downloadTextFile('powerready-outages.csv', [header.join(','), ...rows].join('\n'), 'text/csv;charset=utf-8;');
  };

  const exportEquipmentCsv = () => {
    const header = [
      'Name',
      'Category',
      'Importance',
      'Depends On Electricity',
      'Operating Hours/Day',
      'Backup Available',
      'Backup Coverage Hours',
      'Impact If Unavailable',
      'Contingency Action',
      'Notes',
    ];
    const rows = equipment.map((e) =>
      [
        e.name,
        e.category,
        e.importance,
        e.dependsOnElectricity ? 'Yes' : 'No',
        e.operatingHoursPerDay,
        e.backupAvailable ? 'Yes' : 'No',
        e.backupCoverageHours,
        e.impactIfUnavailable,
        e.contingencyAction,
        e.notes,
      ]
        .map(escapeCsvCell)
        .join(',')
    );
    downloadTextFile('powerready-equipment.csv', [header.join(','), ...rows].join('\n'), 'text/csv;charset=utf-8;');
  };

  const exportEstimatesCsv = () => {
    const header = [
      'Title',
      'Outage Hours',
      'Affected Ops %',
      'Recoverable %',
      'Hourly Revenue (ETB)',
      'Revenue Exposed (ETB)',
      'Direct Revenue Loss (ETB)',
      'Additional Expenses (ETB)',
      'Total Estimated Impact (ETB)',
      'Assumptions',
      'Created At',
    ];
    const rows = estimates.map((est) =>
      [
        est.title,
        est.outageDurationHours,
        est.affectedOperationsPercent,
        est.recoverableRevenuePercent,
        est.estimatedHourlyRevenueETB,
        est.estimatedRevenueExposedETB,
        est.estimatedDirectRevenueLossETB,
        est.additionalExpensesETB,
        est.totalEstimatedImpactETB,
        est.assumptions,
        est.createdAt,
      ]
        .map(escapeCsvCell)
        .join(',')
    );
    downloadTextFile('powerready-financial-estimates.csv', [header.join(','), ...rows].join('\n'), 'text/csv;charset=utf-8;');
  };

  const exportJsonBackup = () => {
    const payload: WorkspaceBackupPayload = {
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      business: {
        businessName: business.businessName,
        businessType: business.businessType,
        city: business.city,
        operatingHoursPerDay: business.operatingHoursPerDay,
        averageDailyRevenueETB: business.averageDailyRevenueETB,
        employeeCount: business.employeeCount,
        description: business.description,
      },
      outages: outages.map(({ id: _id, hasPendingWrites: _p, createdAt: _c, updatedAt: _u, ...rest }) => rest),
      equipment: equipment.map(({ id: _id, hasPendingWrites: _p, createdAt: _c, updatedAt: _u, ...rest }) => rest),
      financialEstimates: estimates.map(({ id: _id, hasPendingWrites: _p, createdAt: _c, ...rest }) => rest),
      continuityPlans: plans.map(({ id: _id, hasPendingWrites: _p, createdAt: _c, updatedAt: _u, ...rest }) => rest),
      savedScenarios: scenarios.map(({ id: _id, hasPendingWrites: _p, createdAt: _c, ...rest }) => rest),
    };
    downloadTextFile(
      `powerready-backup-${business.businessName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.json`,
      JSON.stringify(payload, null, 2),
      'application/json'
    );
  };

  const handleFileSelect = async (e: ChangeEvent<HTMLInputElement>) => {
    setImportError(null);
    setImportSuccess(null);
    setPendingImport(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      setImportError(t.reports.importTooLarge);
      e.target.value = '';
      return;
    }

    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as unknown;
      const result = validateBackupPayload(parsed);
      if (!result.valid || !result.payload) {
        setImportError(result.error ?? 'Invalid backup schema.');
        return;
      }
      setPendingImport(result.payload);
    } catch (err) {
      setImportError(err instanceof Error ? err.message : 'Could not parse JSON backup file.');
    } finally {
      e.target.value = '';
    }
  };

  const confirmImport = async () => {
    if (!pendingImport || importing) return;
    setImporting(true);
    setImportError(null);
    try {
      await onImportBackup(pendingImport);
      setImportSuccess(isDemo ? t.reports.importSuccessDemo : t.reports.importSuccessReal);
      setPendingImport(null);
    } catch (err) {
      setImportError(err instanceof Error ? err.message : 'Import failed.');
    } finally {
      setImporting(false);
    }
  };

  const activePlan = plans[0] ?? null;
  const dependentEquipment = equipment.filter((e) => e.dependsOnElectricity);
  const criticalItems = dependentEquipment.filter((e) => e.importance === 'critical');
  const coveredCriticalCount = criticalItems.filter(
    (item) =>
      (item.backupAvailable && item.backupCoverageHours > 0) ||
      item.contingencyAction.trim().length > 0
  ).length;
  const completedValidCount = activePlan
    ? activePlan.completedItems.filter((i) => activePlan.checklistItems.includes(i)).length
    : 0;
  const reviewAgeDays = activePlan?.reviewedAt
    ? Math.max(0, Math.floor((Date.now() - new Date(activePlan.reviewedAt).getTime()) / (1000 * 60 * 60 * 24)))
    : null;

  const criterionLocalized = (id: string, earned: number, max: number) => {
    switch (id) {
      case 'profile':
        return {
          label: t.planner.criteria.profile,
          detail: earned === max ? t.planner.criteria.profileDone : t.planner.criteria.profileTodo,
        };
      case 'critical':
        return {
          label: t.planner.criteria.critical,
          detail:
            criticalItems.length > 0
              ? t.planner.criteria.criticalDone(criticalItems.length)
              : dependentEquipment.length > 0
                ? t.planner.criteria.criticalSome(dependentEquipment.length)
                : t.planner.criteria.criticalNone,
        };
      case 'contingency':
        return {
          label: t.planner.criteria.contingency,
          detail:
            criticalItems.length > 0
              ? t.planner.criteria.contingencyProgress(coveredCriticalCount, criticalItems.length)
              : t.planner.criteria.contingencyNone,
        };
      case 'checklist':
        return {
          label: t.planner.criteria.checklist,
          detail:
            activePlan && activePlan.checklistItems.length > 0
              ? t.planner.criteria.checklistProgress(completedValidCount, activePlan.checklistItems.length)
              : t.planner.criteria.checklistNone,
        };
      case 'review':
        return {
          label: t.planner.criteria.review,
          detail:
            reviewAgeDays === null
              ? t.planner.criteria.reviewNone
              : reviewAgeDays <= 90
                ? t.planner.criteria.reviewRecent(reviewAgeDays)
                : t.planner.criteria.reviewOld(reviewAgeDays),
        };
      default:
        return { label: id, detail: '' };
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 no-print">
        <div>
          <h1 className="text-2xl font-semibold text-[#111D2C] tracking-tight">
            {t.modules.reportsTitle}
          </h1>
          <p className="text-sm text-[#4B5B6E] mt-1">{t.modules.reportsSubtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium bg-[#0F6A5B] text-white rounded-lg hover:bg-[#0B5347] whitespace-nowrap shrink-0"
        >
          <Printer className="w-4 h-4" aria-hidden="true" />
          <span>{t.common.printReport}</span>
        </button>
      </div>

      <section className="bg-white border border-[#E2E6EC] rounded-xl p-6 space-y-5 no-print">
        <h2 className="text-sm font-semibold text-[#111D2C]">{t.reports.exportSectionTitle}</h2>
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={exportOutagesCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-[#D8DEE6] bg-white rounded-lg hover:bg-[#F3F6F9]"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.reports.outagesCsv}</span>
          </button>
          <button
            type="button"
            onClick={exportEquipmentCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-[#D8DEE6] bg-white rounded-lg hover:bg-[#F3F6F9]"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.reports.equipmentCsv}</span>
          </button>
          <button
            type="button"
            onClick={exportEstimatesCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-[#D8DEE6] bg-white rounded-lg hover:bg-[#F3F6F9]"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.reports.estimatesCsv}</span>
          </button>
          <button
            type="button"
            onClick={exportJsonBackup}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-[#0F1B2D] bg-[#0F1B2D] text-white rounded-lg hover:bg-[#1C2D47]"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.reports.fullJsonBackup}</span>
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-[#0F6A5B] text-[#0F6A5B] bg-white rounded-lg hover:bg-[#EDF7F5]"
          >
            <Upload className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.reports.importJsonBackup}</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileSelect}
            className="hidden"
          />
        </div>

        <p className="text-xs text-[#5C6B7D]">{t.reports.importHint}</p>

        {importError && (
          <div className="flex items-start gap-2 p-3 text-xs text-[#B42318] bg-[#FEF3F2] border border-[#F3C6C2] rounded-lg">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{importError}</span>
          </div>
        )}

        {importSuccess && (
          <div className="flex items-start gap-2 p-3 text-xs text-[#0F6A5B] bg-[#EDF7F5] border border-[#B8E0D8] rounded-lg">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{importSuccess}</span>
          </div>
        )}

        {pendingImport && (
          <div className="p-4 bg-[#F6F8FA] border border-[#CBD3DE] rounded-lg space-y-3">
            <p className="text-sm font-semibold text-[#111D2C]">
              {t.reports.confirmImportTitle(pendingImport.business.businessName)}
            </p>
            <p className="text-xs text-[#4B5B6E]">
              {t.reports.confirmImportBody(
                pendingImport.outages.length,
                pendingImport.equipment.length,
                pendingImport.financialEstimates.length,
                pendingImport.continuityPlans.length,
                pendingImport.savedScenarios.length
              )}
            </p>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={confirmImport}
                disabled={importing}
                className="px-4 py-2 text-xs font-medium bg-[#0F6A5B] text-white rounded-lg hover:bg-[#0B5347] disabled:opacity-60"
              >
                {importing ? t.reports.importing : t.reports.confirmImportBtn}
              </button>
              <button
                type="button"
                onClick={() => setPendingImport(null)}
                className="px-4 py-2 text-xs font-medium text-[#334155] border border-[#D8DEE6] bg-white rounded-lg hover:bg-[#F3F6F9]"
              >
                {t.common.cancel}
              </button>
            </div>
          </div>
        )}
      </section>

      <article className="bg-white border border-[#E2E6EC] rounded-xl p-7 sm:p-10 space-y-8 print:border-0 print:p-0">
        <header className="border-b border-[#E2E6EC] pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[#0F6A5B]">
              {t.brandName} · {t.reports.reportKicker}
            </p>
            <h2 className="text-2xl font-semibold text-[#111D2C] mt-1">
              {business.businessName}
            </h2>
            <p className="text-sm text-[#4B5B6E] mt-1">
              {t.enums.businessTypes[business.businessType]} · {business.city} · {business.operatingHoursPerDay}{t.dashboard.perDayUnit}
              {business.averageDailyRevenueETB !== null
                ? ` · ${t.reports.dailyRevInline}: ${formatETB(business.averageDailyRevenueETB)}`
                : ''}
            </p>
          </div>
          <p className="text-xs text-[#5C6B7D] tabular-nums">
            {t.reports.generatedOn(new Date().toLocaleDateString())}
            {isDemo ? ` · ${t.reports.sampleSuffix}` : ''}
          </p>
        </header>

        <section className="space-y-3 print-break-inside-avoid">
          <h3 className="text-base font-semibold text-[#111D2C]">{t.reports.sec1Title}</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 border-y border-[#E8ECF2] py-4 text-sm">
            <div>
              <p className="text-xs text-[#5C6B7D]">{t.reports.totalRecorded}</p>
              <p className="text-lg font-semibold font-mono tabular-nums mt-0.5">{outages.length}</p>
            </div>
            <div>
              <p className="text-xs text-[#5C6B7D]">{t.dashboard.totalHours}</p>
              <p className="text-lg font-semibold font-mono tabular-nums mt-0.5">
                {formatHours(totalMinutes / 60)}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#5C6B7D]">{t.dashboard.avgDuration}</p>
              <p className="text-lg font-semibold font-mono tabular-nums mt-0.5">
                {outages.length > 0 ? formatDuration(avgMinutes) : '—'}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#5C6B7D]">{t.reports.longestOutage}</p>
              <p className="text-lg font-semibold font-mono tabular-nums mt-0.5">
                {outages.length > 0 ? formatDuration(longestMinutes) : '—'}
              </p>
            </div>
          </div>
        </section>

        <section className="space-y-3 print-break-inside-avoid">
          <h3 className="text-base font-semibold text-[#111D2C]">{t.reports.sec2Title}</h3>
          {equipment.length === 0 ? (
            <p className="text-sm text-[#5C6B7D]">{t.reports.noEquipment}</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#D8DEE6] text-[#5C6B7D]">
                    <th className="py-2 pr-4">{t.simulator.colEquipment}</th>
                    <th className="py-2 pr-4">{t.planner.colPriority}</th>
                    <th className="py-2 pr-4">{t.dashboard.backupCol}</th>
                    <th className="py-2">{t.planner.colContingency}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF1F5]">
                  {equipment.map((eq) => (
                    <tr key={eq.id}>
                      <td className="py-2 pr-4 font-medium text-[#111D2C]">{eq.name}</td>
                      <td className="py-2 pr-4">{t.enums.importanceLevels[eq.importance]}</td>
                      <td className="py-2 pr-4 font-mono tabular-nums">
                        {eq.backupAvailable ? `${eq.backupCoverageHours}h` : t.planner.noBackup}
                      </td>
                      <td className="py-2 text-[#4B5B6E]">{eq.contingencyAction || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="space-y-3 print-break-inside-avoid">
          <h3 className="text-base font-semibold text-[#111D2C]">{t.reports.sec3Title}</h3>
          {estimates.length === 0 ? (
            <p className="text-sm text-[#5C6B7D]">{t.reports.noEstimates}</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#D8DEE6] text-[#5C6B7D]">
                    <th className="py-2 pr-4">{t.impact.colTitle}</th>
                    <th className="py-2 pr-4 text-right">{t.dashboard.durationCol}</th>
                    <th className="py-2 pr-4 text-right">{t.impact.colTotal}</th>
                    <th className="py-2">{t.impact.assumptionsLabel}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF1F5]">
                  {estimates.map((est) => (
                    <tr key={est.id}>
                      <td className="py-2 pr-4 font-medium text-[#111D2C]">{est.title}</td>
                      <td className="py-2 pr-4 text-right font-mono tabular-nums">{est.outageDurationHours}h</td>
                      <td className="py-2 pr-4 text-right font-mono font-medium tabular-nums">
                        {formatETB(est.totalEstimatedImpactETB)}
                      </td>
                      <td className="py-2 text-[#4B5B6E]">{est.assumptions}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="space-y-3 print-break-inside-avoid">
          <h3 className="text-base font-semibold text-[#111D2C]">{t.reports.sec4Title}</h3>
          {scenarios.length === 0 ? (
            <p className="text-sm text-[#5C6B7D]">{t.reports.noScenarios}</p>
          ) : (
            <ul className="divide-y divide-[#EEF1F5] text-xs">
              {scenarios.map((sc) => (
                <li key={sc.id} className="py-2.5">
                  <p className="font-semibold text-[#111D2C]">{sc.title}</p>
                  <p className="text-[#4B5B6E] mt-0.5">{sc.resultsSummary}</p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="space-y-3 print-break-inside-avoid">
          <h3 className="text-base font-semibold text-[#111D2C]">{t.reports.sec5Title}</h3>
          <p className="text-xs text-[#5C6B7D]">
            {preparedness.hasEnoughData
              ? t.reports.scoreSummary(preparedness.totalScore)
              : t.reports.scoreInsufficient}
          </p>
          <ul className="divide-y divide-[#EEF1F5] text-xs">
            {preparedness.criteria.map((c) => {
              const localized = criterionLocalized(c.id, c.earned, c.max);
              return (
                <li key={c.id} className="py-2 flex items-start justify-between gap-4">
                  <div>
                    <p className="font-medium text-[#111D2C]">{localized.label}</p>
                    <p className="text-[#5C6B7D] mt-0.5">{localized.detail}</p>
                  </div>
                  <span className="font-mono font-semibold tabular-nums shrink-0">
                    {c.earned}/{c.max}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>

        <footer className="border-t border-[#E2E6EC] pt-4 text-xs text-[#5C6B7D] flex flex-wrap items-center justify-between gap-2">
          <span>{t.brandName} · {t.reports.footerDisclaimer}</span>
          <span>{t.developerCredit}</span>
        </footer>
      </article>
    </div>
  );
}
