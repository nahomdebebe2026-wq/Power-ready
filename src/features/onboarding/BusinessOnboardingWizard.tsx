import { useState, type FormEvent } from 'react';
import { AlertCircle } from 'lucide-react';
import {
  BUSINESS_TYPES,
  ETHIOPIAN_CITIES,
  type BusinessProfile,
  type BusinessType,
} from '../../types/models';
import type { TranslationDictionary } from '../../i18n/translations';

interface BusinessOnboardingWizardProps {
  t: TranslationDictionary;
  initialBusiness?: BusinessProfile | null;
  submitLabel?: string;
  onSubmit: (
    data: Omit<BusinessProfile, 'id' | 'createdAt' | 'updatedAt' | 'hasPendingWrites'>
  ) => Promise<void>;
  onSignOut?: () => void;
}

export function BusinessOnboardingWizard({
  t,
  initialBusiness,
  submitLabel,
  onSubmit,
  onSignOut,
}: BusinessOnboardingWizardProps) {
  const initialCityPreset =
    initialBusiness &&
    (ETHIOPIAN_CITIES as readonly string[]).includes(initialBusiness.city)
      ? initialBusiness.city
      : initialBusiness
        ? 'Other'
        : 'Addis Ababa';

  const [businessName, setBusinessName] = useState(initialBusiness?.businessName ?? '');
  const [businessType, setBusinessType] = useState<BusinessType>(
    initialBusiness?.businessType ?? 'Pharmacy'
  );
  const [cityChoice, setCityChoice] = useState<string>(initialCityPreset);
  const [otherCity, setOtherCity] = useState(
    initialCityPreset === 'Other' ? initialBusiness?.city ?? '' : ''
  );
  const [operatingHours, setOperatingHours] = useState(
    String(initialBusiness?.operatingHoursPerDay ?? 12)
  );
  const [dailyRevenue, setDailyRevenue] = useState(
    initialBusiness?.averageDailyRevenueETB !== null &&
      initialBusiness?.averageDailyRevenueETB !== undefined
      ? String(initialBusiness.averageDailyRevenueETB)
      : ''
  );
  const [employees, setEmployees] = useState(
    initialBusiness?.employeeCount !== null && initialBusiness?.employeeCount !== undefined
      ? String(initialBusiness.employeeCount)
      : ''
  );
  const [description, setDescription] = useState(initialBusiness?.description ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setError(null);

    const nameClean = businessName.trim();
    if (!nameClean) {
      setError(t.onboarding.nameRequired);
      return;
    }

    const cityFinal = cityChoice === 'Other' ? otherCity.trim() : cityChoice;
    if (!cityFinal) {
      setError(t.onboarding.cityRequired);
      return;
    }

    const hoursNum = Number(operatingHours);
    if (!Number.isFinite(hoursNum) || hoursNum < 1 || hoursNum > 24) {
      setError(t.onboarding.hoursRange);
      return;
    }

    let revNum: number | null = null;
    if (dailyRevenue.trim() !== '') {
      revNum = Number(dailyRevenue);
      if (!Number.isFinite(revNum) || revNum < 0) {
        setError(t.onboarding.revenueNonNegative);
        return;
      }
    }

    let empNum: number | null = null;
    if (employees.trim() !== '') {
      empNum = Number(employees);
      if (!Number.isFinite(empNum) || empNum < 0) {
        setError(t.onboarding.employeesNonNegative);
        return;
      }
      empNum = Math.round(empNum);
    }

    setSaving(true);
    try {
      await onSubmit({
        businessName: nameClean,
        businessType,
        city: cityFinal,
        operatingHoursPerDay: hoursNum,
        averageDailyRevenueETB: revNum,
        employeeCount: empNum,
        description: description.trim(),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : t.onboarding.saveFailed);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={initialBusiness ? '' : 'min-h-screen bg-[#F6F8FA] flex flex-col justify-between p-6'}>
      <div className={initialBusiness ? 'w-full' : 'max-w-2xl w-full mx-auto my-auto bg-white border border-[#E2E6EC] rounded-xl p-7 sm:p-9'}>
        {!initialBusiness && (
          <div className="mb-6 pb-5 border-b border-[#E6EAF0] flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#0F6A5B] mb-1">{t.brandName}</p>
              <h1 className="text-2xl font-semibold text-[#111D2C] tracking-tight">
                {t.onboarding.title}
              </h1>
              <p className="text-sm text-[#4B5B6E] mt-1 leading-relaxed">
                {t.onboarding.subtitle}
              </p>
            </div>
            {onSignOut && (
              <button
                type="button"
                onClick={onSignOut}
                className="text-xs font-medium text-[#4B5B6E] hover:text-[#111D2C] whitespace-nowrap shrink-0"
              >
                {t.nav.signOut}
              </button>
            )}
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-2.5 p-3.5 text-sm text-[#B42318] bg-[#FEF3F2] border border-[#F3C6C2] rounded-lg"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label htmlFor="biz-name" className="block text-sm font-medium text-[#111D2C] mb-1.5">
                {t.onboarding.businessName} *
              </label>
              <input
                id="biz-name"
                type="text"
                required
                maxLength={140}
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder={t.onboarding.businessNamePlaceholder}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD3DE] rounded-lg text-[#111D2C] focus:border-[#0F6A5B] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="biz-type" className="block text-sm font-medium text-[#111D2C] mb-1.5">
                {t.onboarding.businessType} *
              </label>
              <select
                id="biz-type"
                value={businessType}
                onChange={(e) => setBusinessType(e.target.value as BusinessType)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD3DE] rounded-lg text-[#111D2C] focus:border-[#0F6A5B] focus:outline-none"
              >
                {BUSINESS_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {t.enums.businessTypes[type]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="biz-city" className="block text-sm font-medium text-[#111D2C] mb-1.5">
                {t.onboarding.city} *
              </label>
              <select
                id="biz-city"
                value={cityChoice}
                onChange={(e) => setCityChoice(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD3DE] rounded-lg text-[#111D2C] focus:border-[#0F6A5B] focus:outline-none"
              >
                {ETHIOPIAN_CITIES.map((city) => (
                  <option key={city} value={city}>
                    {city === 'Other' ? t.enums.businessTypes.Other : city}
                  </option>
                ))}
              </select>
            </div>

            {cityChoice === 'Other' && (
              <div className="sm:col-span-2">
                <label htmlFor="biz-city-other" className="block text-sm font-medium text-[#111D2C] mb-1.5">
                  {t.onboarding.otherCity} *
                </label>
                <input
                  id="biz-city-other"
                  type="text"
                  required
                  maxLength={80}
                  value={otherCity}
                  onChange={(e) => setOtherCity(e.target.value)}
                  placeholder={t.onboarding.otherCityPlaceholder}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD3DE] rounded-lg text-[#111D2C] focus:border-[#0F6A5B] focus:outline-none"
                />
              </div>
            )}

            <div>
              <label htmlFor="biz-hours" className="block text-sm font-medium text-[#111D2C] mb-1.5">
                {t.onboarding.operatingHours} *
              </label>
              <input
                id="biz-hours"
                type="number"
                required
                min={1}
                max={24}
                step="0.5"
                value={operatingHours}
                onChange={(e) => setOperatingHours(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-white border border-[#CBD3DE] rounded-lg text-[#111D2C] focus:border-[#0F6A5B] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="biz-revenue" className="block text-sm font-medium text-[#111D2C] mb-1.5">
                {t.onboarding.dailyRevenue} ({t.common.optional})
              </label>
              <input
                id="biz-revenue"
                type="number"
                min={0}
                step="any"
                value={dailyRevenue}
                onChange={(e) => setDailyRevenue(e.target.value)}
                placeholder={t.onboarding.dailyRevenuePlaceholder}
                className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-white border border-[#CBD3DE] rounded-lg text-[#111D2C] focus:border-[#0F6A5B] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="biz-employees" className="block text-sm font-medium text-[#111D2C] mb-1.5">
                {t.onboarding.employees} ({t.common.optional})
              </label>
              <input
                id="biz-employees"
                type="number"
                min={0}
                step="1"
                value={employees}
                onChange={(e) => setEmployees(e.target.value)}
                placeholder={t.onboarding.employeesPlaceholder}
                className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-white border border-[#CBD3DE] rounded-lg text-[#111D2C] focus:border-[#0F6A5B] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="biz-desc" className="block text-sm font-medium text-[#111D2C] mb-1.5">
                {t.onboarding.description} ({t.common.optional})
              </label>
              <textarea
                id="biz-desc"
                rows={3}
                maxLength={500}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={t.onboarding.descriptionPlaceholder}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD3DE] rounded-lg text-[#111D2C] focus:border-[#0F6A5B] focus:outline-none"
              />
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 text-sm font-medium bg-[#0F6A5B] text-white rounded-lg hover:bg-[#0B5347] disabled:opacity-60 transition-colors"
            >
              {saving ? t.common.loading : submitLabel ?? t.onboarding.saveProfile}
            </button>
          </div>
        </form>
      </div>

      {!initialBusiness && (
        <footer className="text-center text-xs text-[#5C6B7D] py-4">
          {t.brandName} · {t.developerCredit}
        </footer>
      )}
    </div>
  );
}
