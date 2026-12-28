import type {
  AppLanguage,
  BusinessType,
  ImportanceLevel,
  OutageType,
} from '../types/models';

export interface TranslationDictionary {
  brandName: string;
  tagline: string;
  developerCredit: string;
  demoBanner: string;
  demoBadge: string;
  demoReset: string;
  exitDemo: string;
  enums: {
    businessTypes: Record<BusinessType, string>;
    outageTypes: Record<OutageType, string>;
    importanceLevels: Record<ImportanceLevel, string>;
    activities: Record<string, string>;
    preparednessBands: Record<'insufficient' | 'starting' | 'developing' | 'strong', string>;
  };
  nav: {
    overview: string;
    powerwatch: string;
    planner: string;
    impact: string;
    simulator: string;
    reports: string;
    settings: string;
    signOut: string;
    openMenu: string;
    closeMenu: string;
  };
  auth: {
    heroTitle: string;
    heroSubtitle: string;
    feature1Title: string;
    feature1Desc: string;
    feature2Title: string;
    feature2Desc: string;
    feature3Title: string;
    feature3Desc: string;
    feature4Title: string;
    feature4Desc: string;
    tryDemoHint: string;
    signInTitle: string;
    signInSubtitle: string;
    registerTitle: string;
    registerSubtitle: string;
    resetTitle: string;
    resetSubtitle: string;
    emailLabel: string;
    emailPlaceholder: string;
    displayNamePlaceholder: string;
    passwordLabel: string;
    confirmPasswordLabel: string;
    displayNameLabel: string;
    acceptTerms: string;
    signInButton: string;
    registerButton: string;
    resetButton: string;
    forgotPassword: string;
    switchToRegister: string;
    switchToSignIn: string;
    backToSignIn: string;
    tryDemo: string;
    showPassword: string;
    hidePassword: string;
    passwordGuidance: string;
    emailVerifiedWarning: string;
    resendVerification: string;
    verificationSent: string;
    verificationSendFailed: string;
    resetSentNeutral: string;
    loadingSession: string;
    sharedDeviceNotice: string;
    invalidEmail: string;
    enterPassword: string;
    weakPassword: string;
    passwordMismatch: string;
    termsRequired: string;
  };
  sync: {
    synced: string;
    saving: string;
    pendingSync: string;
    offlineCached: string;
    syncFailed: string;
    refresh: string;
    retry: string;
    lastSynced: string;
    cachedLabel: string;
    neverSynced: string;
    dismiss: string;
    offlineTitle: string;
    onlineTitle: string;
    conflictNotice: string;
  };
  dashboard: {
    title: string;
    subtitle: string;
    totalOutages: string;
    totalOutagesSub: string;
    totalHours: string;
    totalHoursSub: string;
    avgDuration: string;
    avgDurationSub: string;
    estimatedImpact: string;
    savedEstimatesCount: (n: number) => string;
    criticalEquipment: string;
    withoutBackupCount: (n: number) => string;
    allBackedUp: string;
    preparednessScore: string;
    internalIndicator: string;
    addEquipmentOrPlan: string;
    notEnoughInfo: string;
    quickRecordOutage: string;
    quickAddEquipment: string;
    quickEstimateImpact: string;
    quickRunSimulator: string;
    recentOutages: string;
    viewAllPowerWatch: string;
    noOutagesYet: string;
    outageDurationChart: string;
    outageDurationSub: string;
    monthlyHoursChart: string;
    monthlyHoursSub: string;
    monthlyImpactChart: string;
    monthlyImpactSub: string;
    monthlyImpactEmpty: string;
    noMonthlyTotals: string;
    equipmentCoverageChart: string;
    equipmentCoverageSub: string;
    equipmentCoverageEmpty: string;
    calculatedEstimateLegend: string;
    userLossLegend: string;
    operatingHoursLegend: string;
    backupCoverageLegend: string;
    dateCol: string;
    typeCol: string;
    durationCol: string;
    backupCol: string;
    userLossCol: string;
    perDayUnit: string;
    hoursUnit: string;
    durationTooltip: string;
  };
  common: {
    save: string;
    cancel: string;
    delete: string;
    confirmDelete: string;
    edit: string;
    add: string;
    remove: string;
    search: string;
    filterAll: string;
    loading: string;
    yes: string;
    no: string;
    language: string;
    optional: string;
    required: string;
    exportCsv: string;
    exportJson: string;
    printReport: string;
    noData: string;
    pendingSyncTag: string;
    actions: string;
  };
  onboarding: {
    title: string;
    subtitle: string;
    businessName: string;
    businessNamePlaceholder: string;
    businessType: string;
    city: string;
    otherCity: string;
    otherCityPlaceholder: string;
    operatingHours: string;
    dailyRevenue: string;
    dailyRevenuePlaceholder: string;
    employees: string;
    employeesPlaceholder: string;
    description: string;
    descriptionPlaceholder: string;
    saveProfile: string;
    saveProfileChanges: string;
    nameRequired: string;
    cityRequired: string;
    hoursRange: string;
    revenueNonNegative: string;
    employeesNonNegative: string;
    saveFailed: string;
  };
  modules: {
    powerwatchTitle: string;
    powerwatchSubtitle: string;
    plannerTitle: string;
    plannerSubtitle: string;
    impactTitle: string;
    impactSubtitle: string;
    simulatorTitle: string;
    simulatorSubtitle: string;
    reportsTitle: string;
    reportsSubtitle: string;
    settingsTitle: string;
    settingsSubtitle: string;
  };
  powerwatch: {
    recordOutage: string;
    editOutage: string;
    newOutage: string;
    startDate: string;
    startTime: string;
    endDate: string;
    endTime: string;
    calculatedDuration: string;
    overnightTag: string;
    minutesUnit: string;
    outageType: string;
    backupQuestion: string;
    directLossLabel: string;
    directLossPlaceholder: string;
    affectedActivities: string;
    customActivityPlaceholder: string;
    selectedLabel: string;
    notesLabel: string;
    notesPlaceholder: string;
    saveOutage: string;
    updateOutage: string;
    matchingRecords: string;
    totalDuration: string;
    userLossTotal: string;
    distinctFromCalculated: string;
    searchPlaceholder: string;
    searchLabel: string;
    typeFilterLabel: string;
    allTypes: string;
    fromDate: string;
    toDate: string;
    sortLabel: string;
    sortNewest: string;
    sortOldest: string;
    sortLongest: string;
    noMatches: string;
    recordFirst: string;
    colDateWindow: string;
    colActivities: string;
    colDirectLossOwner: string;
    loadOlder: string;
    monthlyChartTitle: string;
    monthlyChartSub: string;
  };
  planner: {
    addEquipment: string;
    editItemTitle: string;
    addItemTitle: string;
    safetyNotice: string;
    criticalWarning: (n: number) => string;
    criticalWarningHint: string;
    suggestionsHint: (bizType: string) => string;
    nameLabel: string;
    categoryLabel: string;
    categoryPlaceholder: string;
    importanceLabel: string;
    dependsLabel: string;
    opHoursLabel: string;
    backupAvailableLabel: string;
    backupCoverageLabel: string;
    impactLabel: string;
    impactPlaceholder: string;
    contingencyLabel: string;
    contingencyPlaceholder: string;
    notesLabel: string;
    saveItem: string;
    updateItem: string;
    listTitle: (n: number) => string;
    sortedByPriority: string;
    emptyList: string;
    addFirstItem: string;
    colNameCat: string;
    colPriority: string;
    colElectricity: string;
    colBackup: string;
    colContingency: string;
    elecRequired: string;
    elecIndependent: string;
    noBackup: string;
    notDocumented: string;
    checklistTitle: string;
    lastReviewed: (date: string) => string;
    defaultChecklistHint: string;
    markReviewed: string;
    addStepPlaceholder: string;
    addStepButton: string;
    scoreTitle: string;
    scoreSubtitle: string;
    notEnoughScoreHint: string;
    criteria: {
      profile: string;
      profileDone: string;
      profileTodo: string;
      critical: string;
      criticalNone: string;
      criticalSome: (n: number) => string;
      criticalDone: (n: number) => string;
      contingency: string;
      contingencyNone: string;
      contingencyProgress: (done: number, total: number) => string;
      checklist: string;
      checklistNone: string;
      checklistProgress: (done: number, total: number) => string;
      review: string;
      reviewNone: string;
      reviewRecent: (days: number) => string;
      reviewOld: (days: number) => string;
    };
  };
  impact: {
    inputsTitle: string;
    titleLabel: string;
    defaultTitle: string;
    dailyRevLabel: string;
    opHoursLabel: string;
    durationLabel: string;
    affectedPctLabel: string;
    recoverablePctLabel: string;
    expensesLabel: string;
    assumptionsLabel: string;
    assumptionsPlaceholder: string;
    saveEstimate: string;
    savedMessage: string;
    disclaimer: string;
    hourlyRevenue: string;
    cappedHours: string;
    revenueExposed: string;
    directLoss: string;
    additionalExpenses: string;
    savedEstimatesTitle: (n: number) => string;
    noEstimates: string;
    colTitle: string;
    colExposed: string;
    colDirectLoss: string;
    colExpenses: string;
    colTotal: string;
    formulaHourly: string;
    formulaExposed: string;
    formulaDirect: string;
    formulaTotal: string;
  };
  simulator: {
    assumptionNotice: string;
    durationLabel: string;
    backupLabel: string;
    currentRecorded: string;
    saveTitlePlaceholder: string;
    saveScenario: string;
    savedMessage: string;
    criticalAtRisk: string;
    insufficientBackup: string;
    totalUncovered: string;
    estimatedImpact: string;
    indicativeSub: string;
    addRevenueSub: string;
    noEquipment: string;
    chartTitle: (h: number) => string;
    chartSub: string;
    coveredLegend: string;
    uncoveredLegend: string;
    tableTitle: string;
    colEquipment: string;
    colCovered: string;
    colUncovered: string;
    colContingency: string;
    atRiskTag: string;
    noAction: string;
    compareTitle: (h: number) => string;
    compareCurrent: string;
    compare2h: string;
    compare4h: string;
    itemsWithGap: string;
    savedScenariosTitle: (n: number) => string;
    savedOn: (date: string) => string;
  };
  reports: {
    exportSectionTitle: string;
    outagesCsv: string;
    equipmentCsv: string;
    estimatesCsv: string;
    fullJsonBackup: string;
    importJsonBackup: string;
    importHint: string;
    importTooLarge: string;
    importSuccessDemo: string;
    importSuccessReal: string;
    confirmImportTitle: (name: string) => string;
    confirmImportBody: (o: number, eq: number, est: number, p: number, sc: number) => string;
    confirmImportBtn: string;
    importing: string;
    reportKicker: string;
    dailyRevInline: string;
    generatedOn: (date: string) => string;
    sampleSuffix: string;
    sec1Title: string;
    totalRecorded: string;
    longestOutage: string;
    sec2Title: string;
    sec3Title: string;
    sec4Title: string;
    sec5Title: string;
    noEquipment: string;
    noEstimates: string;
    noScenarios: string;
    scoreSummary: (score: number) => string;
    scoreInsufficient: string;
    footerDisclaimer: string;
  };
  settings: {
    businessProfileTitle: string;
    profileUpdated: string;
    accountTitle: string;
    demoAccountNotice: string;
    signedInEmail: string;
    emailVerified: string;
    emailNotVerified: string;
    verificationRefreshed: string;
    verificationSendFailed: string;
    refreshVerificationBtn: string;
    languageTitle: string;
    privacyTitle: string;
    sharedNoticeTitle: string;
    offlineStatusText: string;
    costNoticeText: string;
  };
}

export const translations: Record<AppLanguage, TranslationDictionary> = {
  en: {
    brandName: 'PowerReady Ethiopia',
    tagline: "When Power Fails, Your Business Shouldn't.",
    developerCredit: 'Developed by Nahom Debebe',
    demoBanner:
      'Sample example workspace — explore how PowerReady works, then sign in with your own account to manage your business.',
    demoBadge: 'Sample example',
    demoReset: 'Reset example',
    exitDemo: 'Exit demo',
    enums: {
      businessTypes: {
        Pharmacy: 'Pharmacy',
        Restaurant: 'Restaurant',
        'Retail shop': 'Retail shop',
        Workshop: 'Workshop',
        'Small manufacturing': 'Small manufacturing',
        'Grocery store': 'Grocery store',
        Other: 'Other',
      },
      outageTypes: {
        'complete interruption': 'Complete interruption',
        'voltage instability': 'Voltage instability',
        other: 'Other',
      },
      importanceLevels: {
        critical: 'Critical',
        high: 'High',
        medium: 'Medium',
        low: 'Low',
      },
      activities: {
        Lighting: 'Lighting',
        'POS billing': 'POS billing',
        'Cold chain monitoring': 'Cold chain monitoring',
        'Payment system': 'Payment system',
        'Production tools': 'Production tools',
        'Internet / Wi-Fi': 'Internet / Wi-Fi',
        'Security systems': 'Security systems',
      },
      preparednessBands: {
        insufficient: 'Not enough data',
        starting: 'Starting',
        developing: 'Developing',
        strong: 'Strong',
      },
    },
    nav: {
      overview: 'Overview',
      powerwatch: 'PowerWatch',
      planner: 'Survival Planner',
      impact: 'Financial Impact',
      simulator: 'Simulator',
      reports: 'Reports',
      settings: 'Settings',
      signOut: 'Sign out',
      openMenu: 'Open navigation menu',
      closeMenu: 'Close navigation menu',
    },
    auth: {
      heroTitle: 'Practical electricity resilience planning for Ethiopian small businesses.',
      heroSubtitle:
        'Record power interruptions, map critical equipment and backup coverage, estimate potential financial exposure with clear formulas, and prepare practical continuity checklists.',
      feature1Title: 'PowerWatch & Impact',
      feature1Desc:
        'Accurate duration logs including overnight outages, paired with transparent ETB exposure calculations.',
      feature2Title: 'Works Offline',
      feature2Desc:
        'Private per-account records saved safely on your device so you can keep viewing them even without internet.',
      feature3Title: 'Resilience Simulator',
      feature3Desc:
        'Compare 1h to 12h interruption scenarios against your actual backup coverage hours.',
      feature4Title: 'Simple & Private',
      feature4Desc:
        'Sign in with Email and Password only. Your business records stay private to your own account.',
      tryDemoHint:
        'Want to see how this works first? Try this sample business example, then sign in with your account to manage your own business.',
      signInTitle: 'Sign in to your workspace',
      signInSubtitle:
        'Track electricity interruptions, protect critical equipment, and plan business continuity.',
      registerTitle: 'Create your account',
      registerSubtitle: 'Private account access using Email and Password only.',
      resetTitle: 'Reset your password',
      resetSubtitle:
        'Enter your email address to receive a password reset link if an account exists.',
      emailLabel: 'Email address',
      emailPlaceholder: 'owner@business.et',
      displayNamePlaceholder: 'e.g., Selamawit Tesfaye',
      passwordLabel: 'Password',
      confirmPasswordLabel: 'Confirm password',
      displayNameLabel: 'Display name (optional)',
      acceptTerms:
        'I accept the terms and privacy notice for keeping my business planning records in my private account.',
      signInButton: 'Sign in',
      registerButton: 'Create account',
      resetButton: 'Send reset link',
      forgotPassword: 'Forgot password?',
      switchToRegister: 'Create an account',
      switchToSignIn: 'Already have an account? Sign in',
      backToSignIn: 'Back to sign in',
      tryDemo: 'Try Demo Workspace',
      showPassword: 'Show',
      hidePassword: 'Hide',
      passwordGuidance: 'Use at least 8 characters to keep your account protected.',
      emailVerifiedWarning:
        'Your email address is not yet verified. Verify it to strengthen account recovery.',
      resendVerification: 'Resend verification email',
      verificationSent: 'Verification email sent. Please check your inbox and spam folder.',
      verificationSendFailed: 'Verification email could not be sent right now. Please try again later.',
      resetSentNeutral:
        'If an account is registered for that email address, a password reset link has been sent.',
      loadingSession: 'Checking your session...',
      sharedDeviceNotice:
        'Your session remains on this browser. Always sign out when using a shared or public device.',
      invalidEmail: 'Please enter a valid email address.',
      enterPassword: 'Please enter your password.',
      weakPassword: 'Password must be at least 8 characters long.',
      passwordMismatch: 'Passwords do not match.',
      termsRequired: 'Please accept the terms and privacy notice to continue.',
    },
    sync: {
      synced: 'Synced',
      saving: 'Saving...',
      pendingSync: 'Pending sync',
      offlineCached: 'Offline — showing saved data',
      syncFailed: 'Sync failed',
      refresh: 'Refresh',
      retry: 'Retry',
      lastSynced: 'Last synced',
      cachedLabel: 'Saved copy — last synced',
      neverSynced: 'Not synced yet',
      dismiss: 'Dismiss',
      offlineTitle: 'Offline — using saved data',
      onlineTitle: 'Fetch latest records',
      conflictNotice:
        'A newer version of this business profile was detected. Your latest save was applied; refresh to confirm all fields.',
    },
    dashboard: {
      title: 'Overview Dashboard',
      subtitle: 'Summary of your recorded outages, equipment readiness, and estimated financial exposure.',
      totalOutages: 'Recorded outages',
      totalOutagesSub: 'Recorded events',
      totalHours: 'Interruption hours',
      totalHoursSub: 'Cumulative downtime',
      avgDuration: 'Average duration',
      avgDurationSub: 'Per recorded event',
      estimatedImpact: 'Saved estimates total',
      savedEstimatesCount: (n) => `${n} saved estimate${n === 1 ? '' : 's'}`,
      criticalEquipment: 'Critical equipment',
      withoutBackupCount: (n) => `${n} without backup`,
      allBackedUp: 'All have backup or none',
      preparednessScore: 'Preparedness score',
      internalIndicator: 'Internal indicator',
      addEquipmentOrPlan: 'Add equipment or plan',
      notEnoughInfo: 'Not enough information',
      quickRecordOutage: 'Record outage',
      quickAddEquipment: 'Add equipment',
      quickEstimateImpact: 'Estimate impact',
      quickRunSimulator: 'Run simulator',
      recentOutages: 'Recent outage activity',
      viewAllPowerWatch: 'View all in PowerWatch',
      noOutagesYet: 'No outages recorded yet. Log your first interruption to build trend insights.',
      outageDurationChart: 'Outage duration over time',
      outageDurationSub: 'Hours per recorded interruption (latest 14 events)',
      monthlyHoursChart: 'Monthly interruption hours',
      monthlyHoursSub: 'Total recorded interruption hours grouped by month',
      monthlyImpactChart: 'Estimated impact by month (ETB)',
      monthlyImpactSub:
        'Calculated estimates compared against owner-entered direct loss notes (not audited loss)',
      monthlyImpactEmpty: 'Save a financial impact estimate to chart monthly exposure.',
      noMonthlyTotals: 'No monthly outage totals yet.',
      equipmentCoverageChart: 'Equipment dependency and backup coverage',
      equipmentCoverageSub: 'Daily operating hours vs. documented backup coverage hours',
      equipmentCoverageEmpty:
        'Add electricity-dependent equipment in the Survival Planner to compare backup coverage.',
      calculatedEstimateLegend: 'Calculated estimate',
      userLossLegend: 'Owner-entered loss',
      operatingHoursLegend: 'Operating hours',
      backupCoverageLegend: 'Backup coverage',
      dateCol: 'Date',
      typeCol: 'Type',
      durationCol: 'Duration',
      backupCol: 'Backup',
      userLossCol: 'Owner-entered loss',
      perDayUnit: 'h/day',
      hoursUnit: 'hours',
      durationTooltip: 'Duration',
    },
    common: {
      save: 'Save',
      cancel: 'Cancel',
      delete: 'Delete',
      confirmDelete: 'Confirm delete',
      edit: 'Edit',
      add: 'Add',
      remove: 'Remove',
      search: 'Search',
      filterAll: 'All',
      loading: 'Loading...',
      yes: 'Yes',
      no: 'No',
      language: 'Language',
      optional: 'Optional',
      required: 'Required',
      exportCsv: 'Export CSV',
      exportJson: 'Export JSON',
      printReport: 'Print / PDF',
      noData: 'No records yet.',
      pendingSyncTag: 'Pending sync',
      actions: 'Actions',
    },
    onboarding: {
      title: 'Set up your business profile',
      subtitle: 'Tell us about your operations so calculations, suggestions, and reports fit your business.',
      businessName: 'Business name',
      businessNamePlaceholder: 'e.g., Bole Central Pharmacy',
      businessType: 'Business type',
      city: 'City',
      otherCity: 'Specify city',
      otherCityPlaceholder: 'Enter town or city name',
      operatingHours: 'Operating hours per day (1–24)',
      dailyRevenue: 'Average daily revenue in ETB',
      dailyRevenuePlaceholder: 'Used for financial impact estimates',
      employees: 'Number of employees',
      employeesPlaceholder: 'e.g., 5',
      description: 'Short description',
      descriptionPlaceholder: 'Key services, refrigeration or equipment notes, peak hours...',
      saveProfile: 'Save business profile',
      saveProfileChanges: 'Save profile changes',
      nameRequired: 'Business name is required.',
      cityRequired: 'Please enter your city name.',
      hoursRange: 'Operating hours per day must be between 1 and 24.',
      revenueNonNegative: 'Average daily revenue must be 0 or greater.',
      employeesNonNegative: 'Number of employees must be 0 or greater.',
      saveFailed: 'Could not save business profile.',
    },
    modules: {
      powerwatchTitle: 'PowerWatch',
      powerwatchSubtitle: 'Record and analyze electricity interruptions, including overnight outages.',
      plannerTitle: 'Business Survival Planner',
      plannerSubtitle: 'Inventory electricity-dependent equipment, priority levels, and your continuity checklist.',
      impactTitle: 'Financial Impact Calculator',
      impactSubtitle: 'Estimate potential interruption costs using transparent formulas.',
      simulatorTitle: 'Resilience Simulator',
      simulatorSubtitle: 'Test how your recorded equipment performs across outage durations and backup coverage.',
      reportsTitle: 'Reports and Data Export',
      reportsSubtitle: 'Review your full resilience summary, export CSV or JSON backups, or print to PDF.',
      settingsTitle: 'Settings',
      settingsSubtitle: 'Manage your business profile, account verification, language, and privacy preferences.',
    },
    powerwatch: {
      recordOutage: 'Record outage',
      editOutage: 'Edit outage record',
      newOutage: 'Record new outage',
      startDate: 'Start date',
      startTime: 'Start time',
      endDate: 'End date (next day if overnight)',
      endTime: 'End time',
      calculatedDuration: 'Calculated duration',
      overnightTag: 'Overnight interruption (explicit next-day end date).',
      minutesUnit: 'min',
      outageType: 'Outage type',
      backupQuestion: 'Was backup power available?',
      directLossLabel: 'Owner-estimated direct loss (ETB, optional)',
      directLossPlaceholder: 'Optional owner estimate',
      affectedActivities: 'Affected business activities',
      customActivityPlaceholder: 'Add custom activity',
      selectedLabel: 'Selected',
      notesLabel: 'Notes (optional)',
      notesPlaceholder: 'Observations, voltage spikes, customer impact...',
      saveOutage: 'Save outage',
      updateOutage: 'Update outage',
      matchingRecords: 'Matching outage records',
      totalDuration: 'Total recorded duration',
      userLossTotal: 'Owner-entered direct loss total',
      distinctFromCalculated: 'Distinct from calculated impact estimates',
      searchPlaceholder: 'Activity, note, or date...',
      searchLabel: 'Search records',
      typeFilterLabel: 'Type',
      allTypes: 'All types',
      fromDate: 'From date',
      toDate: 'To date',
      sortLabel: 'Sort',
      sortNewest: 'Newest first',
      sortOldest: 'Oldest first',
      sortLongest: 'Longest duration',
      noMatches: 'No outage records match the current filters.',
      recordFirst: 'Record first outage',
      colDateWindow: 'Date / Window',
      colActivities: 'Activities',
      colDirectLossOwner: 'Direct loss (owner)',
      loadOlder: 'Load older outages',
      monthlyChartTitle: 'Monthly outage hours',
      monthlyChartSub: 'Grouped from currently filtered records',
    },
    planner: {
      addEquipment: 'Add equipment',
      editItemTitle: 'Edit equipment / operation',
      addItemTitle: 'Add equipment / operation',
      safetyNotice:
        'Planning tool notice: PowerReady Ethiopia does not size generators, batteries, inverters, voltage, or wiring. Always consult a qualified electrician for equipment sizing and electrical installations.',
      criticalWarning: (n) =>
        `${n} critical electricity-dependent item${n === 1 ? '' : 's'} without backup power`,
      criticalWarningHint: 'Document contingency actions or update backup coverage hours.',
      suggestionsHint: (bizType) =>
        `Optional suggestions for ${bizType} (click to prefill the form — nothing is added automatically)`,
      nameLabel: 'Equipment / operation name',
      categoryLabel: 'Category',
      categoryPlaceholder: 'Cold chain, Payments, Lighting...',
      importanceLabel: 'Importance',
      dependsLabel: 'Depends on electricity?',
      opHoursLabel: 'Operating hours per day (0–24)',
      backupAvailableLabel: 'Backup power available?',
      backupCoverageLabel: 'Backup coverage hours',
      impactLabel: 'Impact if unavailable',
      impactPlaceholder: 'Short description of operational disruption...',
      contingencyLabel: 'Contingency action (what staff should do)',
      contingencyPlaceholder: 'Manual workaround, cooler transfer, offline receipt book...',
      notesLabel: 'Notes (optional)',
      saveItem: 'Save item',
      updateItem: 'Update item',
      listTitle: (n) => `Equipment & operations (${n})`,
      sortedByPriority: 'Sorted by priority',
      emptyList:
        'No equipment or operations recorded yet. Add your first item or select an optional suggestion above.',
      addFirstItem: 'Add first item',
      colNameCat: 'Name / Category',
      colPriority: 'Priority',
      colElectricity: 'Electricity',
      colBackup: 'Backup coverage',
      colContingency: 'Contingency action',
      elecRequired: 'Required',
      elecIndependent: 'Independent',
      noBackup: 'No backup',
      notDocumented: 'Not documented yet',
      checklistTitle: 'Continuity checklist',
      lastReviewed: (date) => `Last reviewed ${date}`,
      defaultChecklistHint: 'Default planning checklist — check an item to save your continuity plan.',
      markReviewed: 'Mark reviewed today',
      addStepPlaceholder: 'Add custom continuity step...',
      addStepButton: 'Add step',
      scoreTitle: 'Transparent preparedness score',
      scoreSubtitle:
        'Internal planning indicator — not an official certification. Based on documented actions, not outage frequency.',
      notEnoughScoreHint: 'Not enough information — add equipment or check off a continuity item.',
      criteria: {
        profile: 'Business profile completed',
        profileDone: 'Core profile fields including daily revenue are complete.',
        profileTodo: 'Complete your business profile and average daily revenue in Settings.',
        critical: 'Critical equipment identified',
        criticalNone: 'No electricity-dependent equipment recorded yet.',
        criticalSome: (n) => `${n} electricity-dependent item(s) added, none marked critical yet.`,
        criticalDone: (n) => `${n} critical electricity-dependent item(s) identified.`,
        contingency: 'Backup or contingency documented',
        contingencyNone: 'Add critical equipment to measure backup or contingency coverage.',
        contingencyProgress: (done, total) =>
          `${done} of ${total} critical item(s) have backup power or a contingency action.`,
        checklist: 'Continuity checklist completed',
        checklistNone: 'No continuity checklist saved yet.',
        checklistProgress: (done, total) => `${done} of ${total} checklist items completed.`,
        review: 'Plan reviewed within 90 days',
        reviewNone: 'Continuity plan has not been reviewed yet.',
        reviewRecent: (days) => `Last reviewed ${days} day(s) ago.`,
        reviewOld: (days) => `Last reviewed ${days} day(s) ago (over 90-day target).`,
      },
    },
    impact: {
      inputsTitle: 'Calculator inputs',
      titleLabel: 'Estimate title',
      defaultTitle: '4-hour interruption estimate',
      dailyRevLabel: 'Average daily revenue (ETB)',
      opHoursLabel: 'Business operating hours per day (1–24)',
      durationLabel: 'Outage duration (hours)',
      affectedPctLabel: 'Operations affected (0–100%)',
      recoverablePctLabel: 'Recoverable revenue (0–100%)',
      expensesLabel: 'Additional expenses (ETB)',
      assumptionsLabel: 'Assumptions note (optional)',
      assumptionsPlaceholder: 'Document fuel, spoilage, deferred sales assumptions...',
      saveEstimate: 'Save estimate',
      savedMessage: 'Estimate saved.',
      disclaimer: 'Estimated impact — not audited financial loss',
      hourlyRevenue: 'Hourly revenue',
      cappedHours: 'Capped affected hours',
      revenueExposed: 'Revenue exposed',
      directLoss: 'Direct revenue loss',
      additionalExpenses: 'Additional expenses',
      savedEstimatesTitle: (n) => `Saved estimates (${n})`,
      noEstimates:
        'No saved financial estimates yet. Use the calculator above to save and compare scenarios.',
      colTitle: 'Title',
      colExposed: 'Exposed',
      colDirectLoss: 'Direct loss',
      colExpenses: 'Expenses',
      colTotal: 'Total estimated',
      formulaHourly: 'Hourly = DailyRevenue / OperatingHours',
      formulaExposed: 'Exposed = Hourly × min(Duration, OperatingHours) × (Affected% / 100)',
      formulaDirect: 'DirectLoss = Exposed × (1 − Recoverable% / 100)',
      formulaTotal: 'Total = DirectLoss + AdditionalExpenses',
    },
    simulator: {
      assumptionNotice:
        'Scenario assumption: This simulator compares coverage hours per item and does not assume a single backup source can power all equipment simultaneously. It does not calculate electrical load or battery capacity.',
      durationLabel: 'Outage scenario duration (hours)',
      backupLabel: 'Backup coverage scenario',
      currentRecorded: 'Current recorded',
      saveTitlePlaceholder: 'Name this scenario to save (optional)...',
      saveScenario: 'Save scenario',
      savedMessage: 'Scenario saved.',
      criticalAtRisk: 'Critical items at risk',
      insufficientBackup: 'Items with insufficient backup',
      totalUncovered: 'Total uncovered item-hours',
      estimatedImpact: 'Estimated impact (indicative)',
      indicativeSub: 'Not audited loss · 20% recovery assumption',
      addRevenueSub: 'Add daily revenue in Settings to estimate',
      noEquipment:
        'Add electricity-dependent equipment in the Business Survival Planner to simulate outage coverage.',
      chartTitle: (h) => `Covered vs. uncovered hours (${h}h outage)`,
      chartSub: 'Per electricity-dependent item',
      coveredLegend: 'Covered',
      uncoveredLegend: 'Uncovered',
      tableTitle: 'Equipment exposure & contingency actions',
      colEquipment: 'Equipment',
      colCovered: 'Covered',
      colUncovered: 'Uncovered',
      colContingency: 'Contingency action',
      atRiskTag: 'At risk',
      noAction: 'No action documented',
      compareTitle: (h) => `Side-by-side comparison (${h}h outage)`,
      compareCurrent: 'Current recorded backups',
      compare2h: '2h coverage ceiling per item',
      compare4h: '4h coverage ceiling per item',
      itemsWithGap: 'Items with gap',
      savedScenariosTitle: (n) => `Saved scenarios (${n})`,
      savedOn: (date) => `Saved ${date}`,
    },
    reports: {
      exportSectionTitle: 'Data export & backup restore',
      outagesCsv: 'Outages CSV',
      equipmentCsv: 'Equipment CSV',
      estimatesCsv: 'Estimates CSV',
      fullJsonBackup: 'Full JSON backup',
      importJsonBackup: 'Import JSON backup',
      importHint:
        'Backup files are checked before importing and always added under your own account.',
      importTooLarge: 'Backup file must be smaller than 2 MB.',
      importSuccessDemo: 'Backup loaded into this sample workspace.',
      importSuccessReal: 'Backup validated and imported into your account.',
      confirmImportTitle: (name) => `Confirm backup import for ${name}`,
      confirmImportBody: (o, eq, est, p, sc) =>
        `This will update your business profile and add ${o} outage(s), ${eq} equipment item(s), ${est} financial estimate(s), ${p} continuity plan(s), and ${sc} scenario(s) to your account.`,
      confirmImportBtn: 'Confirm import',
      importing: 'Importing...',
      reportKicker: 'Electricity Resilience Report',
      dailyRevInline: 'Daily revenue',
      generatedOn: (date) => `Generated ${date}`,
      sampleSuffix: 'Sample example',
      sec1Title: '1. Outage summary',
      totalRecorded: 'Total recorded',
      longestOutage: 'Longest outage',
      sec2Title: '2. Equipment priority & backup coverage',
      sec3Title: '3. Financial impact estimates (not audited financial loss)',
      sec4Title: '4. Resilience scenario comparisons',
      sec5Title: '5. Preparedness score breakdown & recommendations',
      noEquipment: 'No equipment recorded yet.',
      noEstimates: 'No saved financial estimates yet.',
      noScenarios: 'No saved resilience scenarios yet.',
      scoreSummary: (score) =>
        `Current internal planning score: ${score} / 100 (not an official certification).`,
      scoreInsufficient: 'Not enough information yet to compute a full preparedness score.',
      footerDisclaimer: 'Planning report — not an engineering certification or audited financial statement.',
    },
    settings: {
      businessProfileTitle: 'Business profile',
      profileUpdated: 'Business profile updated.',
      accountTitle: 'Account & verification',
      demoAccountNotice:
        'You are viewing a sample example workspace. Sign in with your own account to save and manage your real business records.',
      signedInEmail: 'Signed in email',
      emailVerified: 'Email verified',
      emailNotVerified: 'Email not yet verified',
      verificationRefreshed: 'Verification status refreshed.',
      verificationSendFailed: 'Could not send verification email right now.',
      refreshVerificationBtn: 'Refresh verification status',
      languageTitle: 'Language',
      privacyTitle: 'Privacy & offline access',
      sharedNoticeTitle: 'Shared device notice',
      offlineStatusText: 'Offline access is enabled so your previously viewed records remain available even when internet is interrupted.',
      costNoticeText: 'Your records stay strictly private to your signed-in account.',
    },
  },
  am: {
    brandName: 'PowerReady Ethiopia',
    tagline: 'መብራት ሲጠፋ ንግድዎ መቆም የለበትም።',
    developerCredit: 'Developed by Nahom Debebe',
    demoBanner:
      'የምሳሌ ንግድ መረጃ — PowerReady እንዴት እንደሚሰራ ይመልከቱ፣ ከዚያ የራስዎን ንግድ ለማስተዳደር በመለያዎ ይግቡ።',
    demoBadge: 'የምሳሌ መረጃ',
    demoReset: 'ምሳሌውን ዳግም አስጀምር',
    exitDemo: 'ከምሳሌ ውጣ',
    enums: {
      businessTypes: {
        Pharmacy: 'ፋርማሲ',
        Restaurant: 'ምግብ ቤት',
        'Retail shop': 'የችርቻሮ ሱቅ',
        Workshop: 'ወርክሾፕ',
        'Small manufacturing': 'አነስተኛ ማምረቻ',
        'Grocery store': 'ግሮሰሪ',
        Other: 'ሌላ',
      },
      outageTypes: {
        'complete interruption': 'ሙሉ የመብራት መቋረጥ',
        'voltage instability': 'የቮልቴጅ መለዋወጥ',
        other: 'ሌላ',
      },
      importanceLevels: {
        critical: 'እጅግ ወሳኝ',
        high: 'ከፍተኛ',
        medium: 'መካከለኛ',
        low: 'ዝቅተኛ',
      },
      activities: {
        Lighting: 'መብራት',
        'POS billing': 'የሽያጭ ደረሰኝ / POS',
        'Cold chain monitoring': 'የማቀዝቀዣ ክትትል',
        'Payment system': 'የክፍያ ስርዓት',
        'Production tools': 'የማምረቻ መሳሪያዎች',
        'Internet / Wi-Fi': 'ኢንተርኔት / ዋይፋይ',
        'Security systems': 'የደህንነት ስርዓት',
      },
      preparednessBands: {
        insufficient: 'በቂ መረጃ የለም',
        starting: 'መጀመሪያ ደረጃ',
        developing: 'በማደግ ላይ',
        strong: 'ጠንካራ',
      },
    },
    nav: {
      overview: 'አጠቃላይ እይታ',
      powerwatch: 'PowerWatch',
      planner: 'የቀጣይነት እቅድ',
      impact: 'የገንዘብ ተፅዕኖ',
      simulator: 'ማስመሰያ',
      reports: 'ሪፖርቶች',
      settings: 'ቅንብሮች',
      signOut: 'ውጣ',
      openMenu: 'ማውጫውን ክፈት',
      closeMenu: 'ማውጫውን ዝጋ',
    },
    auth: {
      heroTitle: 'ለኢትዮጵያ አነስተኛ ንግዶች ተግባራዊ የኤሌክትሪክ ጽናት እቅድ።',
      heroSubtitle:
        'የመብራት መቆራረጥን ይመዝግቡ፣ ወሳኝ መሳሪያዎችን እና የተጠባባቂ ሽፋንን ይከታተሉ፣ የገንዘብ ተፅዕኖን ግልጽ በሆኑ ቀመሮች ይገምቱ እና የንግድ ቀጣይነት እቅድ ያዘጋጁ።',
      feature1Title: 'PowerWatch እና ተፅዕኖ',
      feature1Desc: 'የሌሊት መቆራረጦችን ጨምሮ ትክክለኛ የቆይታ ምዝገባ እና ግልጽ የብር ተፅዕኖ ስሌት።',
      feature2Title: 'ከመስመር ውጭም ይሰራል',
      feature2Desc: 'የግል የንግድ መረጃዎ በመሳሪያዎ ላይ ስለሚቀመጥ ኢንተርኔት በማይኖርበት ጊዜም መመልከት ይችላሉ።',
      feature3Title: 'የጽናት ማስመሰያ',
      feature3Desc: 'ከ1 እስከ 12 ሰዓት የመብራት መቆራረጥ ሁኔታዎችን ከአሁኑ የተጠባባቂ ሽፋንዎ ጋር ያወዳድሩ።',
      feature4Title: 'ቀላል እና የግል',
      feature4Desc: 'በኢሜይል እና በይለፍ ቃል ብቻ ይግቡ። የንግድ መረጃዎ ለራስዎ መለያ ብቻ የተጠበቀ ነው።',
      tryDemoHint:
        'ይህ መተግበሪያ እንዴት እንደሚሰራ ለማወቅ ከፈለጉ፣ መጀመሪያ ይህንን ምሳሌ ይሞክሩ፤ ከዚያ የራስዎን ንግድ ለማስተዳደር በመለያዎ ይግቡ።',
      signInTitle: 'ወደ መለያዎ ይግቡ',
      signInSubtitle:
        'የመብራት መቆራረጥን ይመዝግቡ፣ አስፈላጊ መሳሪያዎችን ይጠብቁ እና የንግድ ቀጣይነት እቅድ ያዘጋጁ።',
      registerTitle: 'አዲስ መለያ ይፍጠሩ',
      registerSubtitle: 'በኢሜይል እና በይለፍ ቃል ብቻ የሚሰራ የግል መለያ።',
      resetTitle: 'የይለፍ ቃልዎን ዳግም ያስጀምሩ',
      resetSubtitle: 'መለያ ካለዎት የዳግም ማስጀመሪያ አገናኝ እንዲላክልዎ ኢሜይልዎን ያስገቡ።',
      emailLabel: 'የኢሜይል አድራሻ',
      emailPlaceholder: 'owner@business.et',
      displayNamePlaceholder: 'ለምሳሌ፡ ሰላማዊት ተስፋዬ',
      passwordLabel: 'የይለፍ ቃል',
      confirmPasswordLabel: 'የይለፍ ቃል ያረጋግጡ',
      displayNameLabel: 'ስም (አማራጭ)',
      acceptTerms:
        'የንግድ እቅድ መረጃዬን በግል መለያዬ ውስጥ ለማስቀመጥ የአጠቃቀም እና የግላዊነት ማስታወቂያውን እቀበላለሁ።',
      signInButton: 'ግባ',
      registerButton: 'መለያ ፍጠር',
      resetButton: 'አገናኝ ላክ',
      forgotPassword: 'የይለፍ ቃል ረሱ?',
      switchToRegister: 'አዲስ መለያ ፍጠር',
      switchToSignIn: 'መለያ አለዎት? ይግቡ',
      backToSignIn: 'ወደ መግቢያ ተመለስ',
      tryDemo: 'ምሳሌውን ይሞክሩ',
      showPassword: 'አሳይ',
      hidePassword: 'ደብቅ',
      passwordGuidance: 'መለያዎን ለመጠበቅ ቢያንስ 8 ቁምፊዎችን ይጠቀሙ።',
      emailVerifiedWarning: 'ኢሜይልዎ ገና አልተረጋገጠም። ለደህንነት ሲሉ እባክዎ ያረጋግጡት።',
      resendVerification: 'የማረጋገጫ ኢሜይል ዳግም ላክ',
      verificationSent: 'የማረጋገጫ ኢሜይል ተልኳል። እባክዎ የገቢ መልዕክት ሳጥንዎን ይመልከቱ።',
      verificationSendFailed: 'የማረጋገጫ ኢሜይሉን አሁን መላክ አልተቻለም። እባክዎ ቆይተው ይሞክሩ።',
      resetSentNeutral: 'ይህ ኢሜይል ከተመዘገበ የይለፍ ቃል ዳግም ማስጀመሪያ አገናኝ ተልኳል።',
      loadingSession: 'መለያዎን በመፈተሽ ላይ...',
      sharedDeviceNotice:
        'የግባት ሁኔታዎ በዚህ መሳሪያ ላይ ይቀራል። የጋራ ወይም የህዝብ መሳሪያ ሲጠቀሙ ሁልጊዜ ይውጡ።',
      invalidEmail: 'እባክዎ ትክክለኛ የኢሜይል አድራሻ ያስገቡ።',
      enterPassword: 'እባክዎ የይለፍ ቃልዎን ያስገቡ።',
      weakPassword: 'የይለፍ ቃል ቢያንስ 8 ቁምፊ መሆን አለበት።',
      passwordMismatch: 'የይለፍ ቃሎቹ አይዛመዱም።',
      termsRequired: 'ለመቀጠል እባክዎ የአጠቃቀም ማስታወቂያውን ይቀበሉ።',
    },
    sync: {
      synced: 'ተመሳስሏል',
      saving: 'በማስቀመጥ ላይ...',
      pendingSync: 'ማመሳሰል በመጠባበቅ ላይ',
      offlineCached: 'ከመስመር ውጭ — የተቀመጠ መረጃ',
      syncFailed: 'ማመሳሰል አልተሳካም',
      refresh: 'አድስ',
      retry: 'እንደገና ሞክር',
      lastSynced: 'መጨረሻ የተመሳሰለው',
      cachedLabel: 'የተቀመጠ መረጃ — መጨረሻ የተመሳሰለው',
      neverSynced: 'ገና አልተመሳሰለም',
      dismiss: 'ዝጋ',
      offlineTitle: 'ከመስመር ውጭ — የተቀመጠ መረጃ',
      onlineTitle: 'የቅርብ ጊዜ መረጃዎችን አምጣ',
      conflictNotice:
        'የዚህ ንግድ መገለጫ አዲስ ስሪት ተገኝቷል። የቅርብ ጊዜ ማስተካከያዎ ተቀምጧል፤ ሁሉንም ለማረጋገጥ ያድሱ።',
    },
    dashboard: {
      title: 'አጠቃላይ እይታ',
      subtitle: 'የተመዘገቡ የመብራት መቆራረጦች፣ የመሳሪያዎች ዝግጁነት እና የገንዘብ ተፅዕኖ ማጠቃለያ።',
      totalOutages: 'የተመዘገቡ መቆራረጦች',
      totalOutagesSub: 'የተመዘገቡ ክስተቶች',
      totalHours: 'የመቆራረጥ ሰዓታት',
      totalHoursSub: 'ጠቅላላ የቆይታ ሰዓት',
      avgDuration: 'አማካይ ቆይታ',
      avgDurationSub: 'በእያንዳንዱ መቆራረጥ',
      estimatedImpact: 'የተቀመጡ ግምቶች ድምር',
      savedEstimatesCount: (n) => `${n} የተቀመጠ ግምት`,
      criticalEquipment: 'ወሳኝ መሳሪያዎች',
      withoutBackupCount: (n) => `${n} ተጠባባቂ ሃይል የሌላቸው`,
      allBackedUp: 'ሁሉም ተጠባባቂ ሃይል አላቸው ወይም የሉም',
      preparednessScore: 'የዝግጁነት ነጥብ',
      internalIndicator: 'የውስጥ መለኪያ',
      addEquipmentOrPlan: 'መሳሪያ ወይም እቅድ ጨምር',
      notEnoughInfo: 'በቂ መረጃ የለም',
      quickRecordOutage: 'መቆራረጥ መዝግብ',
      quickAddEquipment: 'መሳሪያ ጨምር',
      quickEstimateImpact: 'ተፅዕኖ ገምት',
      quickRunSimulator: 'ማስመሰያ አስኪድ',
      recentOutages: 'የቅርብ ጊዜ መቆራረጦች',
      viewAllPowerWatch: 'ሁሉንም በPowerWatch ይመልከቱ',
      noOutagesYet: 'እስካሁን የተመዘገበ መቆራረጥ የለም። የመጀመሪያውን መቆራረጥ ይመዝግቡ።',
      outageDurationChart: 'የመቆራረጥ ቆይታ በጊዜ ሂደት',
      outageDurationSub: 'የእያንዳንዱ መቆራረጥ ሰዓት (የቅርብ ጊዜ 14 ክስተቶች)',
      monthlyHoursChart: 'ወርሃዊ የመቆራረጥ ሰዓታት',
      monthlyHoursSub: 'በወር የተጠቃለሉ የመቆራረጥ ሰዓታት',
      monthlyImpactChart: 'ወርሃዊ የተገመተ ተፅዕኖ (ብር)',
      monthlyImpactSub: 'የተሰሉ ግምቶች ከባለቤቱ ቀጥተኛ ኪሳራ ማስታወሻ ጋር (ኦዲት ያልተደረገ)',
      monthlyImpactEmpty: 'ወርሃዊ ተፅዕኖን ለማየት የገንዘብ ግምት ያስቀምጡ።',
      noMonthlyTotals: 'እስካሁን ወርሃዊ መረጃ የለም።',
      equipmentCoverageChart: 'የመሳሪያዎች ጥገኝነት እና ተጠባባቂ ሽፋን',
      equipmentCoverageSub: 'የቀን የስራ ሰዓት እና የተጠባባቂ ሃይል ሽፋን ሰዓት',
      equipmentCoverageEmpty: 'ተጠባባቂ ሽፋንን ለማወዳደር በቀጣይነት እቅድ ውስጥ መሳሪያ ይጨምሩ።',
      calculatedEstimateLegend: 'የተሰላ ግምት',
      userLossLegend: 'የባለቤቱ ግምት',
      operatingHoursLegend: 'የስራ ሰዓት',
      backupCoverageLegend: 'ተጠባባቂ ሽፋን',
      dateCol: 'ቀን',
      typeCol: 'አይነት',
      durationCol: 'ቆይታ',
      backupCol: 'ተጠባባቂ',
      userLossCol: 'የባለቤቱ ኪሳራ ግምት',
      perDayUnit: 'ሰ/ቀን',
      hoursUnit: 'ሰዓታት',
      durationTooltip: 'ቆይታ',
    },
    common: {
      save: 'አስቀምጥ',
      cancel: 'ሰርዝ',
      delete: 'አጥፋ',
      confirmDelete: 'ማጥፋትን አረጋግጥ',
      edit: 'አርትዕ',
      add: 'ጨምር',
      remove: 'አስወግድ',
      search: 'ፈልግ',
      filterAll: 'ሁሉም',
      loading: 'በመጫን ላይ...',
      yes: 'አዎ',
      no: 'አይ',
      language: 'ቋንቋ',
      optional: 'አማራጭ',
      required: 'አስፈላጊ',
      exportCsv: 'CSV አውርድ',
      exportJson: 'JSON አውርድ',
      printReport: 'አትም / PDF',
      noData: 'እስካሁን መረጃ የለም።',
      pendingSyncTag: 'ማመሳሰል በመጠባበቅ ላይ',
      actions: 'ድርጊቶች',
    },
    onboarding: {
      title: 'የንግድ መገለጫዎን ያዘጋጁ',
      subtitle: 'ስሌቶች፣ ምክሮች እና ሪፖርቶች ከንግድዎ ጋር እንዲዛመዱ ስለ ስራዎ ያሳውቁን።',
      businessName: 'የንግድ ስም',
      businessNamePlaceholder: 'ለምሳሌ፡ ቦሌ ማዕከላዊ ፋርማሲ',
      businessType: 'የንግድ አይነት',
      city: 'ከተማ',
      otherCity: 'ከተማውን ይግለጹ',
      otherCityPlaceholder: 'የከተማውን ስም ያስገቡ',
      operatingHours: 'የቀን የስራ ሰዓታት (1–24)',
      dailyRevenue: 'አማካይ የቀን ገቢ (በብር)',
      dailyRevenuePlaceholder: 'ለገንዘብ ተፅዕኖ ስሌት ያገለግላል',
      employees: 'የሰራተኞች ብዛት',
      employeesPlaceholder: 'ለምሳሌ፡ 5',
      description: 'አጭር መግለጫ',
      descriptionPlaceholder: 'ዋና አገልግሎቶች፣ የማቀዝቀዣ ወይም የመሳሪያ ማስታወሻዎች...',
      saveProfile: 'መገለጫ አስቀምጥ',
      saveProfileChanges: 'ለውጦችን አስቀምጥ',
      nameRequired: 'የንግድ ስም ማስገባት አስፈላጊ ነው።',
      cityRequired: 'እባክዎ የከተማውን ስም ያስገቡ።',
      hoursRange: 'የቀን የስራ ሰዓታት በ1 እና 24 መካከል መሆን አለበት።',
      revenueNonNegative: 'አማካይ የቀን ገቢ 0 ወይም ከዚያ በላይ መሆን አለበት።',
      employeesNonNegative: 'የሰራተኞች ብዛት 0 ወይም ከዚያ በላይ መሆን አለበት።',
      saveFailed: 'የንግድ መገለጫውን ማስቀመጥ አልተቻለም።',
    },
    modules: {
      powerwatchTitle: 'PowerWatch',
      powerwatchSubtitle: 'የሌሊት መቆራረጦችን ጨምሮ የመብራት መቋረጦችን ይመዝግቡ እና ይተንትኑ።',
      plannerTitle: 'የንግድ ቀጣይነት እቅድ',
      plannerSubtitle: 'በመብራት ላይ ጥገኛ የሆኑ መሳሪያዎችን፣ ቅድሚያ እና የዝግጁነት ዝርዝርዎን ያስተዳድሩ።',
      impactTitle: 'የገንዘብ ተፅዕኖ ማስያ',
      impactSubtitle: 'ግልጽ በሆኑ ቀመሮች የመቆራረጥ የገንዘብ ተፅዕኖን ይገምቱ።',
      simulatorTitle: 'የጽናት ማስመሰያ',
      simulatorSubtitle: 'የተለያዩ የመቆራረጥ ቆይታዎች እና የተጠባባቂ ሽፋን ሁኔታዎችን ያወዳድሩ።',
      reportsTitle: 'ሪፖርቶች እና መረጃ ማውረድ',
      reportsSubtitle: 'ሙሉ ሪፖርትዎን ይመልከቱ፣ CSV ወይም JSON ያውርዱ ወይም ወደ PDF ያትሙ።',
      settingsTitle: 'ቅንብሮች',
      settingsSubtitle: 'የንግድ መገለጫዎን፣ የኢሜይል ማረጋገጫን፣ ቋንቋን እና የግላዊነት ምርጫዎችን ያስተዳድሩ።',
    },
    powerwatch: {
      recordOutage: 'መቆራረጥ መዝግብ',
      editOutage: 'የመቆራረጥ መዝገብ አርትዕ',
      newOutage: 'አዲስ መቆራረጥ መዝግብ',
      startDate: 'የጀመረበት ቀን',
      startTime: 'የጀመረበት ሰዓት',
      endDate: 'ያለቀበት ቀን (ሌሊት ካለፈ ቀጣዩ ቀን)',
      endTime: 'ያለቀበት ሰዓት',
      calculatedDuration: 'የተሰላ ቆይታ',
      overnightTag: 'የሌሊት መቆራረጥ (ቀጣይ ቀን በግልጽ ተመዝግቧል)።',
      minutesUnit: 'ደቂቃ',
      outageType: 'የመቆራረጥ አይነት',
      backupQuestion: 'ተጠባባቂ ሃይል ነበር?',
      directLossLabel: 'የባለቤቱ ቀጥተኛ ኪሳራ ግምት (ብር፣ አማራጭ)',
      directLossPlaceholder: 'አማራጭ የባለቤቱ ግምት',
      affectedActivities: 'የተጎዱ የንግድ እንቅስቃሴዎች',
      customActivityPlaceholder: 'ሌላ እንቅስቃሴ ጨምር',
      selectedLabel: 'የተመረጡ',
      notesLabel: 'ማስታወሻ (አማራጭ)',
      notesPlaceholder: 'ተጨማሪ ምልከታ፣ የቮልቴጅ መለዋወጥ፣ በደንበኞች ላይ ያሳደረው ተፅዕኖ...',
      saveOutage: 'መቆራረጥ አስቀምጥ',
      updateOutage: 'መቆራረጥ አሻሽል',
      matchingRecords: 'የተገኙ መዝገቦች',
      totalDuration: 'ጠቅላላ የቆይታ ጊዜ',
      userLossTotal: 'የባለቤቱ ቀጥተኛ ኪሳራ ድምር',
      distinctFromCalculated: 'ከተሰሉ የገንዘብ ግምቶች የተለየ',
      searchPlaceholder: 'እንቅስቃሴ፣ ማስታወሻ ወይም ቀን...',
      searchLabel: 'መዝገቦችን ፈልግ',
      typeFilterLabel: 'አይነት',
      allTypes: 'ሁሉም አይነቶች',
      fromDate: 'ከቀን',
      toDate: 'እስከ ቀን',
      sortLabel: 'ደርድር',
      sortNewest: 'አዲሶቹ መጀመሪያ',
      sortOldest: 'ቆዮቹ መጀመሪያ',
      sortLongest: 'ረጅም ቆይታ',
      noMatches: 'ከተመረጡት ማጣሪያዎች ጋር የሚዛመድ መዝገብ የለም።',
      recordFirst: 'የመጀመሪያውን መቆራረጥ መዝግብ',
      colDateWindow: 'ቀን / ጊዜ',
      colActivities: 'እንቅስቃሴዎች',
      colDirectLossOwner: 'ቀጥተኛ ኪሳራ (ባለቤት)',
      loadOlder: 'ቆዩ መዝገቦችን አምጣ',
      monthlyChartTitle: 'ወርሃዊ የመቆራረጥ ሰዓታት',
      monthlyChartSub: 'ከተጣሩት መዝገቦች የተሰላ',
    },
    planner: {
      addEquipment: 'መሳሪያ ጨምር',
      editItemTitle: 'መሳሪያ / ስራ አርትዕ',
      addItemTitle: 'መሳሪያ / ስራ ጨምር',
      safetyNotice:
        'ማሳሰቢያ፡ PowerReady Ethiopia የጄኔሬተር፣ የባትሪ፣ የቮልቴጅ ወይም የሽቦ መጠን አያሰላም። ለኤሌክትሪክ ተከላ እና መሳሪያ ምርጫ ሁልጊዜ ብቁ የኤሌክትሪክ ባለሙያ ያማክሩ።',
      criticalWarning: (n) => `ተጠባባቂ ሃይል የሌላቸው ${n} እጅግ ወሳኝ መሳሪያዎች`,
      criticalWarningHint: 'የአደጋ ጊዜ እርምጃዎችን ይመዝግቡ ወይም የተጠባባቂ ሽፋን ሰዓቱን ያስተካክሉ።',
      suggestionsHint: (bizType) =>
        `ለ${bizType} አማራጭ ምክሮች (ቅጹን ለመሙላት ይጫኑ — ምንም ነገር በራሱ አይጨመርም)`,
      nameLabel: 'የመሳሪያ / ስራ ስም',
      categoryLabel: 'ምድብ',
      categoryPlaceholder: 'ማቀዝቀዣ፣ ክፍያ፣ መብራት...',
      importanceLabel: 'አስፈላጊነት',
      dependsLabel: 'በመብራት ላይ ጥገኛ ነው?',
      opHoursLabel: 'የቀን የስራ ሰዓታት (0–24)',
      backupAvailableLabel: 'ተጠባባቂ ሃይል አለ?',
      backupCoverageLabel: 'የተጠባባቂ ሽፋን ሰዓታት',
      impactLabel: 'ባይኖር የሚያስከትለው ተፅዕኖ',
      impactPlaceholder: 'የስራ መቋረጡን አጭር መግለጫ...',
      contingencyLabel: 'የአደጋ ጊዜ እርምጃ (ሰራተኞች ምን ማድረግ እንዳለባቸው)',
      contingencyPlaceholder: 'በእጅ መመዝገብ፣ በማቀዝቀዣ ሳጥን ማስቀመጥ...',
      notesLabel: 'ማስታወሻ (አማራጭ)',
      saveItem: 'አስቀምጥ',
      updateItem: 'አሻሽል',
      listTitle: (n) => `መሳሪያዎች እና ስራዎች (${n})`,
      sortedByPriority: 'በቅድሚያ የተደረደረ',
      emptyList: 'እስካሁን የተመዘገበ መሳሪያ የለም። የመጀመሪያውን መሳሪያ ይጨምሩ ወይም ከላይ ካሉት አማራጮች ይምረጡ።',
      addFirstItem: 'የመጀመሪያውን መሳሪያ ጨምር',
      colNameCat: 'ስም / ምድብ',
      colPriority: 'ቅድሚያ',
      colElectricity: 'ኤሌክትሪክ',
      colBackup: 'ተጠባባቂ ሽፋን',
      colContingency: 'የአደጋ ጊዜ እርምጃ',
      elecRequired: 'ያስፈልጋል',
      elecIndependent: 'አያስፈልግም',
      noBackup: 'ተጠባባቂ የለም',
      notDocumented: 'ገና አልተመዘገበም',
      checklistTitle: 'የቀጣይነት ማረጋገጫ ዝርዝር',
      lastReviewed: (date) => `መጨረሻ የተገመገመው ${date}`,
      defaultChecklistHint: 'መደበኛ የእቅድ ዝርዝር — እቅድዎን ለማስቀመጥ አንዱን ይምረጡ።',
      markReviewed: 'ዛሬ እንደተገመገመ ምልክት አድርግ',
      addStepPlaceholder: 'ተጨማሪ የዝግጁነት እርምጃ ጨምር...',
      addStepButton: 'ጨምር',
      scoreTitle: 'ግልጽ የዝግጁነት ነጥብ',
      scoreSubtitle: 'የውስጥ የእቅድ መለኪያ — ይፋዊ ሰርተፍኬት አይደለም። በመብራት መቋረጥ ብዛት ሳይሆን በተመዘገቡ እርምጃዎች ላይ የተመሰረተ።',
      notEnoughScoreHint: 'በቂ መረጃ የለም — መሳሪያ ይጨምሩ ወይም የማረጋገጫ ዝርዝሩን ይሙሉ።',
      criteria: {
        profile: 'የንግድ መገለጫ ተሞልቷል',
        profileDone: 'የቀን ገቢን ጨምሮ ዋና የመገለጫ መረጃዎች ተሞልተዋል።',
        profileTodo: 'የንግድ መገለጫዎን እና አማካይ የቀን ገቢን በቅንብሮች ውስጥ ያሟሉ።',
        critical: 'ወሳኝ መሳሪያዎች ተለይተዋል',
        criticalNone: 'እስካሁን በመብራት ላይ ጥገኛ የሆነ መሳሪያ አልተመዘገበም።',
        criticalSome: (n) => `${n} መሳሪያዎች ተጨምረዋል፣ ነገር ግን ወሳኝ ተብሎ የተመረጠ የለም።`,
        criticalDone: (n) => `${n} ወሳኝ መሳሪያዎች ተለይተዋል።`,
        contingency: 'ተጠባባቂ ሃይል ወይም የአደጋ ጊዜ እርምጃ',
        contingencyNone: 'ተጠባባቂ ሽፋንን ለመለካት ወሳኝ መሳሪያዎችን ይጨምሩ።',
        contingencyProgress: (done, total) =>
          `ከ${total} ወሳኝ መሳሪያዎች ውስጥ ${done} ተጠባባቂ ሃይል ወይም እርምጃ አላቸው።`,
        checklist: 'የቀጣይነት ዝርዝር ተጠናቋል',
        checklistNone: 'እስካሁን የተቀመጠ የቀጣይነት ዝርዝር የለም።',
        checklistProgress: (done, total) => `ከ${total} ዝርዝር ነጥቦች ውስጥ ${done} ተጠናቀዋል።`,
        review: 'እቅዱ በ90 ቀናት ውስጥ ተገምግሟል',
        reviewNone: 'የቀጣይነት እቅዱ ገና አልተገመገመም።',
        reviewRecent: (days) => `መጨረሻ የተገመገመው ከ${days} ቀን በፊት።`,
        reviewOld: (days) => `መጨረሻ የተገመገመው ከ${days} ቀን በፊት (ከ90 ቀን በላይ)።`,
      },
    },
    impact: {
      inputsTitle: 'የማስያ ግብዓቶች',
      titleLabel: 'የግምት ርዕስ',
      defaultTitle: 'የ4 ሰዓት መቆራረጥ ግምት',
      dailyRevLabel: 'አማካይ የቀን ገቢ (ብር)',
      opHoursLabel: 'የቀን የስራ ሰዓታት (1–24)',
      durationLabel: 'የመቆራረጥ ቆይታ (ሰዓታት)',
      affectedPctLabel: 'የተጎዳ የስራ መጠን (0–100%)',
      recoverablePctLabel: 'ሊመለስ የሚችል ገቢ (0–100%)',
      expensesLabel: 'ተጨማሪ ወጪዎች (ብር)',
      assumptionsLabel: 'የታሳቢ ማስታወሻ (አማራጭ)',
      assumptionsPlaceholder: 'የነዳጅ፣ የምርት ብልሽት ወይም የዘገየ ሽያጭ ታሳቢዎች...',
      saveEstimate: 'ግምት አስቀምጥ',
      savedMessage: 'ግምቱ ተቀምጧል።',
      disclaimer: 'የተገመተ ተፅዕኖ — ኦዲት የተደረገ የገንዘብ ኪሳራ አይደለም',
      hourlyRevenue: 'የሰዓት ገቢ',
      cappedHours: 'የተገደበ የተጎዳ ሰዓት',
      revenueExposed: 'ለአደጋ የተጋለጠ ገቢ',
      directLoss: 'ቀጥተኛ የገቢ ኪሳራ',
      additionalExpenses: 'ተጨማሪ ወጪዎች',
      savedEstimatesTitle: (n) => `የተቀመጡ ግምቶች (${n})`,
      noEstimates: 'እስካሁን የተቀመጠ የገንዘብ ግምት የለም። ከላይ ባለው ማስያ ግምት ያስቀምጡ።',
      colTitle: 'ርዕስ',
      colExposed: 'የተጋለጠ',
      colDirectLoss: 'ቀጥተኛ ኪሳራ',
      colExpenses: 'ወጪዎች',
      colTotal: 'ጠቅላላ ግምት',
      formulaHourly: 'የሰዓት ገቢ = የቀን ገቢ / የስራ ሰዓታት',
      formulaExposed: 'የተጋለጠ = የሰዓት ገቢ × min(ቆይታ, የስራ ሰዓታት) × (የተጎዳ% / 100)',
      formulaDirect: 'ቀጥተኛ ኪሳራ = የተጋለጠ × (1 − የሚመለስ% / 100)',
      formulaTotal: 'ጠቅላላ = ቀጥተኛ ኪሳራ + ተጨማሪ ወጪዎች',
    },
    simulator: {
      assumptionNotice:
        'የማስመሰያ ታሳቢ፡ ይህ ማስመሰያ ለእያንዳንዱ መሳሪያ የሽፋን ሰዓትን ያወዳድራል፤ አንድ ተጠባባቂ ምንጭ ሁሉንም መሳሪያዎች በአንድ ጊዜ ያንቀሳቅሳል ብሎ አይገምትም።',
      durationLabel: 'የመቆራረጥ ቆይታ (ሰዓታት)',
      backupLabel: 'የተጠባባቂ ሽፋን ሁኔታ',
      currentRecorded: 'አሁን የተመዘገበ',
      saveTitlePlaceholder: 'ለማስቀመጥ የሁኔታ ስም ይስጡ (አማራጭ)...',
      saveScenario: 'ሁኔታውን አስቀምጥ',
      savedMessage: 'ሁኔታው ተቀምጧል።',
      criticalAtRisk: 'አደጋ ላይ ያሉ ወሳኝ መሳሪያዎች',
      insufficientBackup: 'በቂ ተጠባባቂ የሌላቸው',
      totalUncovered: 'ያልተሸፈኑ ጠቅላላ ሰዓታት',
      estimatedImpact: 'የተገመተ ተፅዕኖ (አመላካች)',
      indicativeSub: 'ኦዲት ያልተደረገ · የ20% መመለስ ታሳቢ',
      addRevenueSub: 'ለመገመት የቀን ገቢን በቅንብሮች ውስጥ ያስገቡ',
      noEquipment: 'የመብራት ሽፋንን ለማስመሰል በቀጣይነት እቅድ ውስጥ መሳሪያ ይጨምሩ።',
      chartTitle: (h) => `የተሸፈኑ እና ያልተሸፈኑ ሰዓታት (${h} ሰዓት መቆራረጥ)`,
      chartSub: 'በእያንዳንዱ መሳሪያ',
      coveredLegend: 'የተሸፈነ',
      uncoveredLegend: 'ያልተሸፈነ',
      tableTitle: 'የመሳሪያዎች ተጋላጭነት እና የአደጋ ጊዜ እርምጃዎች',
      colEquipment: 'መሳሪያ',
      colCovered: 'የተሸፈነ',
      colUncovered: 'ያልተሸፈነ',
      colContingency: 'የአደጋ ጊዜ እርምጃ',
      atRiskTag: 'አደጋ ላይ',
      noAction: 'እርምጃ አልተመዘገበም',
      compareTitle: (h) => `የጎን ለጎን ንጽጽር (${h} ሰዓት መቆራረጥ)`,
      compareCurrent: 'አሁን የተመዘገቡ ተጠባባቂዎች',
      compare2h: '2 ሰዓት ሽፋን በእያንዳንዱ መሳሪያ',
      compare4h: '4 ሰዓት ሽፋን በእያንዳንዱ መሳሪያ',
      itemsWithGap: 'ክፍተት ያላቸው መሳሪያዎች',
      savedScenariosTitle: (n) => `የተቀመጡ ሁኔታዎች (${n})`,
      savedOn: (date) => `የተቀመጠው ${date}`,
    },
    reports: {
      exportSectionTitle: 'መረጃ ማውረድ እና ምትኬ መመለስ',
      outagesCsv: 'መቆራረጦች CSV',
      equipmentCsv: 'መሳሪያዎች CSV',
      estimatesCsv: 'ግምቶች CSV',
      fullJsonBackup: 'ሙሉ JSON ምትኬ',
      importJsonBackup: 'JSON ምትኬ አስገባ',
      importHint: 'ምትኬ ፋይሎች ከመግባታቸው በፊት ይረጋገጣሉ እና ሁልጊዜ በራስዎ መለያ ስር ይቀመጣሉ።',
      importTooLarge: 'የምትኬ ፋይሉ ከ2 MB ያነሰ መሆን አለበት።',
      importSuccessDemo: 'ምትኬው ወደዚህ የምሳሌ ቦታ ገብቷል።',
      importSuccessReal: 'ምትኬው ተረጋግጦ ወደ መለያዎ ገብቷል።',
      confirmImportTitle: (name) => `ለ${name} ምትኬ ማስገባትን ያረጋግጡ`,
      confirmImportBody: (o, eq, est, p, sc) =>
        `ይህ የንግድ መገለጫዎን ያሻሽላል እንዲሁም ${o} መቆራረጥ፣ ${eq} መሳሪያ፣ ${est} የገንዘብ ግምት፣ ${p} የቀጣይነት እቅድ እና ${sc} ሁኔታዎችን ወደ መለያዎ ይጨምራል።`,
      confirmImportBtn: 'ማስገባትን አረጋግጥ',
      importing: 'በማስገባት ላይ...',
      reportKicker: 'የኤሌክትሪክ ጽናት ሪፖርት',
      dailyRevInline: 'የቀን ገቢ',
      generatedOn: (date) => `የተዘጋጀበት ቀን ${date}`,
      sampleSuffix: 'የምሳሌ መረጃ',
      sec1Title: '1. የመቆራረጥ ማጠቃለያ',
      totalRecorded: 'ጠቅላላ የተመዘገቡ',
      longestOutage: 'ረጅሙ መቆራረጥ',
      sec2Title: '2. የመሳሪያዎች ቅድሚያ እና ተጠባባቂ ሽፋን',
      sec3Title: '3. የገንዘብ ተፅዕኖ ግምቶች (ኦዲት ያልተደረገ)',
      sec4Title: '4. የጽናት ሁኔታዎች ንጽጽር',
      sec5Title: '5. የዝግጁነት ነጥብ ዝርዝር እና ምክሮች',
      noEquipment: 'እስካሁን የተመዘገበ መሳሪያ የለም።',
      noEstimates: 'እስካሁን የተቀመጠ የገንዘብ ግምት የለም።',
      noScenarios: 'እስካሁን የተቀመጠ የጽናት ሁኔታ የለም።',
      scoreSummary: (score) => `የአሁኑ የውስጥ የእቅድ ነጥብ፡ ${score} / 100 (ይፋዊ ሰርተፍኬት አይደለም)።`,
      scoreInsufficient: 'ሙሉ የዝግጁነት ነጥብ ለማስላት በቂ መረጃ የለም።',
      footerDisclaimer: 'የእቅድ ሪፖርት — የምህንድስና ሰርተፍኬት ወይም ኦዲት የተደረገ የሂሳብ መግለጫ አይደለም።',
    },
    settings: {
      businessProfileTitle: 'የንግድ መገለጫ',
      profileUpdated: 'የንግድ መገለጫው ተሻሽሏል።',
      accountTitle: 'መለያ እና ማረጋገጫ',
      demoAccountNotice:
        'እየተመለከቱ ያሉት የምሳሌ ቦታ ነው። የራስዎን እውነተኛ የንግድ መረጃ ለማስቀመጥ እና ለማስተዳደር በመለያዎ ይግቡ።',
      signedInEmail: 'የገቡበት ኢሜይል',
      emailVerified: 'ኢሜይል ተረጋግጧል',
      emailNotVerified: 'ኢሜይል ገና አልተረጋገጠም',
      verificationRefreshed: 'የማረጋገጫ ሁኔታው ታድሷል።',
      verificationSendFailed: 'የማረጋገጫ ኢሜይሉን አሁን መላክ አልተቻለም።',
      refreshVerificationBtn: 'የማረጋገጫ ሁኔታን አድስ',
      languageTitle: 'ቋንቋ',
      privacyTitle: 'ግላዊነት እና ከመስመር ውጭ አጠቃቀም',
      sharedNoticeTitle: 'የጋራ መሳሪያ ማስጠንቀቂያ',
      offlineStatusText: 'ኢንተርኔት ሲቋረጥ ቀደም ብለው ያዩዋቸውን መረጃዎች ማየት እንዲችሉ ከመስመር ውጭ መዳረሻ ነቅቷል።',
      costNoticeText: 'መረጃዎችዎ ለራስዎ መለያ ብቻ የተጠበቁ ናቸው።',
    },
  },
};
