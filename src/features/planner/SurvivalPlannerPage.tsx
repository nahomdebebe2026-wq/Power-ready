import { useMemo, useState, type FormEvent } from 'react';
import { AlertTriangle, CheckSquare, Edit2, Plus, Square, Trash2 } from 'lucide-react';
import {
  IMPORTANCE_LEVELS,
  type BusinessProfile,
  type ContinuityPlan,
  type EquipmentItem,
  type ImportanceLevel,
} from '../../types/models';
import type { TranslationDictionary } from '../../i18n/translations';
import {
  DEFAULT_CONTINUITY_CHECKLIST,
  EQUIPMENT_SUGGESTIONS_BY_TYPE,
} from '../../utils/demoData';
import { calculatePreparednessScore } from '../../utils/calculations';

interface SurvivalPlannerPageProps {
  t: TranslationDictionary;
  business: BusinessProfile;
  equipment: EquipmentItem[];
  plans: ContinuityPlan[];
  onCreateEquipment: (
    input: Omit<EquipmentItem, 'id' | 'createdAt' | 'updatedAt' | 'hasPendingWrites'>
  ) => Promise<void>;
  onUpdateEquipment: (
    id: string,
    input: Omit<EquipmentItem, 'id' | 'createdAt' | 'updatedAt' | 'hasPendingWrites'>
  ) => Promise<void>;
  onDeleteEquipment: (id: string) => Promise<void>;
  onSavePlan: (
    existingPlanId: string | null,
    input: { title: string; checklistItems: string[]; completedItems: string[]; markReviewed?: boolean }
  ) => Promise<void>;
}

const IMPORTANCE_ORDER: Record<ImportanceLevel, number> = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
};

export function SurvivalPlannerPage({
  t,
  business,
  equipment,
  plans,
  onCreateEquipment,
  onUpdateEquipment,
  onDeleteEquipment,
  onSavePlan,
}: SurvivalPlannerPageProps) {
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Operations');
  const [importance, setImportance] = useState<ImportanceLevel>('high');
  const [dependsOnElectricity, setDependsOnElectricity] = useState(true);
  const [operatingHours, setOperatingHours] = useState(String(business.operatingHoursPerDay));
  const [backupAvailable, setBackupAvailable] = useState(false);
  const [backupCoverageHours, setBackupCoverageHours] = useState('0');
  const [impactIfUnavailable, setImpactIfUnavailable] = useState('');
  const [contingencyAction, setContingencyAction] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const activePlan = plans[0] ?? null;
  const [newChecklistText, setNewChecklistText] = useState('');
  const [planBusy, setPlanBusy] = useState(false);

  const suggestions = EQUIPMENT_SUGGESTIONS_BY_TYPE[business.businessType] ?? [];

  const sortedEquipment = useMemo(() => {
    return [...equipment].sort(
      (a, b) =>
        IMPORTANCE_ORDER[a.importance] - IMPORTANCE_ORDER[b.importance] ||
        a.name.localeCompare(b.name)
    );
  }, [equipment]);

  const criticalWarnings = sortedEquipment.filter(
    (item) =>
      item.dependsOnElectricity &&
      item.importance === 'critical' &&
      (!item.backupAvailable || item.backupCoverageHours <= 0)
  );

  const preparedness = useMemo(
    () => calculatePreparednessScore(business, equipment, plans),
    [business, equipment, plans]
  );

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

  const getCriterionLocalized = (id: string, earned: number, max: number) => {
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

  const openForm = (prefill?: { name: string; category: string; importance: ImportanceLevel }) => {
    setEditingId(null);
    setName(prefill?.name ?? '');
    setCategory(prefill?.category ?? 'Operations');
    setImportance(prefill?.importance ?? 'high');
    setDependsOnElectricity(true);
    setOperatingHours(String(business.operatingHoursPerDay));
    setBackupAvailable(false);
    setBackupCoverageHours('0');
    setImpactIfUnavailable('');
    setContingencyAction('');
    setNotes('');
    setFormError(null);
    setFormOpen(true);
  };

  const openEdit = (item: EquipmentItem) => {
    setEditingId(item.id);
    setName(item.name);
    setCategory(item.category);
    setImportance(item.importance);
    setDependsOnElectricity(item.dependsOnElectricity);
    setOperatingHours(String(item.operatingHoursPerDay));
    setBackupAvailable(item.backupAvailable);
    setBackupCoverageHours(String(item.backupCoverageHours));
    setImpactIfUnavailable(item.impactIfUnavailable);
    setContingencyAction(item.contingencyAction);
    setNotes(item.notes);
    setFormError(null);
    setFormOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setFormError(null);

    if (!name.trim()) {
      setFormError(t.onboarding.nameRequired);
      return;
    }
    const opHrs = Number(operatingHours);
    if (!Number.isFinite(opHrs) || opHrs < 0 || opHrs > 24) {
      setFormError(t.onboarding.hoursRange);
      return;
    }
    const covHrs = backupAvailable ? Number(backupCoverageHours) : 0;
    if (backupAvailable && (!Number.isFinite(covHrs) || covHrs < 0 || covHrs > 720)) {
      setFormError(t.onboarding.hoursRange);
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        category: category.trim() || 'Operations',
        importance,
        dependsOnElectricity,
        operatingHoursPerDay: opHrs,
        backupAvailable,
        backupCoverageHours: covHrs,
        impactIfUnavailable: impactIfUnavailable.trim(),
        contingencyAction: contingencyAction.trim(),
        notes: notes.trim(),
      };
      if (editingId) {
        await onUpdateEquipment(editingId, payload);
      } else {
        await onCreateEquipment(payload);
      }
      setFormOpen(false);
      setEditingId(null);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : t.onboarding.saveFailed);
    } finally {
      setSaving(false);
    }
  };

  const checklistItems = activePlan?.checklistItems ?? DEFAULT_CONTINUITY_CHECKLIST;
  const completedItems = activePlan?.completedItems ?? [];

  const handleToggleChecklistItem = async (itemText: string) => {
    if (planBusy) return;
    setPlanBusy(true);
    try {
      const nextCompleted = completedItems.includes(itemText)
        ? completedItems.filter((i) => i !== itemText)
        : [...completedItems, itemText];
      await onSavePlan(activePlan?.id ?? null, {
        title: activePlan?.title ?? `${business.businessName} Continuity Plan`,
        checklistItems,
        completedItems: nextCompleted,
        markReviewed: true,
      });
    } finally {
      setPlanBusy(false);
    }
  };

  const handleAddChecklistItem = async () => {
    const clean = newChecklistText.trim().slice(0, 160);
    if (!clean || planBusy || checklistItems.includes(clean) || checklistItems.length >= 50) return;
    setPlanBusy(true);
    try {
      await onSavePlan(activePlan?.id ?? null, {
        title: activePlan?.title ?? `${business.businessName} Continuity Plan`,
        checklistItems: [...checklistItems, clean],
        completedItems,
        markReviewed: true,
      });
      setNewChecklistText('');
    } finally {
      setPlanBusy(false);
    }
  };

  const handleRemoveChecklistItem = async (itemText: string) => {
    if (planBusy) return;
    setPlanBusy(true);
    try {
      const nextList = checklistItems.filter((i) => i !== itemText);
      const nextDone = completedItems.filter((i) => i !== itemText);
      await onSavePlan(activePlan?.id ?? null, {
        title: activePlan?.title ?? `${business.businessName} Continuity Plan`,
        checklistItems: nextList,
        completedItems: nextDone,
        markReviewed: true,
      });
    } finally {
      setPlanBusy(false);
    }
  };

  const handleMarkReviewed = async () => {
    if (planBusy) return;
    setPlanBusy(true);
    try {
      await onSavePlan(activePlan?.id ?? null, {
        title: activePlan?.title ?? `${business.businessName} Continuity Plan`,
        checklistItems,
        completedItems,
        markReviewed: true,
      });
    } finally {
      setPlanBusy(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-[#111D2C] tracking-tight">
            {t.modules.plannerTitle}
          </h1>
          <p className="text-sm text-[#4B5B6E] mt-1">{t.modules.plannerSubtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => openForm()}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium bg-[#0F6A5B] text-white rounded-lg hover:bg-[#0B5347] transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>{t.planner.addEquipment}</span>
        </button>
      </div>

      <p className="text-xs text-[#4B5B6E] bg-white border border-[#E2E6EC] rounded-lg px-4 py-3 leading-relaxed">
        {t.planner.safetyNotice}
      </p>

      {criticalWarnings.length > 0 && (
        <div
          role="alert"
          className="bg-[#FEF3F2] border border-[#F3C6C2] rounded-xl p-4 flex items-start gap-3 text-sm text-[#B42318]"
        >
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="font-semibold">{t.planner.criticalWarning(criticalWarnings.length)}</p>
            <p className="text-xs mt-1 text-[#912018]">
              {criticalWarnings.map((w) => w.name).join(' · ')}. {t.planner.criticalWarningHint}
            </p>
          </div>
        </div>
      )}

      {suggestions.length > 0 && (
        <section className="space-y-2">
          <p className="text-xs font-medium text-[#5C6B7D]">
            {t.planner.suggestionsHint(t.enums.businessTypes[business.businessType])}
          </p>
          <div className="flex flex-wrap gap-2">
            {suggestions.map((s) => (
              <button
                key={s.name}
                type="button"
                onClick={() => openForm(s)}
                className="px-3 py-1.5 text-xs font-medium bg-white border border-[#D8DEE6] text-[#334155] rounded-lg hover:border-[#0F6A5B] hover:text-[#0F6A5B] transition-colors"
              >
                + {s.name}
              </button>
            ))}
          </div>
        </section>
      )}

      {formOpen && (
        <section className="bg-white border border-[#E2E6EC] rounded-xl p-6">
          <h2 className="text-base font-semibold text-[#111D2C] mb-4">
            {editingId ? t.planner.editItemTitle : t.planner.addItemTitle}
          </h2>
          {formError && (
            <div className="mb-4 p-3 text-sm text-[#B42318] bg-[#FEF3F2] border border-[#F3C6C2] rounded-lg">
              {formError}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label htmlFor="eq-name" className="block text-xs font-medium text-[#334155] mb-1">
                  {t.planner.nameLabel} *
                </label>
                <input
                  id="eq-name"
                  type="text"
                  required
                  maxLength={140}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#CBD3DE] rounded-lg"
                />
              </div>
              <div>
                <label htmlFor="eq-cat" className="block text-xs font-medium text-[#334155] mb-1">
                  {t.planner.categoryLabel} *
                </label>
                <input
                  id="eq-cat"
                  type="text"
                  required
                  maxLength={80}
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder={t.planner.categoryPlaceholder}
                  className="w-full px-3 py-2 text-sm border border-[#CBD3DE] rounded-lg"
                />
              </div>
              <div>
                <label htmlFor="eq-imp" className="block text-xs font-medium text-[#334155] mb-1">
                  {t.planner.importanceLabel} *
                </label>
                <select
                  id="eq-imp"
                  value={importance}
                  onChange={(e) => setImportance(e.target.value as ImportanceLevel)}
                  className="w-full px-3 py-2 text-sm border border-[#CBD3DE] rounded-lg bg-white"
                >
                  {IMPORTANCE_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {t.enums.importanceLevels[lvl]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="eq-dep" className="block text-xs font-medium text-[#334155] mb-1">
                  {t.planner.dependsLabel}
                </label>
                <select
                  id="eq-dep"
                  value={dependsOnElectricity ? 'yes' : 'no'}
                  onChange={(e) => setDependsOnElectricity(e.target.value === 'yes')}
                  className="w-full px-3 py-2 text-sm border border-[#CBD3DE] rounded-lg bg-white"
                >
                  <option value="yes">{t.common.yes}</option>
                  <option value="no">{t.common.no}</option>
                </select>
              </div>
              <div>
                <label htmlFor="eq-hours" className="block text-xs font-medium text-[#334155] mb-1">
                  {t.planner.opHoursLabel}
                </label>
                <input
                  id="eq-hours"
                  type="number"
                  min={0}
                  max={24}
                  step="0.5"
                  value={operatingHours}
                  onChange={(e) => setOperatingHours(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-[#CBD3DE] rounded-lg"
                />
              </div>
              <div>
                <label htmlFor="eq-backup" className="block text-xs font-medium text-[#334155] mb-1">
                  {t.planner.backupAvailableLabel}
                </label>
                <select
                  id="eq-backup"
                  value={backupAvailable ? 'yes' : 'no'}
                  onChange={(e) => setBackupAvailable(e.target.value === 'yes')}
                  className="w-full px-3 py-2 text-sm border border-[#CBD3DE] rounded-lg bg-white"
                >
                  <option value="no">{t.common.no}</option>
                  <option value="yes">{t.common.yes}</option>
                </select>
              </div>
              {backupAvailable && (
                <div>
                  <label htmlFor="eq-cov" className="block text-xs font-medium text-[#334155] mb-1">
                    {t.planner.backupCoverageLabel}
                  </label>
                  <input
                    id="eq-cov"
                    type="number"
                    min={0}
                    max={720}
                    step="0.5"
                    value={backupCoverageHours}
                    onChange={(e) => setBackupCoverageHours(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-[#CBD3DE] rounded-lg"
                  />
                </div>
              )}
              <div className={backupAvailable ? 'sm:col-span-2' : 'sm:col-span-3'}>
                <label htmlFor="eq-impact" className="block text-xs font-medium text-[#334155] mb-1">
                  {t.planner.impactLabel}
                </label>
                <input
                  id="eq-impact"
                  type="text"
                  maxLength={400}
                  value={impactIfUnavailable}
                  onChange={(e) => setImpactIfUnavailable(e.target.value)}
                  placeholder={t.planner.impactPlaceholder}
                  className="w-full px-3 py-2 text-sm border border-[#CBD3DE] rounded-lg"
                />
              </div>
              <div className="sm:col-span-3">
                <label htmlFor="eq-contingency" className="block text-xs font-medium text-[#334155] mb-1">
                  {t.planner.contingencyLabel}
                </label>
                <input
                  id="eq-contingency"
                  type="text"
                  maxLength={400}
                  value={contingencyAction}
                  onChange={(e) => setContingencyAction(e.target.value)}
                  placeholder={t.planner.contingencyPlaceholder}
                  className="w-full px-3 py-2 text-sm border border-[#CBD3DE] rounded-lg"
                />
              </div>
              <div className="sm:col-span-3">
                <label htmlFor="eq-notes" className="block text-xs font-medium text-[#334155] mb-1">
                  {t.planner.notesLabel}
                </label>
                <input
                  id="eq-notes"
                  type="text"
                  maxLength={600}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#CBD3DE] rounded-lg"
                />
              </div>
            </div>

            <div className="flex items-center gap-3 pt-1">
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 text-sm font-medium bg-[#0F6A5B] text-white rounded-lg hover:bg-[#0B5347] disabled:opacity-60"
              >
                {saving ? t.common.loading : editingId ? t.planner.updateItem : t.planner.saveItem}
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

      {/* Equipment Table */}
      <section className="bg-white border border-[#E2E6EC] rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E8ECF2] flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[#111D2C]">
            {t.planner.listTitle(sortedEquipment.length)}
          </h2>
          <span className="text-xs text-[#5C6B7D]">{t.planner.sortedByPriority}</span>
        </div>

        {sortedEquipment.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm text-[#5C6B7D] mb-3">{t.planner.emptyList}</p>
            <button
              type="button"
              onClick={() => openForm()}
              className="px-4 py-2 text-xs font-medium bg-[#0F6A5B] text-white rounded-lg hover:bg-[#0B5347]"
            >
              {t.planner.addFirstItem}
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto table-scroll">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-[#E8ECF2] bg-[#F9FAFB] text-xs font-medium text-[#5C6B7D]">
                  <th className="py-3 px-5">{t.planner.colNameCat}</th>
                  <th className="py-3 px-4">{t.planner.colPriority}</th>
                  <th className="py-3 px-4">{t.planner.colElectricity}</th>
                  <th className="py-3 px-4 text-right">{t.planner.colBackup}</th>
                  <th className="py-3 px-4">{t.planner.colContingency}</th>
                  <th className="py-3 px-5 text-right">{t.common.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF1F5]">
                {sortedEquipment.map((item) => (
                  <tr key={item.id} className="hover:bg-[#F9FAFB] align-top">
                    <td className="py-3.5 px-5">
                      <p className="font-medium text-[#111D2C]">
                        {item.name}
                        {item.hasPendingWrites && (
                          <span className="ml-2 text-xs font-normal text-[#B4690E]">
                            · {t.common.pendingSyncTag}
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-[#5C6B7D] mt-0.5">
                        {item.category} · {item.operatingHoursPerDay}{t.dashboard.perDayUnit}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap text-xs font-semibold">
                      <span
                        className={
                          item.importance === 'critical'
                            ? 'text-[#B42318]'
                            : item.importance === 'high'
                              ? 'text-[#B4690E]'
                              : 'text-[#4B5B6E]'
                        }
                      >
                        {t.enums.importanceLevels[item.importance]}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#334155] whitespace-nowrap">
                      {item.dependsOnElectricity
                        ? t.planner.elecRequired
                        : t.planner.elecIndependent}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-xs tabular-nums whitespace-nowrap">
                      {item.backupAvailable ? `${item.backupCoverageHours}h` : t.planner.noBackup}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#4B5B6E] max-w-xs">
                      {item.contingencyAction || t.planner.notDocumented}
                    </td>
                    <td className="py-3.5 px-5 text-right whitespace-nowrap">
                      {confirmDeleteId === item.id ? (
                        <div className="inline-flex items-center gap-2 text-xs">
                          <button
                            type="button"
                            onClick={async () => {
                              await onDeleteEquipment(item.id);
                              setConfirmDeleteId(null);
                            }}
                            className="font-medium text-[#B42318] hover:underline"
                          >
                            {t.common.confirmDelete}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="text-[#5C6B7D]"
                          >
                            {t.common.cancel}
                          </button>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openEdit(item)}
                            aria-label={`${t.common.edit} ${item.name}`}
                            className="p-1.5 text-[#4B5B6E] hover:text-[#111D2C] rounded"
                          >
                            <Edit2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(item.id)}
                            aria-label={`${t.common.delete} ${item.name}`}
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
      </section>

      {/* Continuity Checklist + Transparent Preparedness Score */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-white border border-[#E2E6EC] rounded-xl p-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-[#111D2C]">
                {t.planner.checklistTitle}
              </h2>
              <p className="text-xs text-[#5C6B7D] mt-0.5">
                {activePlan
                  ? t.planner.lastReviewed(new Date(activePlan.reviewedAt).toLocaleDateString())
                  : t.planner.defaultChecklistHint}
              </p>
            </div>
            <button
              type="button"
              onClick={handleMarkReviewed}
              disabled={planBusy}
              className="px-3 py-1.5 text-xs font-medium text-[#0F6A5B] border border-[#0F6A5B] rounded-lg hover:bg-[#EDF7F5] disabled:opacity-50"
            >
              {t.planner.markReviewed}
            </button>
          </div>

          <ul className="divide-y divide-[#EEF1F5]">
            {checklistItems.map((itemText) => {
              const checked = completedItems.includes(itemText);
              return (
                <li key={itemText} className="py-2.5 flex items-start justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => handleToggleChecklistItem(itemText)}
                    disabled={planBusy}
                    className="flex items-start gap-2.5 text-left text-sm flex-1"
                  >
                    {checked ? (
                      <CheckSquare className="w-4 h-4 text-[#0F6A5B] shrink-0 mt-0.5" aria-hidden="true" />
                    ) : (
                      <Square className="w-4 h-4 text-[#8B97A8] shrink-0 mt-0.5" aria-hidden="true" />
                    )}
                    <span className={checked ? 'line-through text-[#64748B]' : 'text-[#111D2C]'}>
                      {itemText}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemoveChecklistItem(itemText)}
                    disabled={planBusy}
                    aria-label={`${t.common.remove}: ${itemText}`}
                    className="text-xs text-[#8B97A8] hover:text-[#B42318] shrink-0"
                  >
                    {t.common.remove}
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="flex gap-2 pt-2">
            <input
              type="text"
              maxLength={160}
              value={newChecklistText}
              onChange={(e) => setNewChecklistText(e.target.value)}
              placeholder={t.planner.addStepPlaceholder}
              className="flex-1 px-3 py-2 text-sm border border-[#CBD3DE] rounded-lg"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  void handleAddChecklistItem();
                }
              }}
            />
            <button
              type="button"
              onClick={handleAddChecklistItem}
              disabled={planBusy || !newChecklistText.trim()}
              className="px-4 py-2 text-xs font-medium bg-[#0F1B2D] text-white rounded-lg hover:bg-[#1C2D47] disabled:opacity-50"
            >
              {t.planner.addStepButton}
            </button>
          </div>
        </section>

        <section className="lg:col-span-5 bg-white border border-[#E2E6EC] rounded-xl p-6 space-y-4">
          <div>
            <h2 className="text-base font-semibold text-[#111D2C]">{t.planner.scoreTitle}</h2>
            <p className="text-xs text-[#5C6B7D] mt-0.5">{t.planner.scoreSubtitle}</p>
          </div>

          <div className="border-y border-[#E8ECF2] py-4 flex items-baseline justify-between">
            {preparedness.hasEnoughData ? (
              <>
                <span className="text-3xl font-semibold text-[#0F6A5B] tabular-nums">
                  {preparedness.totalScore}
                  <span className="text-base font-normal text-[#5C6B7D]"> / 100</span>
                </span>
                <span className="text-xs font-medium text-[#334155]">
                  {t.enums.preparednessBands[preparedness.band]}
                </span>
              </>
            ) : (
              <span className="text-sm font-medium text-[#4B5B6E]">
                {t.planner.notEnoughScoreHint}
              </span>
            )}
          </div>

          <ul className="space-y-3">
            {preparedness.criteria.map((c) => {
              const loc = getCriterionLocalized(c.id, c.earned, c.max);
              return (
                <li key={c.id} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-medium">
                    <span className="text-[#111D2C]">{loc.label}</span>
                    <span className="font-mono text-[#334155] tabular-nums">
                      {c.earned}/{c.max}
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-[#E8ECF2] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#0F6A5B]"
                      style={{ width: `${Math.min(100, Math.round((c.earned / c.max) * 100))}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-[#5C6B7D]">{loc.detail}</p>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </div>
  );
}
