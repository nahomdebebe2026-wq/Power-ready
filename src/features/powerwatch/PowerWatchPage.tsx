import { useMemo, useState, type FormEvent } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { AlertCircle, Plus, Search, Trash2, Edit2 } from 'lucide-react';
import { OUTAGE_TYPES, type OutageRecord, type OutageType } from '../../types/models';
import type { TranslationDictionary } from '../../i18n/translations';
import {
  buildMonthlyAnalytics,
  calculateOutageDuration,
  formatDuration,
  formatETB,
  formatHours,
} from '../../utils/calculations';

const COMMON_ACTIVITIES = [
  'Lighting',
  'POS billing',
  'Cold chain monitoring',
  'Payment system',
  'Production tools',
  'Internet / Wi-Fi',
  'Security systems',
];

function todayStr(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function isoToLocalTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '09:00';
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

interface PowerWatchPageProps {
  t: TranslationDictionary;
  outages: OutageRecord[];
  hasMore: boolean;
  loadingMore: boolean;
  onLoadMore: () => void;
  onCreate: (input: Omit<OutageRecord, 'id' | 'createdAt' | 'updatedAt' | 'hasPendingWrites'>) => Promise<void>;
  onUpdate: (id: string, input: Omit<OutageRecord, 'id' | 'createdAt' | 'updatedAt' | 'hasPendingWrites'>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function PowerWatchPage({
  t,
  outages,
  hasMore,
  loadingMore,
  onLoadMore,
  onCreate,
  onUpdate,
  onDelete,
}: PowerWatchPageProps) {
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [startDate, setStartDate] = useState(todayStr());
  const [startTime, setStartTime] = useState('13:00');
  const [endDate, setEndDate] = useState(todayStr());
  const [endTime, setEndTime] = useState('15:30');
  const [outageType, setOutageType] = useState<OutageType>('complete interruption');
  const [activities, setActivities] = useState<string[]>([]);
  const [customActivity, setCustomActivity] = useState('');
  const [backupAvailable, setBackupAvailable] = useState(false);
  const [directLoss, setDirectLoss] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | OutageType>('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [sortBy, setSortBy] = useState<'date_desc' | 'date_asc' | 'duration_desc'>('date_desc');

  const durationPreview = useMemo(
    () => calculateOutageDuration(startDate, startTime, endDate, endTime),
    [startDate, startTime, endDate, endTime]
  );

  const openNewForm = () => {
    setEditingId(null);
    const today = todayStr();
    setStartDate(today);
    setEndDate(today);
    setStartTime('13:00');
    setEndTime('15:30');
    setOutageType('complete interruption');
    setActivities([]);
    setCustomActivity('');
    setBackupAvailable(false);
    setDirectLoss('');
    setNotes('');
    setFormError(null);
    setFormOpen(true);
  };

  const openEditForm = (record: OutageRecord) => {
    setEditingId(record.id);
    setStartDate(record.outageDate);
    setEndDate(record.endDate);
    setStartTime(isoToLocalTime(record.startTimestamp));
    setEndTime(isoToLocalTime(record.endTimestamp));
    setOutageType(record.outageType);
    setActivities(record.affectedActivities);
    setCustomActivity('');
    setBackupAvailable(record.backupAvailable);
    setDirectLoss(
      record.estimatedDirectLossETB !== null ? String(record.estimatedDirectLossETB) : ''
    );
    setNotes(record.notes);
    setFormError(null);
    setFormOpen(true);
  };

  const toggleActivity = (label: string) => {
    setActivities((prev) =>
      prev.includes(label) ? prev.filter((item) => item !== label) : [...prev, label].slice(0, 20)
    );
  };

  const addCustomActivity = () => {
    const clean = customActivity.trim().slice(0, 60);
    if (!clean) return;
    if (!activities.includes(clean) && activities.length < 20) {
      setActivities((prev) => [...prev, clean]);
    }
    setCustomActivity('');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setFormError(null);

    const calc = calculateOutageDuration(startDate, startTime, endDate, endTime);
    if (!calc.valid || !calc.startIso || !calc.endIso || !calc.durationMinutes) {
      setFormError(calc.error ?? 'Invalid outage date or time.');
      return;
    }

    let lossVal: number | null = null;
    if (directLoss.trim() !== '') {
      lossVal = Number(directLoss);
      if (!Number.isFinite(lossVal) || lossVal < 0) {
        setFormError(t.onboarding.revenueNonNegative);
        return;
      }
    }

    setSaving(true);
    try {
      const payload = {
        outageDate: startDate,
        endDate,
        startTimestamp: calc.startIso,
        endTimestamp: calc.endIso,
        durationMinutes: calc.durationMinutes,
        outageType,
        affectedActivities: activities,
        backupAvailable,
        estimatedDirectLossETB: lossVal,
        notes: notes.trim(),
      };
      if (editingId) {
        await onUpdate(editingId, payload);
      } else {
        await onCreate(payload);
      }
      setFormOpen(false);
      setEditingId(null);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : t.onboarding.saveFailed);
    } finally {
      setSaving(false);
    }
  };

  const filteredOutages = useMemo(() => {
    const needle = searchTerm.trim().toLowerCase();
    const list = outages.filter((o) => {
      if (typeFilter !== 'all' && o.outageType !== typeFilter) return false;
      if (dateFrom && o.outageDate < dateFrom) return false;
      if (dateTo && o.outageDate > dateTo) return false;
      if (needle) {
        const hay = `${o.outageDate} ${o.outageType} ${o.notes} ${o.affectedActivities.join(' ')}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });

    return list.sort((a, b) => {
      if (sortBy === 'date_asc') return a.startTimestamp.localeCompare(b.startTimestamp);
      if (sortBy === 'duration_desc') return b.durationMinutes - a.durationMinutes;
      return b.startTimestamp.localeCompare(a.startTimestamp);
    });
  }, [outages, typeFilter, dateFrom, dateTo, searchTerm, sortBy]);

  const totalMinutes = filteredOutages.reduce((s, o) => s + o.durationMinutes, 0);
  const totalUserLoss = filteredOutages.reduce(
    (s, o) => s + (o.estimatedDirectLossETB ?? 0),
    0
  );
  const monthlyData = useMemo(() => buildMonthlyAnalytics(filteredOutages, []), [filteredOutages]);

  const translateActivity = (label: string) => t.enums.activities[label] ?? label;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-[#111D2C] tracking-tight">
            {t.modules.powerwatchTitle}
          </h1>
          <p className="text-sm text-[#4B5B6E] mt-1">{t.modules.powerwatchSubtitle}</p>
        </div>

        <button
          type="button"
          onClick={openNewForm}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium bg-[#0F6A5B] text-white rounded-lg hover:bg-[#0B5347] transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>{t.powerwatch.recordOutage}</span>
        </button>
      </div>

      {formOpen && (
        <section className="bg-white border border-[#E2E6EC] rounded-xl p-6">
          <h2 className="text-base font-semibold text-[#111D2C] mb-4">
            {editingId ? t.powerwatch.editOutage : t.powerwatch.newOutage}
          </h2>

          {formError && (
            <div
              role="alert"
              className="mb-4 flex items-start gap-2 p-3 text-sm text-[#B42318] bg-[#FEF3F2] border border-[#F3C6C2] rounded-lg"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label htmlFor="pw-start-date" className="block text-xs font-medium text-[#334155] mb-1">
                  {t.powerwatch.startDate} *
                </label>
                <input
                  id="pw-start-date"
                  type="date"
                  required
                  value={startDate}
                  onChange={(e) => {
                    const next = e.target.value;
                    setStartDate(next);
                    if (endDate < next) setEndDate(next);
                  }}
                  className="w-full px-3 py-2 text-sm border border-[#CBD3DE] rounded-lg"
                />
              </div>
              <div>
                <label htmlFor="pw-start-time" className="block text-xs font-medium text-[#334155] mb-1">
                  {t.powerwatch.startTime} *
                </label>
                <input
                  id="pw-start-time"
                  type="time"
                  required
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono border border-[#CBD3DE] rounded-lg"
                />
              </div>
              <div>
                <label htmlFor="pw-end-date" className="block text-xs font-medium text-[#334155] mb-1">
                  {t.powerwatch.endDate} *
                </label>
                <input
                  id="pw-end-date"
                  type="date"
                  required
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#CBD3DE] rounded-lg"
                />
              </div>
              <div>
                <label htmlFor="pw-end-time" className="block text-xs font-medium text-[#334155] mb-1">
                  {t.powerwatch.endTime} *
                </label>
                <input
                  id="pw-end-time"
                  type="time"
                  required
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono border border-[#CBD3DE] rounded-lg"
                />
              </div>
            </div>

            <div className="text-xs text-[#4B5B6E] bg-[#F6F8FA] border border-[#E2E6EC] rounded-lg px-3.5 py-2.5">
              {durationPreview.valid && durationPreview.durationMinutes ? (
                <span>
                  {t.powerwatch.calculatedDuration}:{' '}
                  <strong className="font-mono text-[#111D2C] tabular-nums">
                    {formatDuration(durationPreview.durationMinutes)} ({durationPreview.durationMinutes} {t.powerwatch.minutesUnit})
                  </strong>
                  {durationPreview.crossesMidnight ? ` · ${t.powerwatch.overnightTag}` : ''}
                </span>
              ) : (
                <span className="text-[#B42318]">{durationPreview.error}</span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label htmlFor="pw-type" className="block text-xs font-medium text-[#334155] mb-1">
                  {t.powerwatch.outageType} *
                </label>
                <select
                  id="pw-type"
                  value={outageType}
                  onChange={(e) => setOutageType(e.target.value as OutageType)}
                  className="w-full px-3 py-2 text-sm border border-[#CBD3DE] rounded-lg bg-white"
                >
                  {OUTAGE_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {t.enums.outageTypes[type]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="pw-backup" className="block text-xs font-medium text-[#334155] mb-1">
                  {t.powerwatch.backupQuestion}
                </label>
                <select
                  id="pw-backup"
                  value={backupAvailable ? 'yes' : 'no'}
                  onChange={(e) => setBackupAvailable(e.target.value === 'yes')}
                  className="w-full px-3 py-2 text-sm border border-[#CBD3DE] rounded-lg bg-white"
                >
                  <option value="no">{t.common.no}</option>
                  <option value="yes">{t.common.yes}</option>
                </select>
              </div>

              <div>
                <label htmlFor="pw-loss" className="block text-xs font-medium text-[#334155] mb-1">
                  {t.powerwatch.directLossLabel}
                </label>
                <input
                  id="pw-loss"
                  type="number"
                  min={0}
                  step="any"
                  value={directLoss}
                  onChange={(e) => setDirectLoss(e.target.value)}
                  placeholder={t.powerwatch.directLossPlaceholder}
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-[#CBD3DE] rounded-lg"
                />
              </div>
            </div>

            <div>
              <p className="text-xs font-medium text-[#334155] mb-2">
                {t.powerwatch.affectedActivities}
              </p>
              <div className="flex flex-wrap gap-2 mb-2.5">
                {COMMON_ACTIVITIES.map((label) => {
                  const selected = activities.includes(label);
                  return (
                    <button
                      key={label}
                      type="button"
                      onClick={() => toggleActivity(label)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors ${
                        selected
                          ? 'bg-[#0F1B2D] text-white border-[#0F1B2D]'
                          : 'bg-white text-[#334155] border-[#D8DEE6] hover:bg-[#F3F6F9]'
                      }`}
                    >
                      {translateActivity(label)}
                    </button>
                  );
                })}
              </div>
              <div className="flex gap-2 max-w-sm">
                <input
                  type="text"
                  maxLength={60}
                  value={customActivity}
                  onChange={(e) => setCustomActivity(e.target.value)}
                  placeholder={t.powerwatch.customActivityPlaceholder}
                  className="flex-1 px-3 py-1.5 text-xs border border-[#CBD3DE] rounded-lg"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addCustomActivity();
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={addCustomActivity}
                  className="px-3 py-1.5 text-xs font-medium border border-[#CBD3DE] rounded-lg hover:bg-[#F3F6F9]"
                >
                  {t.common.add}
                </button>
              </div>
              {activities.length > 0 && (
                <p className="text-xs text-[#5C6B7D] mt-2">
                  {t.powerwatch.selectedLabel}: {activities.map(translateActivity).join(' · ')}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="pw-notes" className="block text-xs font-medium text-[#334155] mb-1">
                {t.powerwatch.notesLabel}
              </label>
              <textarea
                id="pw-notes"
                rows={2}
                maxLength={1000}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={t.powerwatch.notesPlaceholder}
                className="w-full px-3 py-2 text-sm border border-[#CBD3DE] rounded-lg"
              />
            </div>

            <div className="flex items-center gap-3 pt-1">
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 text-sm font-medium bg-[#0F6A5B] text-white rounded-lg hover:bg-[#0B5347] disabled:opacity-60"
              >
                {saving ? t.common.loading : editingId ? t.powerwatch.updateOutage : t.powerwatch.saveOutage}
              </button>
              <button
                type="button"
                onClick={() => {
                  setFormOpen(false);
                  setEditingId(null);
                }}
                className="px-4 py-2 text-sm font-medium text-[#334155] border border-[#D8DEE6] rounded-lg hover:bg-[#F3F6F9]"
              >
                {t.common.cancel}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Summary Strip */}
      <div className="bg-white border border-[#E2E6EC] rounded-xl grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#E8ECF2]">
        <div className="p-5">
          <p className="text-xs font-medium text-[#5C6B7D]">{t.powerwatch.matchingRecords}</p>
          <p className="text-2xl font-semibold text-[#111D2C] tabular-nums mt-1">{filteredOutages.length}</p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-[#5C6B7D]">{t.powerwatch.totalDuration}</p>
          <p className="text-2xl font-semibold text-[#111D2C] tabular-nums mt-1">
            {formatHours(totalMinutes / 60)}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-[#5C6B7D]">{t.powerwatch.userLossTotal}</p>
          <p className="text-2xl font-semibold text-[#111D2C] tabular-nums mt-1">
            {totalUserLoss > 0 ? formatETB(totalUserLoss) : '—'}
          </p>
          <p className="text-xs text-[#5C6B7D] mt-0.5">{t.powerwatch.distinctFromCalculated}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border border-[#E2E6EC] rounded-xl p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
        <div className="md:col-span-4">
          <label htmlFor="pw-search" className="block text-xs font-medium text-[#5C6B7D] mb-1">
            {t.powerwatch.searchLabel}
          </label>
          <div className="relative">
            <Search className="w-4 h-4 text-[#8B97A8] absolute left-3 top-2.5" aria-hidden="true" />
            <input
              id="pw-search"
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={t.powerwatch.searchPlaceholder}
              className="w-full pl-9 pr-3 py-2 text-sm border border-[#CBD3DE] rounded-lg"
            />
          </div>
        </div>
        <div className="md:col-span-2">
          <label htmlFor="pw-filter-type" className="block text-xs font-medium text-[#5C6B7D] mb-1">
            {t.powerwatch.typeFilterLabel}
          </label>
          <select
            id="pw-filter-type"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as 'all' | OutageType)}
            className="w-full px-3 py-2 text-sm border border-[#CBD3DE] rounded-lg bg-white"
          >
            <option value="all">{t.powerwatch.allTypes}</option>
            {OUTAGE_TYPES.map((type) => (
              <option key={type} value={type}>
                {t.enums.outageTypes[type]}
              </option>
            ))}
          </select>
        </div>
        <div className="md:col-span-2">
          <label htmlFor="pw-from" className="block text-xs font-medium text-[#5C6B7D] mb-1">
            {t.powerwatch.fromDate}
          </label>
          <input
            id="pw-from"
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-[#CBD3DE] rounded-lg"
          />
        </div>
        <div className="md:col-span-2">
          <label htmlFor="pw-to" className="block text-xs font-medium text-[#5C6B7D] mb-1">
            {t.powerwatch.toDate}
          </label>
          <input
            id="pw-to"
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-[#CBD3DE] rounded-lg"
          />
        </div>
        <div className="md:col-span-2">
          <label htmlFor="pw-sort" className="block text-xs font-medium text-[#5C6B7D] mb-1">
            {t.powerwatch.sortLabel}
          </label>
          <select
            id="pw-sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="w-full px-3 py-2 text-sm border border-[#CBD3DE] rounded-lg bg-white"
          >
            <option value="date_desc">{t.powerwatch.sortNewest}</option>
            <option value="date_asc">{t.powerwatch.sortOldest}</option>
            <option value="duration_desc">{t.powerwatch.sortLongest}</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <section className="bg-white border border-[#E2E6EC] rounded-xl overflow-hidden">
        {filteredOutages.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm text-[#5C6B7D] mb-3">
              {outages.length === 0 ? t.dashboard.noOutagesYet : t.powerwatch.noMatches}
            </p>
            {outages.length === 0 && (
              <button
                type="button"
                onClick={openNewForm}
                className="px-4 py-2 text-xs font-medium bg-[#0F6A5B] text-white rounded-lg hover:bg-[#0B5347]"
              >
                {t.powerwatch.recordFirst}
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto table-scroll">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-[#E8ECF2] bg-[#F9FAFB] text-xs font-medium text-[#5C6B7D]">
                  <th className="py-3 px-5">{t.powerwatch.colDateWindow}</th>
                  <th className="py-3 px-4">{t.dashboard.typeCol}</th>
                  <th className="py-3 px-4 text-right">{t.dashboard.durationCol}</th>
                  <th className="py-3 px-4">{t.powerwatch.colActivities}</th>
                  <th className="py-3 px-4">{t.dashboard.backupCol}</th>
                  <th className="py-3 px-4 text-right">{t.powerwatch.colDirectLossOwner}</th>
                  <th className="py-3 px-5 text-right">{t.common.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF1F5]">
                {filteredOutages.map((o) => (
                  <tr key={o.id} className="hover:bg-[#F9FAFB] align-top">
                    <td className="py-3.5 px-5 whitespace-nowrap">
                      <p className="font-mono text-xs text-[#111D2C] tabular-nums">
                        {o.outageDate}
                        {o.endDate !== o.outageDate ? ` → ${o.endDate}` : ''}
                      </p>
                      <p className="font-mono text-[11px] text-[#5C6B7D] tabular-nums mt-0.5">
                        {isoToLocalTime(o.startTimestamp)}–{isoToLocalTime(o.endTimestamp)}
                        {o.hasPendingWrites ? ` · ${t.common.pendingSyncTag}` : ''}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 text-[#334155] whitespace-nowrap">
                      {t.enums.outageTypes[o.outageType]}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-xs font-medium text-[#111D2C] tabular-nums whitespace-nowrap">
                      {formatDuration(o.durationMinutes)}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#4B5B6E] max-w-[220px]">
                      {o.affectedActivities.length > 0
                        ? o.affectedActivities.map(translateActivity).join(' · ')
                        : '—'}
                      {o.notes && (
                        <p className="text-[11px] text-[#64748B] mt-1 line-clamp-2">{o.notes}</p>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#334155] whitespace-nowrap">
                      {o.backupAvailable ? t.common.yes : t.common.no}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-xs text-[#334155] tabular-nums whitespace-nowrap">
                      {formatETB(o.estimatedDirectLossETB)}
                    </td>
                    <td className="py-3.5 px-5 text-right whitespace-nowrap">
                      {confirmDeleteId === o.id ? (
                        <div className="inline-flex items-center gap-2 text-xs">
                          <button
                            type="button"
                            onClick={async () => {
                              await onDelete(o.id);
                              setConfirmDeleteId(null);
                            }}
                            className="font-medium text-[#B42318] hover:underline"
                          >
                            {t.common.confirmDelete}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="text-[#5C6B7D] hover:text-[#111D2C]"
                          >
                            {t.common.cancel}
                          </button>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openEditForm(o)}
                            aria-label={`${t.common.edit} ${o.outageDate}`}
                            className="p-1.5 text-[#4B5B6E] hover:text-[#111D2C] rounded"
                          >
                            <Edit2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(o.id)}
                            aria-label={`${t.common.delete} ${o.outageDate}`}
                            className="p-1.5 text-[#4B5B6E] hover:text-[#B42318] rounded"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {hasMore && (
          <div className="px-5 py-3 border-t border-[#E8ECF2] text-center">
            <button
              type="button"
              onClick={onLoadMore}
              disabled={loadingMore}
              className="px-4 py-1.5 text-xs font-medium text-[#0F6A5B] border border-[#0F6A5B] rounded-lg hover:bg-[#EDF7F5] disabled:opacity-50"
            >
              {loadingMore ? t.common.loading : t.powerwatch.loadOlder}
            </button>
          </div>
        )}
      </section>

      {monthlyData.length > 0 && (
        <section className="bg-white border border-[#E2E6EC] rounded-xl p-6">
          <h2 className="text-sm font-semibold text-[#111D2C] mb-1">
            {t.powerwatch.monthlyChartTitle}
          </h2>
          <p className="text-xs text-[#5C6B7D] mb-4">{t.powerwatch.monthlyChartSub}</p>
          <div className="h-56">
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
                <Bar dataKey="hours" fill="#0F6A5B" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      )}
    </div>
  );
}
