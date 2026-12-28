import { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { Trash2 } from 'lucide-react';
import type { BusinessProfile, EquipmentItem, SavedScenario } from '../../types/models';
import type { TranslationDictionary } from '../../i18n/translations';
import { formatETB, simulateScenario } from '../../utils/calculations';

const PRESET_DURATIONS = [1, 2, 4, 8, 12];
const PRESET_BACKUPS = [0, 1, 2, 4, 8];

interface ResilienceSimulatorPageProps {
  t: TranslationDictionary;
  business: BusinessProfile;
  equipment: EquipmentItem[];
  savedScenarios: SavedScenario[];
  onSaveScenario: (
    input: Omit<SavedScenario, 'id' | 'createdAt' | 'hasPendingWrites'>
  ) => Promise<void>;
  onDeleteScenario: (id: string) => Promise<void>;
}

export function ResilienceSimulatorPage({
  t,
  business,
  equipment,
  savedScenarios,
  onSaveScenario,
  onDeleteScenario,
}: ResilienceSimulatorPageProps) {
  const [durationHours, setDurationHours] = useState(4);
  const [useActualBackups, setUseActualBackups] = useState(true);
  const [customBackupHours, setCustomBackupHours] = useState(2);
  const [scenarioTitle, setScenarioTitle] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  const primaryResult = useMemo(
    () =>
      simulateScenario(
        equipment,
        durationHours,
        useActualBackups ? null : customBackupHours,
        business
      ),
    [equipment, durationHours, useActualBackups, customBackupHours, business]
  );

  const comparisonScenarios = useMemo(() => {
    const sCurrent = simulateScenario(equipment, durationHours, null, business);
    const s2h = simulateScenario(equipment, durationHours, 2, business);
    const s4h = simulateScenario(equipment, durationHours, 4, business);
    return [
      { label: t.simulator.compareCurrent, result: sCurrent },
      { label: t.simulator.compare2h, result: s2h },
      { label: t.simulator.compare4h, result: s4h },
    ];
  }, [equipment, durationHours, business, t]);

  const chartData = useMemo(
    () =>
      primaryResult.rows.map((row) => ({
        name: row.item.name.length > 18 ? `${row.item.name.slice(0, 18)}…` : row.item.name,
        coveredHours: row.coveredHours,
        uncoveredHours: row.uncoveredHours,
      })),
    [primaryResult]
  );

  const handleSave = async () => {
    if (saving) return;
    setSaveMessage(null);
    setSaving(true);
    try {
      const backupLabel = useActualBackups ? 'current backups' : `${customBackupHours}h backup ceiling`;
      const name = scenarioTitle.trim() || `${durationHours}h outage (${backupLabel})`;
      const assumptions = `Simulated ${durationHours}h outage using ${
        useActualBackups
          ? 'each equipment item’s recorded backup coverage'
          : `a uniform ${customBackupHours}h backup ceiling (does not assume simultaneous load power)`
      }.`;
      const summary = `${primaryResult.criticalAtRiskCount} critical item(s) at risk; ${primaryResult.insufficientBackupCount} of ${primaryResult.dependentCount} electricity-dependent items have uncovered hours (total ${primaryResult.totalUncoveredHours} item-hours uncovered).${
        primaryResult.estimatedImpactETB !== null
          ? ` Estimated impact: ${formatETB(primaryResult.estimatedImpactETB)}.`
          : ''
      }`;
      await onSaveScenario({
        title: name,
        outageDurationHours: durationHours,
        backupCoverageHours: useActualBackups ? 0 : customBackupHours,
        impactAssumptions: assumptions,
        resultsSummary: summary,
      });
      setScenarioTitle('');
      setSaveMessage(t.simulator.savedMessage);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-[#111D2C] tracking-tight">
          {t.modules.simulatorTitle}
        </h1>
        <p className="text-sm text-[#4B5B6E] mt-1">{t.modules.simulatorSubtitle}</p>
      </div>

      <p className="text-xs text-[#4B5B6E] bg-white border border-[#E2E6EC] rounded-lg px-4 py-3 leading-relaxed">
        {t.simulator.assumptionNotice}
      </p>

      <section className="bg-white border border-[#E2E6EC] rounded-xl p-6 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <p className="text-xs font-semibold text-[#111D2C] mb-2">
              {t.simulator.durationLabel}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              {PRESET_DURATIONS.map((h) => (
                <button
                  key={h}
                  type="button"
                  onClick={() => setDurationHours(h)}
                  className={`px-3.5 py-2 text-xs font-mono font-medium rounded-lg border transition-colors ${
                    durationHours === h
                      ? 'bg-[#0F1B2D] text-white border-[#0F1B2D]'
                      : 'bg-white text-[#334155] border-[#D8DEE6] hover:bg-[#F3F6F9]'
                  }`}
                >
                  {h}h
                </button>
              ))}
              <input
                type="number"
                aria-label={t.simulator.durationLabel}
                min={0.5}
                max={720}
                step="0.5"
                value={durationHours}
                onChange={(e) => setDurationHours(Math.max(0.5, Number(e.target.value) || 0.5))}
                className="w-24 px-3 py-2 text-xs font-mono tabular-nums border border-[#CBD3DE] rounded-lg"
              />
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-[#111D2C] mb-2">
              {t.simulator.backupLabel}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setUseActualBackups(true)}
                className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors ${
                  useActualBackups
                    ? 'bg-[#0F6A5B] text-white border-[#0F6A5B]'
                    : 'bg-white text-[#334155] border-[#D8DEE6] hover:bg-[#F3F6F9]'
                }`}
              >
                {t.simulator.currentRecorded}
              </button>
              {PRESET_BACKUPS.map((h) => (
                <button
                  key={h}
                  type="button"
                  onClick={() => {
                    setUseActualBackups(false);
                    setCustomBackupHours(h);
                  }}
                  className={`px-3 py-2 text-xs font-mono font-medium rounded-lg border transition-colors ${
                    !useActualBackups && customBackupHours === h
                      ? 'bg-[#0F6A5B] text-white border-[#0F6A5B]'
                      : 'bg-white text-[#334155] border-[#D8DEE6] hover:bg-[#F3F6F9]'
                  }`}
                >
                  {h}h
                </button>
              ))}
              <input
                type="number"
                aria-label={t.simulator.backupLabel}
                min={0}
                max={720}
                step="0.5"
                value={customBackupHours}
                onChange={(e) => {
                  setUseActualBackups(false);
                  setCustomBackupHours(Math.max(0, Number(e.target.value) || 0));
                }}
                className="w-20 px-2.5 py-2 text-xs font-mono tabular-nums border border-[#CBD3DE] rounded-lg"
              />
            </div>
          </div>
        </div>

        <div className="border-t border-[#E8ECF2] pt-4 flex flex-col sm:flex-row sm:items-center gap-3">
          <input
            type="text"
            maxLength={140}
            value={scenarioTitle}
            onChange={(e) => setScenarioTitle(e.target.value)}
            placeholder={t.simulator.saveTitlePlaceholder}
            className="flex-1 max-w-md px-3 py-2 text-sm border border-[#CBD3DE] rounded-lg"
          />
          <button
            type="button"
            onClick={handleSave}
            disabled={saving || equipment.length === 0}
            className="px-4 py-2 text-sm font-medium bg-[#0F6A5B] text-white rounded-lg hover:bg-[#0B5347] disabled:opacity-50 whitespace-nowrap"
          >
            {saving ? t.common.loading : t.simulator.saveScenario}
          </button>
          {saveMessage && <span className="text-xs font-medium text-[#0F6A5B]">{saveMessage}</span>}
        </div>
      </section>

      <div className="grid grid-cols-2 lg:grid-cols-4 bg-white border border-[#E2E6EC] rounded-xl divide-y lg:divide-y-0 lg:divide-x divide-[#E8ECF2]">
        <div className="p-5">
          <p className="text-xs font-medium text-[#5C6B7D]">{t.simulator.criticalAtRisk}</p>
          <p
            className={`text-2xl font-semibold tabular-nums mt-1 ${
              primaryResult.criticalAtRiskCount > 0 ? 'text-[#B42318]' : 'text-[#0F6A5B]'
            }`}
          >
            {primaryResult.criticalAtRiskCount}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-[#5C6B7D]">{t.simulator.insufficientBackup}</p>
          <p className="text-2xl font-semibold text-[#111D2C] tabular-nums mt-1">
            {primaryResult.insufficientBackupCount} / {primaryResult.dependentCount}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-[#5C6B7D]">{t.simulator.totalUncovered}</p>
          <p className="text-2xl font-semibold text-[#111D2C] tabular-nums mt-1">
            {primaryResult.totalUncoveredHours}h
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-[#5C6B7D]">{t.simulator.estimatedImpact}</p>
          <p className="text-xl font-semibold text-[#111D2C] tabular-nums mt-1">
            {primaryResult.estimatedImpactETB !== null
              ? formatETB(primaryResult.estimatedImpactETB)
              : '—'}
          </p>
          <p className="text-[11px] text-[#5C6B7D] mt-0.5">
            {primaryResult.estimatedImpactETB !== null
              ? t.simulator.indicativeSub
              : t.simulator.addRevenueSub}
          </p>
        </div>
      </div>

      {primaryResult.rows.length === 0 ? (
        <div className="bg-white border border-[#E2E6EC] rounded-xl p-10 text-center text-sm text-[#5C6B7D]">
          {t.simulator.noEquipment}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-5 bg-white border border-[#E2E6EC] rounded-xl p-6">
            <h2 className="text-sm font-semibold text-[#111D2C] mb-1">
              {t.simulator.chartTitle(durationHours)}
            </h2>
            <p className="text-xs text-[#5C6B7D] mb-4">{t.simulator.chartSub}</p>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E8ECF2" />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#5C6B7D' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#5C6B7D' }} unit="h" />
                  <Tooltip
                    formatter={(val: unknown, name: unknown) => [
                      `${Number(val)}h`,
                      name === 'coveredHours'
                        ? t.simulator.coveredLegend
                        : t.simulator.uncoveredLegend,
                    ]}
                    contentStyle={{ fontSize: 12, borderColor: '#E2E6EC', borderRadius: 8 }}
                  />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar
                    dataKey="coveredHours"
                    stackId="a"
                    name={t.simulator.coveredLegend}
                    fill="#0F6A5B"
                  />
                  <Bar
                    dataKey="uncoveredHours"
                    stackId="a"
                    name={t.simulator.uncoveredLegend}
                    fill="#B42318"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="lg:col-span-7 bg-white border border-[#E2E6EC] rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E8ECF2]">
              <h2 className="text-sm font-semibold text-[#111D2C]">{t.simulator.tableTitle}</h2>
            </div>
            <div className="overflow-x-auto table-scroll">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-[#E8ECF2] bg-[#F9FAFB] text-xs font-medium text-[#5C6B7D]">
                    <th className="py-3 px-5">{t.simulator.colEquipment}</th>
                    <th className="py-3 px-4 text-right">{t.simulator.colCovered}</th>
                    <th className="py-3 px-4 text-right">{t.simulator.colUncovered}</th>
                    <th className="py-3 px-5">{t.simulator.colContingency}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF1F5]">
                  {primaryResult.rows.map((row) => (
                    <tr
                      key={row.item.id}
                      className={row.isCriticalAtRisk ? 'bg-[#FEF3F2]/50' : ''}
                    >
                      <td className="py-3 px-5">
                        <p className="font-medium text-[#111D2C]">{row.item.name}</p>
                        <p className="text-xs text-[#5C6B7D]">
                          {t.enums.importanceLevels[row.item.importance]}
                          {row.isCriticalAtRisk ? ` · ${t.simulator.atRiskTag}` : ''}
                        </p>
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-xs text-[#0F6A5B] tabular-nums">
                        {row.coveredHours}h
                      </td>
                      <td
                        className={`py-3 px-4 text-right font-mono text-xs font-medium tabular-nums ${
                          row.uncoveredHours > 0 ? 'text-[#B42318]' : 'text-[#5C6B7D]'
                        }`}
                      >
                        {row.uncoveredHours}h
                      </td>
                      <td className="py-3 px-5 text-xs text-[#4B5B6E] max-w-xs">
                        {row.item.contingencyAction || t.simulator.noAction}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      <section className="space-y-3">
        <h2 className="text-base font-semibold text-[#111D2C]">
          {t.simulator.compareTitle(durationHours)}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {comparisonScenarios.map(({ label, result }) => (
            <div key={label} className="bg-white border border-[#E2E6EC] rounded-xl p-5 space-y-2.5">
              <h3 className="text-sm font-semibold text-[#111D2C]">{label}</h3>
              <dl className="text-xs space-y-1.5 text-[#4B5B6E]">
                <div className="flex justify-between">
                  <dt>{t.simulator.criticalAtRisk}</dt>
                  <dd
                    className={`font-mono font-semibold tabular-nums ${
                      result.criticalAtRiskCount > 0 ? 'text-[#B42318]' : 'text-[#0F6A5B]'
                    }`}
                  >
                    {result.criticalAtRiskCount}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt>{t.simulator.itemsWithGap}</dt>
                  <dd className="font-mono text-[#111D2C] tabular-nums">
                    {result.insufficientBackupCount} / {result.dependentCount}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt>{t.simulator.totalUncovered}</dt>
                  <dd className="font-mono text-[#111D2C] tabular-nums">
                    {result.totalUncoveredHours}h
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt>{t.simulator.estimatedImpact}</dt>
                  <dd className="font-mono text-[#111D2C] tabular-nums">
                    {result.estimatedImpactETB !== null ? formatETB(result.estimatedImpactETB) : '—'}
                  </dd>
                </div>
              </dl>
            </div>
          ))}
        </div>
      </section>

      {savedScenarios.length > 0 && (
        <section className="bg-white border border-[#E2E6EC] rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-[#E8ECF2]">
            <h2 className="text-sm font-semibold text-[#111D2C]">
              {t.simulator.savedScenariosTitle(savedScenarios.length)}
            </h2>
          </div>
          <ul className="divide-y divide-[#EEF1F5]">
            {savedScenarios.map((sc) => (
              <li key={sc.id} className="px-6 py-4 flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-[#111D2C]">
                    {sc.title}
                    {sc.hasPendingWrites && (
                      <span className="ml-2 text-xs font-normal text-[#B4690E]">
                        · {t.common.pendingSyncTag}
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-[#4B5B6E]">{sc.resultsSummary}</p>
                  <p className="text-[11px] text-[#64748B]">
                    {sc.impactAssumptions} · {t.simulator.savedOn(new Date(sc.createdAt).toLocaleString())}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteScenario(sc.id)}
                  aria-label={`${t.common.delete} ${sc.title}`}
                  className="p-1.5 text-[#4B5B6E] hover:text-[#B42318] rounded shrink-0"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
