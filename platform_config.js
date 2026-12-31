// =============================================================================
// MYRO CENTRAL PLATFORM CONFIGURATION (SINGLE SOURCE OF TRUTH)
// Centralizes academic year, Kenya launch market, authoritative USD ($) pricing,
// currency formatting helpers, 9-state subscription lifecycle, legal versions,
// and phone validation.
// =============================================================================

const fs = require('fs');
const path = require('path');
const kenyanCurriculumConfig = require('./kenyan_curriculum_config');

const PLATFORM_SETTINGS_PATH = path.join(__dirname, 'data', 'platform_settings.json');
const DEFAULT_ACADEMIC_YEAR = Number(process.env.MYRO_ACADEMIC_YEAR) || 2026;
const DEFAULT_SUPPORTED_YEARS = [2026, 2027];
const DEFAULT_CURRENT_TERM = 'Term 1';

let _cachedPlatformSettings = null;

function loadPlatformSettings() {
  if (_cachedPlatformSettings) return _cachedPlatformSettings;
  const fallback = {
    currentAcademicYear: DEFAULT_ACADEMIC_YEAR,
    supportedAcademicYears: [...new Set([DEFAULT_ACADEMIC_YEAR, ...DEFAULT_SUPPORTED_YEARS])].sort((a, b) => a - b),
    currentTerm: DEFAULT_CURRENT_TERM,
    updatedAt: null,
    updatedBy: 'system-default'
  };
  try {
    if (fs.existsSync(PLATFORM_SETTINGS_PATH)) {
      const parsed = JSON.parse(fs.readFileSync(PLATFORM_SETTINGS_PATH, 'utf8'));
      const curY = Number(parsed.currentAcademicYear);
      const supArr = Array.isArray(parsed.supportedAcademicYears)
        ? parsed.supportedAcademicYears.map(Number).filter(y => Number.isInteger(y) && y >= 2024 && y <= 2035)
        : [];
      if (Number.isInteger(curY) && curY >= 2024 && curY <= 2035) {
        const mergedYears = Array.from(new Set([curY, ...supArr])).sort((a, b) => a - b);
        _cachedPlatformSettings = {
          currentAcademicYear: curY,
          supportedAcademicYears: mergedYears,
          currentTerm: String(parsed.currentTerm || DEFAULT_CURRENT_TERM).trim() || DEFAULT_CURRENT_TERM,
          updatedAt: parsed.updatedAt || null,
          updatedBy: parsed.updatedBy || 'administrator'
        };
        return _cachedPlatformSettings;
      }
    }
  } catch (_e) {}
  _cachedPlatformSettings = fallback;
  return _cachedPlatformSettings;
}

function getCurrentAcademicYear() {
  return loadPlatformSettings().currentAcademicYear;
}

function getSupportedAcademicYears() {
  return [...loadPlatformSettings().supportedAcademicYears];
}

function getAcademicYearSettings() {
  const s = loadPlatformSettings();
  return {
    currentAcademicYear: s.currentAcademicYear,
    supportedAcademicYears: [...s.supportedAcademicYears],
    currentTerm: s.currentTerm,
    updatedAt: s.updatedAt,
    updatedBy: s.updatedBy,
    configSource: fs.existsSync(PLATFORM_SETTINGS_PATH) ? 'administrator_config' : 'default_config'
  };
}

function updateAcademicYearSettings({ currentAcademicYear, supportedAcademicYears, currentTerm, updatedBy = 'administrator' } = {}) {
  const cur = loadPlatformSettings();
  const nextYear = currentAcademicYear !== undefined ? Number(currentAcademicYear) : cur.currentAcademicYear;
  if (!Number.isInteger(nextYear) || nextYear < 2024 || nextYear > 2035) {
    return { success: false, error: 'Academic year must be a valid integer between 2024 and 2035.' };
  }
  let nextSupported = cur.supportedAcademicYears;
  if (Array.isArray(supportedAcademicYears) && supportedAcademicYears.length > 0) {
    const cleaned = supportedAcademicYears.map(Number).filter(y => Number.isInteger(y) && y >= 2024 && y <= 2035);
    if (cleaned.length === 0) {
      return { success: false, error: 'Supported academic years must include at least one valid year (2024–2035).' };
    }
    nextSupported = Array.from(new Set([nextYear, ...cleaned])).sort((a, b) => a - b);
  } else {
    nextSupported = Array.from(new Set([nextYear, ...cur.supportedAcademicYears])).sort((a, b) => a - b);
  }

  const allowedTerms = ['Term 1', 'Term 2', 'Term 3'];
  const nextTerm = currentTerm !== undefined ? String(currentTerm).trim() : cur.currentTerm;
  if (nextTerm && !allowedTerms.includes(nextTerm)) {
    return { success: false, error: `Term must be one of: ${allowedTerms.join(', ')}.` };
  }

  const nextObj = {
    currentAcademicYear: nextYear,
    supportedAcademicYears: nextSupported,
    currentTerm: nextTerm || cur.currentTerm || DEFAULT_CURRENT_TERM,
    updatedAt: new Date().toISOString(),
    updatedBy: String(updatedBy || 'administrator')
  };

  try {
    fs.mkdirSync(path.dirname(PLATFORM_SETTINGS_PATH), { recursive: true });
    fs.writeFileSync(PLATFORM_SETTINGS_PATH, JSON.stringify(nextObj, null, 2), 'utf8');
  } catch (err) {
    return { success: false, error: 'Failed to persist administrator academic year configuration: ' + err.message };
  }
  _cachedPlatformSettings = nextObj;
  return { success: true, settings: getAcademicYearSettings() };
}

const BRAND_NAME = 'Torch Grab';
const OPERATING_LOCATIONS = Object.freeze(['Kenya']);
const DEFAULT_COUNTRY = 'Kenya';
const SUPPORTED_COUNTRIES = ['Kenya'];
const DEFAULT_TIMEZONE = 'Africa/Nairobi';
const OFFICIAL_EMAIL = 'torchgrabservice@gmail.com';

const POCHI_LA_BIASHARA_CONFIG = Object.freeze({
  paymentMethod: 'Pochi La Biashara',
  paymentNumber: '0721142125',
  accountRecipient: 'Collins Malaba',
  currency: 'KES',
  currencySymbol: 'KSh'
});

// Single Customer-Facing Currency for Independent Learner (USD)
const CURRENCY_CONFIG = Object.freeze({
  code: 'USD',
  symbol: '$',
  locale: 'en-US'
});

// Official School Subscription Currency (Kenyan Shillings — KSh)
const SCHOOL_CURRENCY_CONFIG = Object.freeze({
  code: 'KES',
  symbol: 'KSh',
  locale: 'en-KE'
});

/**
 * Centralised KSh amount formatter for official school subscriptions.
 * Example: formatKsh(8000) -> "KSh 8,000"
 */
function formatKsh(amount) {
  const num = Number(amount);
  if (!Number.isFinite(num)) return `${SCHOOL_CURRENCY_CONFIG.symbol} 0`;
  return `${SCHOOL_CURRENCY_CONFIG.symbol} ${Math.round(num).toLocaleString('en-US')}`;
}

// Authoritative Official School Subscription Packages (Per Academic Term — KSh)
const SCHOOL_SUBSCRIPTION_PACKAGES = Object.freeze({
  starter: Object.freeze({
    id: 'school_starter',
    tier: 'starter',
    name: 'Starter',
    minStudents: 1,
    maxStudents: 399,
    capacityRangeLabel: '1–399 students',
    priceKsh: 3600,
    currency: 'KES',
    currencySymbol: 'KSh',
    priceFormatted: formatKsh(3600),
    billingInterval: 'term',
    billingIntervalLabel: 'academic term',
    pricePerTermFormatted: `${formatKsh(3600)} / academic term`,
    trialDays: 3,
    trialHours: 72,
    description: 'Ideal for growing primary and junior schools building structured CBC oversight.'
  }),
  growth: Object.freeze({
    id: 'school_growth',
    tier: 'growth',
    name: 'Growth',
    minStudents: 400,
    maxStudents: 799,
    capacityRangeLabel: '400–799 students',
    priceKsh: 6000,
    currency: 'KES',
    currencySymbol: 'KSh',
    priceFormatted: formatKsh(6000),
    billingInterval: 'term',
    billingIntervalLabel: 'academic term',
    pricePerTermFormatted: `${formatKsh(6000)} / academic term`,
    trialDays: 3,
    trialHours: 72,
    description: 'Built for established multi-stream schools managing multiple departments and subjects.'
  }),
  advanced: Object.freeze({
    id: 'school_advanced',
    tier: 'advanced',
    name: 'Advanced',
    minStudents: 800,
    maxStudents: 1199,
    capacityRangeLabel: '800–1,199 students',
    priceKsh: 8000,
    currency: 'KES',
    currencySymbol: 'KSh',
    priceFormatted: formatKsh(8000),
    billingInterval: 'term',
    billingIntervalLabel: 'academic term',
    pricePerTermFormatted: `${formatKsh(8000)} / academic term`,
    trialDays: 3,
    trialHours: 72,
    description: 'Designed for large secondary and comprehensive institutions with shared cross-department capacity.'
  }),
  premium: Object.freeze({
    id: 'school_premium',
    tier: 'premium',
    name: 'Premium',
    minStudents: 1200,
    maxStudents: null,
    capacityRangeLabel: '1,200+ students',
    priceKsh: 10000,
    currency: 'KES',
    currencySymbol: 'KSh',
    priceFormatted: formatKsh(10000),
    billingInterval: 'term',
    billingIntervalLabel: 'academic term',
    pricePerTermFormatted: `${formatKsh(10000)} / academic term`,
    trialDays: 3,
    trialHours: 72,
    description: 'Full-scale institutional capacity for large national, extra-county, and multi-campus schools.'
  })
});

const SCHOOL_PACKAGES_ORDERED = Object.freeze([
  SCHOOL_SUBSCRIPTION_PACKAGES.starter,
  SCHOOL_SUBSCRIPTION_PACKAGES.growth,
  SCHOOL_SUBSCRIPTION_PACKAGES.advanced,
  SCHOOL_SUBSCRIPTION_PACKAGES.premium
]);

/**
 * Authoritative backend calculator for school subscription package & price from student capacity.
 * NEVER trust frontend-supplied prices or tiers — always resolve via this function.
 */
function calculateSchoolPackage(studentCapacityInput) {
  const raw = Number(studentCapacityInput);
  if (!Number.isInteger(raw) || raw < 1 || raw > 100000) {
    return {
      valid: false,
      error: 'Purchased student capacity must be a whole number between 1 and 100,000 students.'
    };
  }
  let pkg = SCHOOL_SUBSCRIPTION_PACKAGES.premium;
  if (raw <= 399) pkg = SCHOOL_SUBSCRIPTION_PACKAGES.starter;
  else if (raw <= 799) pkg = SCHOOL_SUBSCRIPTION_PACKAGES.growth;
  else if (raw <= 1199) pkg = SCHOOL_SUBSCRIPTION_PACKAGES.advanced;
  else pkg = SCHOOL_SUBSCRIPTION_PACKAGES.premium;

  return {
    valid: true,
    studentCapacity: raw,
    packageId: pkg.id,
    tier: pkg.tier,
    packageName: pkg.name,
    capacityRangeLabel: pkg.capacityRangeLabel,
    priceKsh: pkg.priceKsh,
    currency: 'KES',
    currencySymbol: 'KSh',
    priceFormatted: pkg.priceFormatted,
    pricePerTermFormatted: pkg.pricePerTermFormatted,
    billingInterval: pkg.billingInterval,
    billingIntervalLabel: pkg.billingIntervalLabel,
    trialDays: pkg.trialDays,
    trialHours: pkg.trialHours,
    package: pkg
  };
}

/**
 * Centralised USD amount formatter — prevents manual currency typing across templates.
 * Example: formatUsd(5) -> "$5.00", formatUsd(0) -> "$0.00"
 */
function formatUsd(amount) {
  const num = Number(amount);
  if (!Number.isFinite(num)) return `${CURRENCY_CONFIG.symbol}0.00`;
  return `${CURRENCY_CONFIG.symbol}${num.toFixed(2)}`;
}

/**
 * Centralised subscription plan price formatter.
 * Paid plans -> "$5.00 / month"
 * Free plans -> "Free" (or custom label such as "Included with School Enrolment")
 */
function formatPlanPrice(plan) {
  if (!plan) return 'Free';
  if (typeof plan.amountUsd === 'number' && plan.amountUsd > 0) {
    const interval = plan.billingIntervalLabel || 'month';
    return `${formatUsd(plan.amountUsd)} / ${interval}`;
  }
  return plan.freeLabel || 'Free';
}

const LEGAL_VERSIONS = {
  privacyPolicy: '2026.3-UK-KE',
  termsOfService: '2026.3-UK-KE',
  subscriptionTerms: '2026.3-UK-KE',
  cookieNotice: '2026.3-UK-KE',
  effectiveDate: '2026-12-10'
};

// All 9 canonical subscription lifecycle states (prepared for Stripe / M-Pesa)
const SUBSCRIPTION_STATES = Object.freeze({
  FREE_TRIAL: 'free_trial',
  TRIAL_ENDING: 'trial_ending',
  TRIAL_EXPIRED: 'trial_expired',
  PAYMENT_PENDING: 'payment_pending',
  ACTIVE_PAID: 'active_paid',
  PAYMENT_FAILED: 'payment_failed',
  CANCELLATION_PENDING: 'cancellation_pending',
  CANCELLED: 'cancelled',
  EXPIRED: 'expired'
});

const PAYMENT_GATEWAY_CONFIG = Object.freeze({
  stripeConfigured: Boolean(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_WEBHOOK_SECRET),
  mpesaConfigured: Boolean(process.env.MPESA_CONSUMER_KEY && process.env.MPESA_CONSUMER_SECRET && process.env.MPESA_PASSKEY),
  get paymentProviderConfigured() {
    return this.stripeConfigured || this.mpesaConfigured;
  },
  get autoBillingActive() {
    return false; // No automatic billing until a verified provider is configured & tested
  }
});

// Authoritative 3-Day (72-Hour) Free Trial policy constants
const TRIAL_DAYS = 3;
const TRIAL_HOURS = 72;
const TRIAL_DURATION_MS = TRIAL_HOURS * 60 * 60 * 1000;

// Single authoritative plan & pricing catalogue — USD ($) ONLY for customer-facing presentation
const PLANS = Object.freeze({
  independent_learning: Object.freeze({
    id: 'independent_learning',
    role: 'independent',
    name: 'Torch Grab Independent Learner',
    subtitle: 'Complete Self-Paced Kenyan CBC Learning + Optional Linked Parent Account',
    currency: CURRENCY_CONFIG.code,
    currencySymbol: CURRENCY_CONFIG.symbol,
    amountUsd: 5.00,
    priceUsdFormatted: formatUsd(5.00),
    priceFormatted: `${formatUsd(5.00)} / month`,
    priceShort: `${formatUsd(5.00)}/month`,
    billingFrequency: 'Monthly',
    billingIntervalLabel: 'month',
    trialDays: TRIAL_DAYS,
    trialHours: TRIAL_HOURS,
    covers: '1 Independent Learner + 1 Linked Parent Account',
    paymentDetailsRequiredForTrial: false,
    autoBillingConfigured: false
  }),
  student: Object.freeze({
    id: 'student',
    role: 'student',
    name: 'Torch Grab Student',
    subtitle: 'Free Student Account — Covered by Your School Subscription',
    currency: SCHOOL_CURRENCY_CONFIG.code,
    currencySymbol: SCHOOL_CURRENCY_CONFIG.symbol,
    amountUsd: 0,
    freeLabel: 'Free (Covered by School Subscription)',
    priceUsdFormatted: 'Free',
    priceFormatted: 'Free (Covered by School Subscription)',
    priceShort: 'Free',
    billingFrequency: 'Covered by School',
    billingIntervalLabel: 'none',
    trialDays: 0,
    trialHours: 0,
    covers: '1 School Student Account (Covered under School Subscription Capacity)',
    paymentDetailsRequiredForTrial: false,
    autoBillingConfigured: false
  }),
  school: Object.freeze({
    id: 'school',
    role: 'student',
    name: 'Torch Grab School Student',
    subtitle: 'Connected to School Classes via Verified Teacher Class Connection Codes',
    currency: SCHOOL_CURRENCY_CONFIG.code,
    currencySymbol: SCHOOL_CURRENCY_CONFIG.symbol,
    amountUsd: 0,
    freeLabel: 'Covered by School Subscription',
    priceUsdFormatted: 'Free',
    priceFormatted: 'Covered by School Subscription',
    priceShort: 'Covered by School',
    billingFrequency: 'Covered by School',
    billingIntervalLabel: 'none',
    trialDays: 0,
    trialHours: 0,
    covers: '1 Unique School Student Place (Multi-Subject Class Access)',
    paymentDetailsRequiredForTrial: false,
    autoBillingConfigured: false
  }),
  teacher_free: Object.freeze({
    id: 'teacher_free',
    role: 'teacher',
    name: 'Torch Grab Teacher',
    subtitle: 'Connect to Your Registered School to Manage Classes, Assignments & Assessments',
    currency: SCHOOL_CURRENCY_CONFIG.code,
    currencySymbol: SCHOOL_CURRENCY_CONFIG.symbol,
    amountUsd: 0,
    freeLabel: 'Included with School Subscription',
    priceUsdFormatted: 'Free',
    priceFormatted: 'Included with School Subscription',
    priceShort: 'Free',
    billingFrequency: 'None',
    billingIntervalLabel: 'none',
    trialDays: 0,
    trialHours: 0,
    covers: '1 Teacher Account (Operates Under Approved School Subscription)',
    paymentDetailsRequiredForTrial: false,
    autoBillingConfigured: false
  }),
  headteacher_free: Object.freeze({
    id: 'school_subscription',
    role: 'school_admin',
    name: 'Torch Grab School Subscription',
    subtitle: 'Whole-School Administration, Shared Student Capacity & Teacher Oversight (KSh / Term)',
    currency: SCHOOL_CURRENCY_CONFIG.code,
    currencySymbol: SCHOOL_CURRENCY_CONFIG.symbol,
    amountUsd: 0,
    priceKshFrom: 3600,
    freeLabel: 'From KSh 3,600 / academic term',
    priceUsdFormatted: 'From KSh 3,600 / term',
    priceFormatted: 'From KSh 3,600 / academic term',
    priceShort: 'From KSh 3,600/term',
    billingFrequency: 'Per Academic Term',
    billingIntervalLabel: 'academic term',
    trialDays: TRIAL_DAYS,
    trialHours: TRIAL_HOURS,
    covers: 'Shared 3-Day Free School Trial • Central Student Capacity • Unlimited Approved Teachers',
    paymentDetailsRequiredForTrial: false,
    autoBillingConfigured: false
  }),
  school_subscription: Object.freeze({
    id: 'school_subscription',
    role: 'school_admin',
    name: 'Torch Grab School Subscription',
    subtitle: 'Whole-School Subscription Priced by Purchased Student Capacity (KSh / Academic Term)',
    currency: SCHOOL_CURRENCY_CONFIG.code,
    currencySymbol: SCHOOL_CURRENCY_CONFIG.symbol,
    amountUsd: 0,
    priceKshFrom: 3600,
    freeLabel: 'From KSh 3,600 / academic term',
    priceUsdFormatted: 'From KSh 3,600 / term',
    priceFormatted: 'From KSh 3,600 / academic term',
    priceShort: 'From KSh 3,600/term',
    billingFrequency: 'Per Academic Term',
    billingIntervalLabel: 'academic term',
    trialDays: TRIAL_DAYS,
    trialHours: TRIAL_HOURS,
    covers: 'Shared 3-Day Free School Trial • Central Student Capacity • Unlimited Approved Teachers',
    paymentDetailsRequiredForTrial: false,
    autoBillingConfigured: false
  }),
  parent: Object.freeze({
    id: 'parent',
    role: 'parent',
    name: 'Torch Grab Parent / Guardian',
    subtitle: 'Verified Read-Only Oversight of Linked Child Progress',
    currency: CURRENCY_CONFIG.code,
    currencySymbol: CURRENCY_CONFIG.symbol,
    amountUsd: 0,
    freeLabel: 'Free',
    priceUsdFormatted: formatUsd(0),
    priceFormatted: 'Free',
    priceShort: 'Free',
    billingFrequency: 'None',
    billingIntervalLabel: 'none',
    trialDays: 0,
    trialHours: 0,
    covers: '1 Parent / Guardian Account',
    paymentDetailsRequiredForTrial: false,
    autoBillingConfigured: false
  })
});

// Authoritative supported grades sourced from single kenyan_curriculum_config.js (Grades 1–12)
const SUPPORTED_GRADES = kenyanCurriculumConfig.SUPPORTED_GRADE_LABELS;
const SUPPORTED_GRADE_IDS = kenyanCurriculumConfig.SUPPORTED_GRADE_IDS;

const GRADE_CLASSIFICATIONS = Object.freeze({
  'Grade 1': Object.freeze({ grade: 'Grade 1', gradeNumber: 1, stage: 'Lower Primary', ageBand: 'early', experienceMode: 'explorer', themeTitle: 'Discover & Explore', exam: null, label: 'Grade 1 — Lower Primary', requiresPathway: false }),
  'Grade 2': Object.freeze({ grade: 'Grade 2', gradeNumber: 2, stage: 'Lower Primary', ageBand: 'early', experienceMode: 'explorer', themeTitle: 'Explore & Build', exam: null, label: 'Grade 2 — Lower Primary', requiresPathway: false }),
  'Grade 3': Object.freeze({ grade: 'Grade 3', gradeNumber: 3, stage: 'Lower Primary', ageBand: 'middle', experienceMode: 'adventurer', themeTitle: 'Play & Discover', exam: null, label: 'Grade 3 — Lower Primary', requiresPathway: false }),
  'Grade 4': Object.freeze({ grade: 'Grade 4', gradeNumber: 4, stage: 'Upper Primary', ageBand: 'middle', experienceMode: 'adventurer', themeTitle: 'Challenge & Create', exam: null, label: 'Grade 4 — Upper Primary', requiresPathway: false }),
  'Grade 5': Object.freeze({ grade: 'Grade 5', gradeNumber: 5, stage: 'Upper Primary', ageBand: 'middle', experienceMode: 'adventurer', themeTitle: 'Think & Achieve', exam: null, label: 'Grade 5 — Upper Primary', requiresPathway: false }),
  'Grade 6': Object.freeze({ grade: 'Grade 6', gradeNumber: 6, stage: 'Upper Primary', ageBand: 'mature', experienceMode: 'scholar', themeTitle: 'KPSEA Readiness', exam: 'KPSEA', label: 'Grade 6 — Upper Primary / KPSEA', requiresPathway: false }),
  'Grade 7': Object.freeze({ grade: 'Grade 7', gradeNumber: 7, stage: 'Junior School', ageBand: 'mature', experienceMode: 'scholar', themeTitle: 'Junior School Foundation', exam: null, label: 'Grade 7 — Junior School', requiresPathway: false }),
  'Grade 8': Object.freeze({ grade: 'Grade 8', gradeNumber: 8, stage: 'Junior School', ageBand: 'mature', experienceMode: 'scholar', themeTitle: 'Junior School Mastery', exam: null, label: 'Grade 8 — Junior School', requiresPathway: false }),
  'Grade 9': Object.freeze({ grade: 'Grade 9', gradeNumber: 9, stage: 'Junior School', ageBand: 'mature', experienceMode: 'scholar', themeTitle: 'KJSEA Readiness', exam: 'KJSEA', label: 'Grade 9 — Junior School / KJSEA', requiresPathway: false }),
  'Grade 10': Object.freeze({ grade: 'Grade 10', gradeNumber: 10, stage: 'Senior School', ageBand: 'mature', experienceMode: 'scholar', themeTitle: 'Senior Pathway', exam: null, label: 'Grade 10 — Senior School', requiresPathway: true }),
  'Grade 11': Object.freeze({ grade: 'Grade 11', gradeNumber: 11, stage: 'Senior School', ageBand: 'mature', experienceMode: 'scholar', themeTitle: 'Senior Pathway Specialisation', exam: null, label: 'Grade 11 — Senior School', requiresPathway: true }),
  'Grade 12': Object.freeze({ grade: 'Grade 12', gradeNumber: 12, stage: 'Senior School', ageBand: 'mature', experienceMode: 'scholar', themeTitle: 'Senior Exit & University Readiness', exam: 'KCSE / Senior Exit', label: 'Grade 12 — Senior School', requiresPathway: true })
});

const SENIOR_PATHWAYS = Object.freeze(['STEM', 'Social Sciences', 'Arts & Sports Science']);

function getGradeClassification(grade) {
  const s = String(grade || '').trim();
  if (GRADE_CLASSIFICATIONS[s]) return GRADE_CLASSIFICATIONS[s];
  const m = s.match(/\b(12|11|10|[1-9])\b/);
  if (m && GRADE_CLASSIFICATIONS[`Grade ${m[1]}`]) return GRADE_CLASSIFICATIONS[`Grade ${m[1]}`];
  return null;
}

/**
 * Authoritative 5-Stage Developmental Experience & Language System (Grades 1–5) + Scholar (Grades 6–10).
 * Each primary grade (1, 2, 3, 4, 5) has its own distinct developmental profile across:
 *   1. Visual complexity  2. Reading & writing load  3. Academic difficulty
 *   4. Independence       5. Activity length & structure
 * Grades 6–10 retain their existing 'scholar' structured CBC experience untouched.
 */
function getGradeExperienceProfile(grade) {
  const cls = getGradeClassification(grade) || GRADE_CLASSIFICATIONS['Grade 8'];
  const gNum = cls.gradeNumber;

  if (gNum === 1) {
    return {
      grade: 'Grade 1',
      gradeNumber: 1,
      developmentalTier: 1,
      stage: 'Lower Primary',
      ageBand: 'early',
      experienceMode: 'explorer',
      gradeVariant: 'grade-1',
      isYoungLearner: true,
      useCompanionMascot: true,
      mascotProminence: 'hero',
      themeTitle: 'Discover & Play',
      companionName: 'Mia',
      companionRole: 'Discovery Buddy',
      nav: {
        hub: 'My Learning',
        learningPath: 'My Adventures',
        subjects: 'Explore Worlds',
        assignments: 'My Homework',
        quizzes: 'Fun Games',
        revision: 'Play & Practice',
        progress: 'My Stars',
        leaderboards: 'Class Friends',
        badges: 'My Stars & Prizes'
      },
      revisionTabs: [
        { key: 'game', label: "Today's Learning Game" },
        { key: 'practice', label: 'Practise Again' },
        { key: 'flashcards', label: 'Picture Cards' },
        { key: 'challenge', label: 'Try a Challenge' },
        { key: 'stars', label: 'My Stars' }
      ],
      cta: {
        startLearning: 'Start Playing',
        continueLearning: 'Keep Playing',
        startRevision: 'Play & Practice',
        startChallenge: "Let's Play!",
        homeworkEmpty: 'All done! No homework right now.',
        homeworkHeader: 'My Homework',
        homeworkSubtitle: 'Fun picture tasks from your teacher!',
        homeworkPendingLabel: 'Homework to Play',
        homeworkNewLabel: 'New Task',
        homeworkDoneLabel: 'All Done ★',
        homeworkStartBtn: "Let's Play",
        quizHeader: 'Fun Learning Games',
        quizSubtitle: 'Count, match shapes, spot letters and earn golden stars!',
        encouragementCorrect: ['Yay! Great Job!', 'Super Star!', 'You Did It!', 'Awesome!'],
        encouragementRetry: ['Try one more time! You can do it!', 'Almost! Look at the picture and try again!']
      }
    };
  }

  if (gNum === 2) {
    return {
      grade: 'Grade 2',
      gradeNumber: 2,
      developmentalTier: 2,
      stage: 'Lower Primary',
      ageBand: 'early',
      experienceMode: 'explorer',
      gradeVariant: 'grade-2',
      isYoungLearner: true,
      useCompanionMascot: true,
      mascotProminence: 'friendly',
      themeTitle: 'Explore & Build',
      companionName: 'Kobe',
      companionRole: 'Builder Guide',
      nav: {
        hub: 'My Learning',
        learningPath: 'Continue Learning',
        subjects: 'Learning Worlds',
        assignments: 'My Homework',
        quizzes: 'Daily Challenges',
        revision: 'Play & Practice',
        progress: 'My Stars',
        leaderboards: 'Class Friends',
        badges: 'My Achievements'
      },
      revisionTabs: [
        { key: 'game', label: "Today's Learning Game" },
        { key: 'practice', label: 'Practise Again' },
        { key: 'flashcards', label: 'Picture & Word Cards' },
        { key: 'challenge', label: 'Try a Challenge' },
        { key: 'stars', label: 'My Stars' }
      ],
      cta: {
        startLearning: 'Explore & Build',
        continueLearning: 'Continue Building',
        startRevision: 'Play & Practice',
        startChallenge: 'Try Challenge',
        homeworkEmpty: 'Great work! No pending homework right now.',
        homeworkHeader: 'My Homework',
        homeworkSubtitle: 'Interactive building, matching and reading tasks from your teacher.',
        homeworkPendingLabel: 'Homework to Do',
        homeworkNewLabel: 'New Homework',
        homeworkDoneLabel: 'Finished ★',
        homeworkStartBtn: 'Start Task',
        quizHeader: 'Builder Challenges',
        quizSubtitle: 'Match words, build numbers, read short stories and collect stars!',
        encouragementCorrect: ['Brilliant Building!', 'Awesome Work!', 'Spot On!', 'Star Explorer!'],
        encouragementRetry: ['Good try! Check the clue and try again.', 'Almost there — give it another go!']
      }
    };
  }

  if (gNum === 3) {
    return {
      grade: 'Grade 3',
      gradeNumber: 3,
      developmentalTier: 3,
      stage: 'Lower Primary',
      ageBand: 'middle',
      experienceMode: 'adventurer',
      gradeVariant: 'grade-3',
      isYoungLearner: true,
      useCompanionMascot: true,
      mascotProminence: 'compact',
      themeTitle: 'Play, Discover & Think',
      companionName: 'Zuri',
      companionRole: 'Discovery Guide',
      nav: {
        hub: 'My Learning',
        learningPath: 'Continue Learning',
        subjects: 'Learning Destinations',
        assignments: 'My Homework',
        quizzes: 'Topic Challenges',
        revision: 'Practice & Review',
        progress: 'My Goals & Stars',
        leaderboards: 'Class Friends',
        badges: 'My Milestones'
      },
      revisionTabs: [
        { key: 'daily', label: 'Daily Review' },
        { key: 'practice', label: 'Topic Practice' },
        { key: 'flashcards', label: 'Picture & Word Cards' },
        { key: 'active-recall', label: 'Active Recall' },
        { key: 'mistakes', label: 'Try Again' }
      ],
      cta: {
        startLearning: 'Start Discovery',
        continueLearning: 'Continue Learning',
        startRevision: 'Start Daily Review',
        startChallenge: 'Solve Challenge',
        homeworkEmpty: 'You are up to date! No pending homework right now.',
        homeworkHeader: 'My Homework',
        homeworkSubtitle: 'Complete puzzles, reading tasks and subject practice set by your teacher.',
        homeworkPendingLabel: 'Homework To Complete',
        homeworkNewLabel: 'New Homework',
        homeworkDoneLabel: 'Completed',
        homeworkStartBtn: 'Open Homework',
        quizHeader: 'Discovery Challenges',
        quizSubtitle: 'Solve puzzles, short reading adventures and multi-step maths challenges.',
        encouragementCorrect: ['Well Solved!', 'Great Thinking!', 'Spot On!', 'Discovery Unlocked!'],
        encouragementRetry: ['Close! Read the explanation clue and try once more.', 'Good thinking — check one more detail and try again.']
      }
    };
  }

  if (gNum === 4) {
    return {
      grade: 'Grade 4',
      gradeNumber: 4,
      developmentalTier: 4,
      stage: 'Upper Primary',
      ageBand: 'upper-primary',
      experienceMode: 'adventurer',
      gradeVariant: 'grade-4',
      isYoungLearner: true,
      useCompanionMascot: false,
      mascotProminence: 'none',
      themeTitle: 'Challenge & Create',
      companionName: 'Amani',
      companionRole: null,
      nav: {
        hub: 'My Learning',
        learningPath: 'Active Lessons',
        subjects: 'Learning Areas',
        assignments: 'My Homework',
        quizzes: 'Subject Quizzes',
        revision: 'Revision Centre',
        progress: 'Learning Goals',
        leaderboards: 'Class Standings',
        badges: 'Achievements'
      },
      revisionTabs: [
        { key: 'daily', label: 'Daily Review' },
        { key: 'practice', label: 'Topic Practice' },
        { key: 'flashcards', label: 'Flashcards' },
        { key: 'active-recall', label: 'Active Recall' },
        { key: 'mistakes', label: 'Mistake Review' }
      ],
      cta: {
        startLearning: 'Start Lesson',
        continueLearning: 'Continue Lesson',
        startRevision: 'Start Revision',
        startChallenge: 'Start Quiz',
        homeworkEmpty: 'No pending homework right now. Explore a subject topic or Daily Review.',
        homeworkHeader: 'My Homework',
        homeworkSubtitle: 'Structured Upper Primary assignments and practical tasks from your teacher.',
        homeworkPendingLabel: 'Homework Due',
        homeworkNewLabel: 'Assigned',
        homeworkDoneLabel: 'Completed',
        homeworkStartBtn: 'Start Homework',
        quizHeader: 'Upper Primary Challenges',
        quizSubtitle: 'Practise applied maths, comprehension, science investigations and CBC topics.',
        encouragementCorrect: ['Well Done!', 'Correct Answer!', 'Strong Reasoning!'],
        encouragementRetry: ['Review the worked explanation and try the next question carefully.']
      }
    };
  }

  if (gNum === 5) {
    return {
      grade: 'Grade 5',
      gradeNumber: 5,
      developmentalTier: 5,
      stage: 'Upper Primary',
      ageBand: 'upper-primary-senior',
      experienceMode: 'adventurer',
      gradeVariant: 'grade-5',
      isYoungLearner: true,
      useCompanionMascot: false,
      mascotProminence: 'none',
      themeTitle: 'Think & Achieve',
      companionName: 'Baraka',
      companionRole: null,
      nav: {
        hub: 'My Learning',
        learningPath: 'Study Path',
        subjects: 'Learning Areas',
        assignments: 'My Homework',
        quizzes: 'Subject Assessments',
        revision: 'Revision Centre',
        progress: 'Progress & Goals',
        leaderboards: 'Class Standings',
        badges: 'Achievements'
      },
      revisionTabs: [
        { key: 'daily', label: 'Daily Review' },
        { key: 'practice', label: 'Topic Practice' },
        { key: 'flashcards', label: 'Flashcards' },
        { key: 'active-recall', label: 'Active Recall' },
        { key: 'mistakes', label: 'Mistake Review' },
        { key: 'exam', label: 'Exam Practice' }
      ],
      cta: {
        startLearning: 'Begin Lesson',
        continueLearning: 'Continue Study',
        startRevision: 'Open Revision Centre',
        startChallenge: 'Start Practice',
        homeworkEmpty: 'All assigned homework is complete. Use Revision Centre to practise independently.',
        homeworkHeader: 'My Homework',
        homeworkSubtitle: 'Structured multi-step assignments, written tasks and teacher feedback.',
        homeworkPendingLabel: 'Pending Homework',
        homeworkNewLabel: 'Assigned',
        homeworkDoneLabel: 'Submitted / Marked',
        homeworkStartBtn: 'Open Homework',
        quizHeader: 'Subject Practice & Assessments',
        quizSubtitle: 'Multi-step problem-solving, comprehension and KICD Grade 5 assessments.',
        encouragementCorrect: ['Correct!', 'Well Reasoned!', 'Strong Mastery!'],
        encouragementRetry: ['Check the step-by-step explanation below to strengthen this skill.']
      }
    };
  }

  return {
    grade: cls.grade,
    gradeNumber: gNum,
    developmentalTier: 6,
    stage: cls.stage,
    ageBand: 'mature',
    experienceMode: 'scholar',
    gradeVariant: 'scholar',
    isYoungLearner: false,
    useCompanionMascot: false,
    mascotProminence: 'none',
    themeTitle: cls.themeTitle,
    companionName: null,
    companionRole: null,
    nav: {
      hub: 'Learner Hub',
      learningPath: 'My Learning',
      subjects: 'Learning Areas',
      assignments: 'Assignments',
      quizzes: 'Quizzes',
      revision: 'Revision Centre',
      progress: 'My Progress',
      leaderboards: 'Leaderboards',
      badges: 'Badges'
    },
    cta: {
      startLearning: 'Start Learning',
      continueLearning: 'Continue Learning',
      startRevision: 'Start Revision (+20 XP)',
      startChallenge: 'Launch Quiz',
      homeworkEmpty: 'No pending assignments.',
      homeworkHeader: 'Assignments & Homework Tasks',
      homeworkSubtitle: 'Teacher assigned coursework • Complete tasks to earn XP and grade mastery',
      homeworkPendingLabel: 'To Do',
      homeworkNewLabel: 'Assigned',
      homeworkDoneLabel: 'Completed',
      homeworkStartBtn: 'Open Assignment',
      quizHeader: 'Quizzes & Timed Assessments',
      quizSubtitle: 'Server-Enforced CBE Tests & Timed Challenges',
      encouragementCorrect: ['Correct!', 'Verified Answer!'],
      encouragementRetry: ['Review the explanation below to strengthen your understanding.']
    }
  };
}

function isSupportedCountry(country) {
  const c = String(country || '').trim().toLowerCase();
  return !c || c === 'kenya' || c === 'ke';
}

function validateAcademicYear(yearInput) {
  const curYear = getCurrentAcademicYear();
  const supYears = getSupportedAcademicYears();
  if (yearInput === undefined || yearInput === null || String(yearInput).trim() === '') {
    return { valid: true, academicYear: curYear };
  }
  const y = Number(String(yearInput).trim());
  if (!Number.isInteger(y) || !supYears.includes(y)) {
    return {
      valid: false,
      error: `Academic year "${yearInput}" is not currently supported. Supported academic year(s): ${supYears.join(', ')}.`
    };
  }
  return { valid: true, academicYear: y };
}

/**
 * Validates and normalizes Kenyan mobile phone numbers:
 * Accepts +2547XXXXXXXX, +2541XXXXXXXX, 2547XXXXXXXX, 07XXXXXXXX, 01XXXXXXXX (spaces/dashes allowed).
 */
function validateKenyanPhone(phoneInput, { required = false } = {}) {
  const raw = String(phoneInput || '').trim();
  if (!raw) {
    return required
      ? { valid: false, error: 'A Kenyan phone number is required (e.g. 0712 345 678 or +254 712 345 678).' }
      : { valid: true, normalized: null };
  }
  const cleaned = raw.replace(/[\s\-()]/g, '');
  let normalized = null;
  if (/^\+254([17]\d{8})$/.test(cleaned)) {
    normalized = cleaned;
  } else if (/^254([17]\d{8})$/.test(cleaned)) {
    normalized = '+' + cleaned;
  } else if (/^0([17]\d{8})$/.test(cleaned)) {
    normalized = '+254' + cleaned.slice(1);
  } else {
    return {
      valid: false,
      error: 'Please enter a valid Kenyan mobile phone number (e.g. 0712 345 678, 0112 345 678, or +254 712 345 678).'
    };
  }
  return { valid: true, normalized };
}

function getPlanById(planId) {
  return PLANS[planId] || PLANS.independent_learning;
}

/**
 * Resolves the authoritative plan configuration for a given database account role & context.
 */
function getPlanForAccount({ role, planId = null, connectedToSchool = false } = {}) {
  const r = String(role || '').trim().toLowerCase();
  if (r === 'teacher') return PLANS.teacher_free;
  if (r === 'school_admin' || r === 'headteacher' || r === 'admin') return PLANS.headteacher_free;
  if (r === 'parent') return PLANS.parent;
  if (r === 'independent' || r === 'independent_learner' || planId === 'independent_learning') return PLANS.independent_learning;
  if (r === 'student' && (connectedToSchool || planId === 'school')) return PLANS.school;
  if (r === 'student' || planId === 'student' || planId === 'myro-student') return PLANS.student;
  return PLANS[planId] || PLANS.student;
}

function getPublicPlatformConfig() {
  const ay = getAcademicYearSettings();
  return {
    brandName: BRAND_NAME,
    operatingLocations: OPERATING_LOCATIONS,
    market: DEFAULT_COUNTRY,
    defaultCountry: DEFAULT_COUNTRY,
    supportedCountries: SUPPORTED_COUNTRIES,
    defaultTimeZone: DEFAULT_TIMEZONE,
    officialEmail: OFFICIAL_EMAIL,
    currency: CURRENCY_CONFIG,
    schoolCurrency: SCHOOL_CURRENCY_CONFIG,
    schoolPackages: SCHOOL_PACKAGES_ORDERED,
    schoolPackagesByTier: SCHOOL_SUBSCRIPTION_PACKAGES,
    currentAcademicYear: ay.currentAcademicYear,
    supportedAcademicYears: ay.supportedAcademicYears,
    currentTerm: ay.currentTerm,
    academicYearConfigSource: ay.configSource,
    supportedGrades: SUPPORTED_GRADES,
    gradeClassifications: GRADE_CLASSIFICATIONS,
    seniorPathways: SENIOR_PATHWAYS,
    legalVersions: LEGAL_VERSIONS,
    paymentProviderConfigured: PAYMENT_GATEWAY_CONFIG.paymentProviderConfigured,
    autoBillingActive: PAYMENT_GATEWAY_CONFIG.autoBillingActive,
    trialDays: TRIAL_DAYS,
    trialHours: TRIAL_HOURS,
    trialDurationMs: TRIAL_DURATION_MS,
    plans: PLANS,
    subscriptionStates: SUBSCRIPTION_STATES
  };
}

const exportedConfig = {
  TRIAL_DAYS,
  TRIAL_HOURS,
  TRIAL_DURATION_MS,
  get CURRENT_ACADEMIC_YEAR() { return getCurrentAcademicYear(); },
  get SUPPORTED_ACADEMIC_YEARS() { return getSupportedAcademicYears(); },
  getCurrentAcademicYear,
  getSupportedAcademicYears,
  getAcademicYearSettings,
  updateAcademicYearSettings,
  BRAND_NAME,
  OPERATING_LOCATIONS,
  DEFAULT_COUNTRY,
  SUPPORTED_COUNTRIES,
  DEFAULT_TIMEZONE,
  OFFICIAL_EMAIL,
  POCHI_LA_BIASHARA_CONFIG,
  CURRENCY_CONFIG,
  SCHOOL_CURRENCY_CONFIG,
  SCHOOL_SUBSCRIPTION_PACKAGES,
  SCHOOL_PACKAGES_ORDERED,
  formatUsd,
  formatKsh,
  calculateSchoolPackage,
  formatPlanPrice,
  LEGAL_VERSIONS,
  SUBSCRIPTION_STATES,
  PAYMENT_GATEWAY_CONFIG,
  PLANS,
  SUPPORTED_GRADES,
  GRADE_CLASSIFICATIONS,
  getGradeClassification,
  getGradeExperienceProfile,
  SENIOR_PATHWAYS,
  isSupportedCountry,
  validateAcademicYear,
  validateKenyanPhone,
  getPlanById,
  getPlanForAccount,
  getPublicPlatformConfig
};

module.exports = exportedConfig;
