import { useMemo, useState, type FormEvent } from 'react';
import { Download, Trash2 } from 'lucide-react';
import type { BusinessProfile, FinancialEstimate } from '../../types/models';
import type { TranslationDictionary } from '../../i18n/translations';
import {
  calculateFinancialImpact,
  downloadTextFile,
  escapeCsvCell,
  formatETB,
} from '../../utils/calculations';

interface FinancialImpactPageProps {
  t: TranslationDictionary;
  business: BusinessProfile;
  estimates: FinancialEstimate[];
  onCreateEstimate: (
    input: Omit<FinancialEstimate, 'id' | 'createdAt' | 'hasPendingWrites'>
  ) => Promise<void>;
  onDeleteEstimate: (id: string) => Promise<void>;
}

export function FinancialImpactPage({
  t,
  business,
  estimates,
  onCreateEstimate,
  onDeleteEstimate,
}: FinancialImpactPageProps) {
  const [title, setTitle] = useState(t.impact.defaultTitle);
  const [dailyRevenue, setDailyRevenue] = useState(
    business.averageDailyRevenueETB !== null ? String(business.averageDailyRevenueETB) : ''
  );
  const [operatingHours, setOperatingHours] = useState(String(business.operatingHoursPerDay));
  const [durationHours, setDurationHours] = useState('4');
  const [affectedPercent, setAffectedPercent] = useState('60');
  const [recoverablePercent, setRecoverablePercent] = useState('25');
  const [additionalExpenses, setAdditionalExpenses] = useState('0');
  const [assumptions, setAssumptions] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const calc = useMemo(() => {
    return calculateFinancialImpact({
      averageDailyRevenueETB: dailyRevenue === '' ? NaN : Number(dailyRevenue),
      operatingHoursPerDay: operatingHours === '' ? NaN : Number(operatingHours),
      outageDurationHours: durationHours === '' ? NaN : Number(durationHours),
      affectedOperationsPercent: affectedPercent === '' ? NaN : Number(affectedPercent),
      recoverableRevenuePercent: recoverablePercent === '' ? NaN : Number(recoverablePercent),
      additionalExpensesETB: additionalExpenses === '' ? 0 : Number(additionalExpenses),
    });
  }, [dailyRevenue, operatingHours, durationHours, affectedPercent, recoverablePercent, additionalExpenses]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!calc.valid || saving) return;
    setMessage(null);
    setSaving(true);
    try {
      const note =
        assumptions.trim() ||
        `Daily revenue ${formatETB(Number(dailyRevenue))}, ${operatingHours}h/day, ${affectedPercent}% operations affected, ${recoverablePercent}% recoverable.`;
      await onCreateEstimate({
        title: title.trim() || `${durationHours}h interruption estimate`,
        outageDurationHours: Number(durationHours),
        affectedOperationsPercent: Number(affectedPercent),
        recoverableRevenuePercent: Number(recoverablePercent),
        estimatedHourlyRevenueETB: calc.hourlyRevenueETB,
        estimatedRevenueExposedETB: calc.revenueExposedETB,
        estimatedDirectRevenueLossETB: calc.directRevenueLossETB,
        additionalExpensesETB: calc.additionalExpensesETB,
        totalEstimatedImpactETB: calc.totalEstimatedImpactETB,
        assumptions: note,
      });
      setMessage(t.impact.savedMessage);
    } finally {
      setSaving(false);
    }
  };

  const handleExportCsv = () => {
    const header = [
      'Title',
      'Outage Hours',
      'Affected Ops %',
      'Recoverable %',
      'Hourly Revenue ETB',
      'Revenue Exposed ETB',
      'Direct Revenue Loss ETB',
      'Additional Expenses ETB',
      'Total Estimated Impact ETB',
      'Assumptions',
      'Created At',
    ];
    const rows = estimates.map((e) =>
      [
        e.title,
        e.outageDurationHours,
        e.affectedOperationsPercent,
        e.recoverableRevenuePercent,
        e.estimatedHourlyRevenueETB,
        e.estimatedRevenueExposedETB,
        e.estimatedDirectRevenueLossETB,
        e.additionalExpensesETB,
        e.totalEstimatedImpactETB,
        e.assumptions,
        e.createdAt,
      ]
        .map(escapeCsvCell)
        .join(',')
    );
    downloadTextFile(
      'powerready-financial-estimates.csv',
      [header.join(','), ...rows].join('\n'),
      'text/csv;charset=utf-8;'
    );
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-[#111D2C] tracking-tight">
          {t.modules.impactTitle}
        </h1>
        <p className="text-sm text-[#4B5B6E] mt-1">{t.modules.impactSubtitle}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSave}
          className="lg:col-span-7 bg-white border border-[#E2E6EC] rounded-xl p-6 space-y-4"
        >
          <h2 className="text-base font-semibold text-[#111D2C]">{t.impact.inputsTitle}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label htmlFor="fi-title" className="block text-xs font-medium text-[#334155] mb-1">
                {t.impact.titleLabel}
              </label>
              <input
                id="fi-title"
                type="text"
                maxLength={140}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#CBD3DE] rounded-lg"
              />
            </div>

            <div>
              <label htmlFor="fi-daily" className="block text-xs font-medium text-[#334155] mb-1">
                {t.impact.dailyRevLabel} *
              </label>
              <input
                id="fi-daily"
                type="number"
                min={0}
                step="any"
                value={dailyRevenue}
                onChange={(e) => setDailyRevenue(e.target.value)}
                placeholder="8000"
                className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-[#CBD3DE] rounded-lg"
              />
            </div>

            <div>
              <label htmlFor="fi-hours" className="block text-xs font-medium text-[#334155] mb-1">
                {t.impact.opHoursLabel} *
              </label>
              <input
                id="fi-hours"
                type="number"
                min={1}
                max={24}
                step="0.5"
                value={operatingHours}
                onChange={(e) => setOperatingHours(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-[#CBD3DE] rounded-lg"
              />
            </div>

            <div>
              <label htmlFor="fi-dur" className="block text-xs font-medium text-[#334155] mb-1">
                {t.impact.durationLabel} *
              </label>
              <input
                id="fi-dur"
                type="number"
                min={0.1}
                max={720}
                step="0.5"
                value={durationHours}
                onChange={(e) => setDurationHours(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-[#CBD3DE] rounded-lg"
              />
            </div>

            <div>
              <label htmlFor="fi-aff" className="block text-xs font-medium text-[#334155] mb-1">
                {t.impact.affectedPctLabel} *
              </label>
              <input
                id="fi-aff"
                type="number"
                min={0}
                max={100}
                step="1"
                value={affectedPercent}
                onChange={(e) => setAffectedPercent(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-[#CBD3DE] rounded-lg"
              />
            </div>

            <div>
              <label htmlFor="fi-rec" className="block text-xs font-medium text-[#334155] mb-1">
                {t.impact.recoverablePctLabel} *
              </label>
              <input
                id="fi-rec"
                type="number"
                min={0}
                max={100}
                step="1"
                value={recoverablePercent}
                onChange={(e) => setRecoverablePercent(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-[#CBD3DE] rounded-lg"
              />
            </div>

            <div>
              <label htmlFor="fi-exp" className="block text-xs font-medium text-[#334155] mb-1">
                {t.impact.expensesLabel}
              </label>
              <input
                id="fi-exp"
                type="number"
                min={0}
                step="any"
                value={additionalExpenses}
                onChange={(e) => setAdditionalExpenses(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-[#CBD3DE] rounded-lg"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="fi-assump" className="block text-xs font-medium text-[#334155] mb-1">
                {t.impact.assumptionsLabel}
              </label>
              <textarea
                id="fi-assump"
                rows={2}
                maxLength={1000}
                value={assumptions}
                onChange={(e) => setAssumptions(e.target.value)}
                placeholder={t.impact.assumptionsPlaceholder}
                className="w-full px-3 py-2 text-sm border border-[#CBD3DE] rounded-lg"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="submit"
              disabled={!calc.valid || saving}
              className="px-4 py-2 text-sm font-medium bg-[#0F6A5B] text-white rounded-lg hover:bg-[#0B5347] disabled:opacity-50"
            >
              {saving ? t.common.loading : t.impact.saveEstimate}
            </button>
            {message && <span className="text-xs font-medium text-[#0F6A5B]">{message}</span>}
          </div>
        </form>

        <section className="lg:col-span-5 bg-white border border-[#E2E6EC] rounded-xl p-6 space-y-5">
          <div>
            <p className="text-xs font-semibold text-[#B4690E]">{t.impact.disclaimer}</p>
            <p className="text-3xl font-semibold text-[#111D2C] font-mono tabular-nums mt-2">
              {calc.valid ? formatETB(calc.totalEstimatedImpactETB) : '—'}
            </p>
            {!calc.valid && <p className="text-xs text-[#B42318] mt-1">{calc.error}</p>}
          </div>

          <dl className="divide-y divide-[#EEF1F5] text-sm">
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-[#4B5B6E]">{t.impact.hourlyRevenue}</dt>
              <dd className="font-mono text-[#111D2C] tabular-nums">
                {calc.valid ? formatETB(calc.hourlyRevenueETB) : '—'}
              </dd>
            </div>
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-[#4B5B6E]">{t.impact.cappedHours}</dt>
              <dd className="font-mono text-[#111D2C] tabular-nums">
                {calc.valid ? `${calc.effectiveAffectedHours}h` : '—'}
              </dd>
            </div>
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-[#4B5B6E]">{t.impact.revenueExposed}</dt>
              <dd className="font-mono text-[#111D2C] tabular-nums">
                {calc.valid ? formatETB(calc.revenueExposedETB) : '—'}
              </dd>
            </div>
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-[#4B5B6E]">{t.impact.directLoss}</dt>
              <dd className="font-mono text-[#111D2C] tabular-nums">
                {calc.valid ? formatETB(calc.directRevenueLossETB) : '—'}
              </dd>
            </div>
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-[#4B5B6E]">{t.impact.additionalExpenses}</dt>
              <dd className="font-mono text-[#111D2C] tabular-nums">
                {calc.valid ? formatETB(calc.additionalExpensesETB) : '—'}
              </dd>
            </div>
          </dl>

          <div className="border-t border-[#E8ECF2] pt-4 text-[11px] text-[#5C6B7D] space-y-1 font-mono">
            <p>{t.impact.formulaHourly}</p>
            <p>{t.impact.formulaExposed}</p>
            <p>{t.impact.formulaDirect}</p>
            <p>{t.impact.formulaTotal}</p>
          </div>
        </section>
      </div>

      <section className="bg-white border border-[#E2E6EC] rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E8ECF2] flex items-center justify-between gap-4">
          <h2 className="text-sm font-semibold text-[#111D2C]">
            {t.impact.savedEstimatesTitle(estimates.length)}
          </h2>
          {estimates.length > 0 && (
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#334155] border border-[#D8DEE6] rounded-lg hover:bg-[#F3F6F9]"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.common.exportCsv}</span>
            </button>
          )}
        </div>

        {estimates.length === 0 ? (
          <p className="p-8 text-center text-sm text-[#5C6B7D]">{t.impact.noEstimates}</p>
        ) : (
          <div className="overflow-x-auto table-scroll">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-[#E8ECF2] bg-[#F9FAFB] text-xs font-medium text-[#5C6B7D]">
                  <th className="py-3 px-5">{t.impact.colTitle}</th>
                  <th className="py-3 px-4 text-right">{t.dashboard.durationCol}</th>
                  <th className="py-3 px-4 text-right">{t.impact.colExposed}</th>
                  <th className="py-3 px-4 text-right">{t.impact.colDirectLoss}</th>
                  <th className="py-3 px-4 text-right">{t.impact.colExpenses}</th>
                  <th className="py-3 px-4 text-right">{t.impact.colTotal}</th>
                  <th className="py-3 px-5 text-right">{t.common.delete}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF1F5]">
                {estimates.map((est) => (
                  <tr key={est.id} className="hover:bg-[#F9FAFB]">
                    <td className="py-3 px-5">
                      <p className="font-medium text-[#111D2C]">
                        {est.title}
                        {est.hasPendingWrites && (
                          <span className="ml-2 text-xs font-normal text-[#B4690E]">
                            · {t.common.pendingSyncTag}
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-[#5C6B7D] mt-0.5 line-clamp-1">{est.assumptions}</p>
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs tabular-nums">
                      {est.outageDurationHours}h
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs tabular-nums">
                      {formatETB(est.estimatedRevenueExposedETB)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs tabular-nums">
                      {formatETB(est.estimatedDirectRevenueLossETB)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs tabular-nums">
                      {formatETB(est.additionalExpensesETB)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs font-semibold text-[#111D2C] tabular-nums">
                      {formatETB(est.totalEstimatedImpactETB)}
                    </td>
                    <td className="py-3 px-5 text-right">
                      <button
                        type="button"
                        onClick={() => onDeleteEstimate(est.id)}
                        aria-label={`${t.common.delete} ${est.title}`}
                        className="p-1.5 text-[#4B5B6E] hover:text-[#B42318] rounded"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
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
