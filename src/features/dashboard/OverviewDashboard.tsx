import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import type {
  AppRoute,
  BusinessProfile,
  ContinuityPlan,
  EquipmentItem,
  FinancialEstimate,
  OutageRecord,
} from '../../types/models';
import type { TranslationDictionary } from '../../i18n/translations';
import {
  buildMonthlyAnalytics,
  calculatePreparednessScore,
  formatDuration,
  formatETB,
  formatHours,
} from '../../utils/calculations';

interface OverviewDashboardProps {
  t: TranslationDictionary;
  business: BusinessProfile;
  outages: OutageRecord[];
  equipment: EquipmentItem[];
  estimates: FinancialEstimate[];
  plans: ContinuityPlan[];
  isDemo: boolean;
  onNavigate: (route: AppRoute) => void;
}

export function OverviewDashboard({
  t,
  business,
  outages,
  equipment,
  estimates,
  plans,
  onNavigate,
}: OverviewDashboardProps) {
  const totalOutages = outages.length;
  const totalMinutes = outages.reduce((sum, o) => sum + o.durationMinutes, 0);
  const totalHours = totalMinutes / 60;
  const avgMinutes = totalOutages > 0 ? totalMinutes / totalOutages : 0;
  const totalSavedEstimatesETB = estimates.reduce((sum, e) => sum + e.totalEstimatedImpactETB, 0);
  const criticalItems = equipment.filter(
    (e) => e.dependsOnElectricity && e.importance === 'critical'
  );
  const uncoveredCriticalCount = criticalItems.filter(
    (e) => !e.backupAvailable || e.backupCoverageHours <= 0
  ).length;

  const preparedness = calculatePreparednessScore(business, equipment, plans);
  const monthlyData = buildMonthlyAnalytics(outages, estimates);

  const durationTrendData = [...outages]
    .sort((a, b) => a.startTimestamp.localeCompare(b.startTimestamp))
    .slice(-14)
    .map((o) => ({
      date: o.outageDate.slice(5),
      hours: Math.round((o.durationMinutes / 60) * 100) / 100,
      type: o.outageType,
    }));

  const coverageChartData = equipment
    .filter((e) => e.dependsOnElectricity)
    .slice(0, 8)
    .map((e) => ({
      name: e.name.length > 18 ? `${e.name.slice(0, 18)}…` : e.name,
      backupHours: e.backupAvailable ? e.backupCoverageHours : 0,
      operatingHours: e.operatingHoursPerDay,
    }));

  const recentOutages = [...outages]
    .sort((a, b) => b.startTimestamp.localeCompare(a.startTimestamp))
    .slice(0, 5);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-[#111D2C] tracking-tight">
            {t.dashboard.title}
          </h1>
          <p className="text-sm text-[#4B5B6E] mt-1">
            {business.businessName} · {t.enums.businessTypes[business.businessType]} · {business.city} · {business.operatingHoursPerDay}{t.dashboard.perDayUnit}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 no-print">
          <button
            type="button"
            onClick={() => onNavigate('powerwatch')}
            className="px-3.5 py-2 text-xs font-medium bg-[#0F6A5B] text-white rounded-lg hover:bg-[#0B5347] transition-colors whitespace-nowrap"
          >
            {t.dashboard.quickRecordOutage}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('planner')}
            className="px-3.5 py-2 text-xs font-medium bg-white text-[#111D2C] border border-[#D8DEE6] rounded-lg hover:bg-[#F3F6F9] transition-colors whitespace-nowrap"
          >
            {t.dashboard.quickAddEquipment}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('impact')}
            className="px-3.5 py-2 text-xs font-medium bg-white text-[#111D2C] border border-[#D8DEE6] rounded-lg hover:bg-[#F3F6F9] transition-colors whitespace-nowrap"
          >
            {t.dashboard.quickEstimateImpact}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('simulator')}
            className="px-3.5 py-2 text-xs font-medium bg-white text-[#111D2C] border border-[#D8DEE6] rounded-lg hover:bg-[#F3F6F9] transition-colors whitespace-nowrap"
          >
            {t.dashboard.quickRunSimulator}
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <section
        aria-label={t.dashboard.title}
        className="bg-white border border-[#E2E6EC] rounded-xl grid grid-cols-2 lg:grid-cols-6 divide-y lg:divide-y-0 lg:divide-x divide-[#E8ECF2]"
      >
        <div className="p-5">
          <p className="text-xs font-medium text-[#5C6B7D]">{t.dashboard.totalOutages}</p>
          <p className="text-2xl font-semibold text-[#111D2C] tabular-nums mt-1.5">{totalOutages}</p>
          <p className="text-xs text-[#5C6B7D] mt-1">{t.dashboard.totalOutagesSub}</p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-[#5C6B7D]">{t.dashboard.totalHours}</p>
          <p className="text-2xl font-semibold text-[#111D2C] tabular-nums mt-1.5">{formatHours(totalHours)}</p>
          <p className="text-xs text-[#5C6B7D] mt-1">{t.dashboard.totalHoursSub}</p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-[#5C6B7D]">{t.dashboard.avgDuration}</p>
          <p className="text-2xl font-semibold text-[#111D2C] tabular-nums mt-1.5">
            {totalOutages > 0 ? formatDuration(avgMinutes) : '—'}
          </p>
          <p className="text-xs text-[#5C6B7D] mt-1">{t.dashboard.avgDurationSub}</p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-[#5C6B7D]">{t.dashboard.estimatedImpact}</p>
          <p className="text-xl font-semibold text-[#111D2C] tabular-nums mt-1.5">
            {estimates.length > 0 ? formatETB(totalSavedEstimatesETB) : '—'}
          </p>
          <p className="text-xs text-[#5C6B7D] mt-1">
            {t.dashboard.savedEstimatesCount(estimates.length)}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-[#5C6B7D]">{t.dashboard.criticalEquipment}</p>
          <p className="text-2xl font-semibold text-[#111D2C] tabular-nums mt-1.5">{criticalItems.length}</p>
          <p className={`text-xs mt-1 ${uncoveredCriticalCount > 0 ? 'text-[#B42318] font-medium' : 'text-[#5C6B7D]'}`}>
            {uncoveredCriticalCount > 0
              ? t.dashboard.withoutBackupCount(uncoveredCriticalCount)
              : t.dashboard.allBackedUp}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-[#5C6B7D]">{t.dashboard.preparednessScore}</p>
          {preparedness.hasEnoughData ? (
            <>
              <p className="text-2xl font-semibold text-[#0F6A5B] tabular-nums mt-1.5">
                {preparedness.totalScore}
                <span className="text-sm font-normal text-[#5C6B7D]">/100</span>
              </p>
              <p className="text-xs text-[#5C6B7D] mt-1">{t.dashboard.internalIndicator}</p>
            </>
          ) : (
            <>
              <p className="text-sm font-medium text-[#4B5B6E] mt-2 leading-snug">
                {t.dashboard.notEnoughInfo}
              </p>
              <button
                type="button"
                onClick={() => onNavigate('planner')}
                className="text-xs font-medium text-[#0F6A5B] hover:underline mt-1"
              >
                {t.dashboard.addEquipmentOrPlan}
              </button>
            </>
          )}
        </div>
      </section>

      {/* 4 Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white border border-[#E2E6EC] rounded-xl p-6">
          <h2 className="text-sm font-semibold text-[#111D2C] mb-1">
            {t.dashboard.outageDurationChart}
          </h2>
          <p className="text-xs text-[#5C6B7D] mb-4">{t.dashboard.outageDurationSub}</p>
          {durationTrendData.length > 0 ? (
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={durationTrendData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E8ECF2" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#5C6B7D' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#5C6B7D' }} unit="h" />
                  <Tooltip
                    formatter={(value: unknown) => [
                      `${Number(value).toFixed(1)} ${t.dashboard.hoursUnit}`,
                      t.dashboard.durationTooltip,
                    ]}
                    contentStyle={{ fontSize: 12, borderColor: '#E2E6EC', borderRadius: 8 }}
                  />
                  <Area
                    type="monotone"
                    dataKey="hours"
                    stroke="#0F6A5B"
                    strokeWidth={2}
                    fill="#0F6A5B"
                    fillOpacity={0.12}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-60 flex flex-col items-center justify-center text-center text-sm text-[#5C6B7D]">
              <p>{t.dashboard.noOutagesYet}</p>
            </div>
          )}
        </section>

        <section className="bg-white border border-[#E2E6EC] rounded-xl p-6">
          <h2 className="text-sm font-semibold text-[#111D2C] mb-1">
            {t.dashboard.monthlyHoursChart}
          </h2>
          <p className="text-xs text-[#5C6B7D] mb-4">{t.dashboard.monthlyHoursSub}</p>
          {monthlyData.length > 0 ? (
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E8ECF2" />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#5C6B7D' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#5C6B7D' }} unit="h" />
                  <Tooltip
                    formatter={(value: unknown) => [
                      `${Number(value).toFixed(1)} ${t.dashboard.hoursUnit}`,
                      t.dashboard.totalHours,
                    ]}
                    contentStyle={{ fontSize: 12, borderColor: '#E2E6EC', borderRadius: 8 }}
                  />
                  <Bar dataKey="hours" fill="#0F1B2D" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-60 flex items-center justify-center text-sm text-[#5C6B7D]">
              {t.dashboard.noMonthlyTotals}
            </div>
          )}
        </section>

        <section className="bg-white border border-[#E2E6EC] rounded-xl p-6">
          <h2 className="text-sm font-semibold text-[#111D2C] mb-1">
            {t.dashboard.monthlyImpactChart}
          </h2>
          <p className="text-xs text-[#5C6B7D] mb-4">{t.dashboard.monthlyImpactSub}</p>
          {monthlyData.some((m) => m.estimatedImpactETB > 0 || m.directLossETB > 0) ? (
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E8ECF2" />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#5C6B7D' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#5C6B7D' }} />
                  <Tooltip
                    formatter={(value: unknown, name: unknown) => [
                      formatETB(Number(value)),
                      name === 'estimatedImpactETB'
                        ? t.dashboard.calculatedEstimateLegend
                        : t.dashboard.userLossLegend,
                    ]}
                    contentStyle={{ fontSize: 12, borderColor: '#E2E6EC', borderRadius: 8 }}
                  />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar
                    dataKey="estimatedImpactETB"
                    name={t.dashboard.calculatedEstimateLegend}
                    fill="#B4690E"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="directLossETB"
                    name={t.dashboard.userLossLegend}
                    fill="#64748B"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-60 flex items-center justify-center text-sm text-[#5C6B7D]">
              {t.dashboard.monthlyImpactEmpty}
            </div>
          )}
        </section>

        <section className="bg-white border border-[#E2E6EC] rounded-xl p-6">
          <h2 className="text-sm font-semibold text-[#111D2C] mb-1">
            {t.dashboard.equipmentCoverageChart}
          </h2>
          <p className="text-xs text-[#5C6B7D] mb-4">{t.dashboard.equipmentCoverageSub}</p>
          {coverageChartData.length > 0 ? (
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={coverageChartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E8ECF2" />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#5C6B7D' }} interval={0} />
                  <YAxis tick={{ fontSize: 11, fill: '#5C6B7D' }} unit="h" />
                  <Tooltip
                    formatter={(value: unknown, name: unknown) => [
                      `${Number(value)}h`,
                      name === 'backupHours'
                        ? t.dashboard.backupCoverageLegend
                        : t.dashboard.operatingHoursLegend,
                    ]}
                    contentStyle={{ fontSize: 12, borderColor: '#E2E6EC', borderRadius: 8 }}
                  />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar
                    dataKey="operatingHours"
                    name={t.dashboard.operatingHoursLegend}
                    fill="#CBD5E1"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="backupHours"
                    name={t.dashboard.backupCoverageLegend}
                    fill="#0F6A5B"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-60 flex items-center justify-center text-sm text-[#5C6B7D]">
              {t.dashboard.equipmentCoverageEmpty}
            </div>
          )}
        </section>
      </div>

      {/* Recent outage activity table */}
      <section className="bg-white border border-[#E2E6EC] rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E8ECF2] flex items-center justify-between gap-4">
          <h2 className="text-sm font-semibold text-[#111D2C]">{t.dashboard.recentOutages}</h2>
          <button
            type="button"
            onClick={() => onNavigate('powerwatch')}
            className="text-xs font-medium text-[#0F6A5B] hover:underline whitespace-nowrap"
          >
            {t.dashboard.viewAllPowerWatch}
          </button>
        </div>

        {recentOutages.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-sm text-[#5C6B7D] mb-4">{t.dashboard.noOutagesYet}</p>
            <button
              type="button"
              onClick={() => onNavigate('powerwatch')}
              className="px-4 py-2 text-xs font-medium bg-[#0F6A5B] text-white rounded-lg hover:bg-[#0B5347]"
            >
              {t.dashboard.quickRecordOutage}
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto table-scroll">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-[#E8ECF2] bg-[#F9FAFB] text-xs font-medium text-[#5C6B7D]">
                  <th className="py-3 px-6">{t.dashboard.dateCol}</th>
                  <th className="py-3 px-4">{t.dashboard.typeCol}</th>
                  <th className="py-3 px-4 text-right">{t.dashboard.durationCol}</th>
                  <th className="py-3 px-4">{t.dashboard.backupCol}</th>
                  <th className="py-3 px-6 text-right">{t.dashboard.userLossCol}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF1F5]">
                {recentOutages.map((outage) => (
                  <tr key={outage.id} className="hover:bg-[#F9FAFB]">
                    <td className="py-3 px-6 font-mono text-xs text-[#111D2C] tabular-nums whitespace-nowrap">
                      {outage.outageDate}
                      {outage.endDate !== outage.outageDate ? ` → ${outage.endDate}` : ''}
                      {outage.hasPendingWrites && (
                        <span className="ml-2 font-sans text-[#B4690E]">
                          · {t.common.pendingSyncTag}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-[#334155] whitespace-nowrap">
                      {t.enums.outageTypes[outage.outageType]}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs text-[#111D2C] tabular-nums whitespace-nowrap">
                      {formatDuration(outage.durationMinutes)}
                    </td>
                    <td className="py-3 px-4 text-[#334155] whitespace-nowrap">
                      {outage.backupAvailable ? t.common.yes : t.common.no}
                    </td>
                    <td className="py-3 px-6 text-right font-mono text-xs text-[#334155] tabular-nums whitespace-nowrap">
                      {formatETB(outage.estimatedDirectLossETB)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
