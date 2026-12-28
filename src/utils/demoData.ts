import type {
  BusinessProfile,
  BusinessType,
  ContinuityPlan,
  EquipmentItem,
  FinancialEstimate,
  OutageRecord,
  SavedScenario,
} from '../types/models';

export const DEFAULT_CONTINUITY_CHECKLIST = [
  'Identify all critical electricity-dependent equipment and mark priority',
  'Assign a staff member responsible for checking backup readiness each morning',
  'Keep emergency lighting charged and placed at cashier and exit areas',
  'Maintain a paper backup receipt book and offline contact list',
  'Document safe shutdown procedures for voltage instability events',
  'Establish a written protocol for perishable or temperature-sensitive stock',
  'Review emergency contacts for local certified electricians and suppliers',
];

export const EQUIPMENT_SUGGESTIONS_BY_TYPE: Record<
  BusinessType,
  Array<{ name: string; category: string; importance: EquipmentItem['importance'] }>
> = {
  Pharmacy: [
    { name: 'Medicine refrigerator', category: 'Cold chain', importance: 'critical' },
    { name: 'Point-of-sale computer', category: 'Operations', importance: 'high' },
    { name: 'Dispensing area lighting', category: 'Facility', importance: 'high' },
    { name: 'Card / mobile payment terminal', category: 'Payments', importance: 'medium' },
  ],
  Restaurant: [
    { name: 'Walk-in freezer / fridge', category: 'Cold storage', importance: 'critical' },
    { name: 'Kitchen ventilation & hood', category: 'Kitchen', importance: 'high' },
    { name: 'POS & receipt printer', category: 'Payments', importance: 'high' },
    { name: 'Dining room lighting', category: 'Facility', importance: 'medium' },
  ],
  'Retail shop': [
    { name: 'Cash register / POS system', category: 'Payments', importance: 'critical' },
    { name: 'Security camera / alarm', category: 'Security', importance: 'high' },
    { name: 'Shop floor lighting', category: 'Facility', importance: 'high' },
    { name: 'Wi-Fi router & internet', category: 'Connectivity', importance: 'medium' },
  ],
  Workshop: [
    { name: 'Primary bench / machine tool', category: 'Production', importance: 'critical' },
    { name: 'Air compressor', category: 'Production', importance: 'high' },
    { name: 'Task lighting', category: 'Safety', importance: 'high' },
    { name: 'Job tracking computer', category: 'Operations', importance: 'medium' },
  ],
  'Small manufacturing': [
    { name: 'Main production line motor', category: 'Production', importance: 'critical' },
    { name: 'Packaging / sealing unit', category: 'Packaging', importance: 'high' },
    { name: 'Quality control scales', category: 'Quality', importance: 'high' },
    { name: 'Facility lighting', category: 'Safety', importance: 'medium' },
  ],
  'Grocery store': [
    { name: 'Dairy & meat chillers', category: 'Cold storage', importance: 'critical' },
    { name: 'Digital checkout scale & POS', category: 'Payments', importance: 'high' },
    { name: 'Storefront lighting', category: 'Facility', importance: 'high' },
    { name: 'Electronic payment terminal', category: 'Payments', importance: 'medium' },
  ],
  Other: [
    { name: 'Core operational equipment', category: 'Operations', importance: 'critical' },
    { name: 'Billing computer / terminal', category: 'Payments', importance: 'high' },
    { name: 'Workspace lighting', category: 'Facility', importance: 'high' },
    { name: 'Internet router', category: 'Connectivity', importance: 'medium' },
  ],
};

export interface DemoWorkspaceState {
  business: BusinessProfile;
  outages: OutageRecord[];
  equipment: EquipmentItem[];
  financialEstimates: FinancialEstimate[];
  continuityPlans: ContinuityPlan[];
  savedScenarios: SavedScenario[];
}

export function createDemoWorkspace(): DemoWorkspaceState {
  const now = new Date();
  const iso = (daysAgo: number, hour = 10, minute = 0) => {
    const d = new Date(now);
    d.setDate(d.getDate() - daysAgo);
    d.setHours(hour, minute, 0, 0);
    return d.toISOString();
  };
  const dateStr = (daysAgo: number) => {
    const d = new Date(now);
    d.setDate(d.getDate() - daysAgo);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  return {
    business: {
      id: 'demo-business',
      businessName: 'Demo Pharmacy',
      businessType: 'Pharmacy',
      city: 'Addis Ababa',
      operatingHoursPerDay: 12,
      averageDailyRevenueETB: 8000,
      employeeCount: 6,
      description: 'Sample business example showing how PowerReady helps track outages and plan continuity.',
      createdAt: iso(45),
      updatedAt: iso(2),
    },
    equipment: [
      {
        id: 'demo-eq-1',
        name: 'Medicine refrigerator',
        category: 'Cold chain',
        importance: 'critical',
        dependsOnElectricity: true,
        operatingHoursPerDay: 24,
        backupAvailable: false,
        backupCoverageHours: 0,
        impactIfUnavailable: 'Insulin and vaccines risk losing safe storage temperature.',
        contingencyAction: 'Transfer urgent stock to insulated cooler boxes and monitor thermometer every 30 minutes.',
        notes: 'Sample item',
        createdAt: iso(40),
        updatedAt: iso(5),
      },
      {
        id: 'demo-eq-2',
        name: 'Computer',
        category: 'Operations',
        importance: 'high',
        dependsOnElectricity: true,
        operatingHoursPerDay: 12,
        backupAvailable: true,
        backupCoverageHours: 1,
        impactIfUnavailable: 'Unable to check digital inventory or print fiscal receipts.',
        contingencyAction: 'Switch to manual prescription logbook and reconcile after power returns.',
        notes: 'Sample item',
        createdAt: iso(40),
        updatedAt: iso(5),
      },
      {
        id: 'demo-eq-3',
        name: 'Lighting',
        category: 'Facility',
        importance: 'high',
        dependsOnElectricity: true,
        operatingHoursPerDay: 12,
        backupAvailable: true,
        backupCoverageHours: 2,
        impactIfUnavailable: 'Reduced visibility for safe medication dispensing.',
        contingencyAction: 'Activate rechargeable counter lamps near shelving and dispensing desk.',
        notes: 'Sample item',
        createdAt: iso(38),
        updatedAt: iso(5),
      },
      {
        id: 'demo-eq-4',
        name: 'Payment system',
        category: 'Payments',
        importance: 'medium',
        dependsOnElectricity: true,
        operatingHoursPerDay: 12,
        backupAvailable: true,
        backupCoverageHours: 1,
        impactIfUnavailable: 'Card and digital transfer checkouts may pause.',
        contingencyAction: 'Accept cash temporarily with handwritten receipt numbers.',
        notes: 'Sample item',
        createdAt: iso(35),
        updatedAt: iso(5),
      },
    ],
    outages: [
      {
        id: 'demo-out-1',
        outageDate: dateStr(3),
        endDate: dateStr(3),
        startTimestamp: iso(3, 13, 15),
        endTimestamp: iso(3, 16, 45),
        durationMinutes: 210,
        outageType: 'complete interruption',
        affectedActivities: ['Cold chain monitoring', 'POS billing', 'Lighting'],
        backupAvailable: false,
        estimatedDirectLossETB: 1650,
        notes: 'Sample outage during afternoon peak hours.',
        createdAt: iso(3, 17, 0),
        updatedAt: iso(3, 17, 0),
      },
      {
        id: 'demo-out-2',
        outageDate: dateStr(9),
        endDate: dateStr(9),
        startTimestamp: iso(9, 9, 0),
        endTimestamp: iso(9, 10, 30),
        durationMinutes: 90,
        outageType: 'voltage instability',
        affectedActivities: ['POS billing', 'Payment system'],
        backupAvailable: true,
        estimatedDirectLossETB: 400,
        notes: 'Sample voltage fluctuation; non-essential devices unplugged.',
        createdAt: iso(9, 11, 0),
        updatedAt: iso(9, 11, 0),
      },
      {
        id: 'demo-out-3',
        outageDate: dateStr(18),
        endDate: dateStr(17),
        startTimestamp: iso(18, 22, 30),
        endTimestamp: iso(17, 2, 0),
        durationMinutes: 210,
        outageType: 'complete interruption',
        affectedActivities: ['Cold chain monitoring', 'Security systems'],
        backupAvailable: false,
        estimatedDirectLossETB: null,
        notes: 'Sample overnight outage crossing midnight.',
        createdAt: iso(17, 8, 30),
        updatedAt: iso(17, 8, 30),
      },
      {
        id: 'demo-out-4',
        outageDate: dateStr(34),
        endDate: dateStr(34),
        startTimestamp: iso(34, 14, 0),
        endTimestamp: iso(34, 18, 0),
        durationMinutes: 240,
        outageType: 'complete interruption',
        affectedActivities: ['Cold chain monitoring', 'POS billing'],
        backupAvailable: true,
        estimatedDirectLossETB: 2100,
        notes: 'Sample previous-month outage for trend comparison.',
        createdAt: iso(34, 18, 30),
        updatedAt: iso(34, 18, 30),
      },
    ],
    financialEstimates: [
      {
        id: 'demo-est-1',
        title: '4-hour afternoon peak interruption',
        outageDurationHours: 4,
        affectedOperationsPercent: 60,
        recoverableRevenuePercent: 25,
        estimatedHourlyRevenueETB: 666.67,
        estimatedRevenueExposedETB: 1600,
        estimatedDirectRevenueLossETB: 1200,
        additionalExpensesETB: 350,
        totalEstimatedImpactETB: 1550,
        assumptions: 'Sample assumption: 60% of sales depend on lighting/POS; 25% deferred until power resumes.',
        createdAt: iso(5),
      },
      {
        id: 'demo-est-2',
        title: '8-hour extended outage',
        outageDurationHours: 8,
        affectedOperationsPercent: 75,
        recoverableRevenuePercent: 15,
        estimatedHourlyRevenueETB: 666.67,
        estimatedRevenueExposedETB: 4000,
        estimatedDirectRevenueLossETB: 3400,
        additionalExpensesETB: 900,
        totalEstimatedImpactETB: 4300,
        assumptions: 'Sample assumption: extended disruption affecting refrigerated inventory handling.',
        createdAt: iso(32),
      },
    ],
    continuityPlans: [
      {
        id: 'demo-plan-1',
        title: 'Demo Pharmacy Continuity Checklist',
        checklistItems: [...DEFAULT_CONTINUITY_CHECKLIST],
        completedItems: DEFAULT_CONTINUITY_CHECKLIST.slice(0, 4),
        reviewedAt: iso(10),
        createdAt: iso(40),
        updatedAt: iso(10),
      },
    ],
    savedScenarios: [
      {
        id: 'demo-sc-1',
        title: '4h outage with current backup',
        outageDurationHours: 4,
        backupCoverageHours: 1,
        impactAssumptions: 'Sample scenario using the Demo Pharmacy equipment records.',
        resultsSummary: '1 critical item (Medicine refrigerator) has 4h uncovered; 3 other items lose 2h–3h coverage.',
        createdAt: iso(4),
      },
    ],
  };
}
