// pricing_config.js
// Single authoritative pricing catalogue derived from platform_config.js
// - Official School Subscriptions: Kenyan Shillings (KSh) per academic term (3-day shared school trial)
// - Independent Learner Subscriptions: USD ($) monthly (separate billing, 3-day trial)

const platformConfig = require('./platform_config');

module.exports = {
  primaryCurrency: platformConfig.CURRENCY_CONFIG.code,
  primaryCurrencySymbol: platformConfig.CURRENCY_CONFIG.symbol,
  secondaryCurrency: platformConfig.SCHOOL_CURRENCY_CONFIG.code,
  secondaryCurrencySymbol: platformConfig.SCHOOL_CURRENCY_CONFIG.symbol,
  schoolCurrency: platformConfig.SCHOOL_CURRENCY_CONFIG.code,
  schoolCurrencySymbol: platformConfig.SCHOOL_CURRENCY_CONFIG.symbol,
  schoolPackages: platformConfig.SCHOOL_PACKAGES_ORDERED,
  schoolPackagesByTier: platformConfig.SCHOOL_SUBSCRIPTION_PACKAGES,
  calculateSchoolPackage: platformConfig.calculateSchoolPackage,
  formatKsh: platformConfig.formatKsh,
  taxPolicy: 'School subscriptions are billed per academic term in Kenyan Shillings (KSh) based on purchased student capacity. Independent Learner subscriptions remain billed separately in USD ($). No hidden fees.',
  parentAccessPolicy: 'Parent / Guardian Portal access is Free for all parents and guardians to link and observe their child\'s verified learning progress.',
  plans: {
    student: {
      id: 'myro-student',
      name: platformConfig.PLANS.student.name,
      subtitle: 'Free Student Account — Covered by Your School Subscription',
      targetAudience: 'Students at registered Torch Grab schools create free accounts and join classes using teacher class connection codes. Access is fully covered under the school\'s subscription at no separate student charge.',
      priceMonthlyUSD: 0,
      priceFormattedUSD: 'Free',
      priceFormatted: 'Free (Covered by School Subscription)',
      billingInterval: 'none',
      covers: platformConfig.PLANS.student.covers,
      taxNote: 'No separate charge for school students — covered by your school\'s Torch Grab subscription',
      features: [
        'Free personal student account and learning dashboard',
        'Join multiple classes and subjects within your school using teacher class codes',
        'Consumes only 1 school student place regardless of how many subjects you join at your school',
        'Access to Kenyan CBC learning areas, revision modules and practice assessments',
        'Teacher-assigned homework, quizzes, rubric marks and personalised feedback',
        'Progress tracking, revision streaks and performance insights',
        'Free Parent / Guardian Portal access for guardians to observe learning progress'
      ],
      aiIncluded: false,
      limitations: [
        'Requires a valid teacher class connection code from a registered Torch Grab school',
        'Torch Grab Socratic AI Study Copilot is reserved for Independent Learning accounts'
      ],
      ctaText: 'Create Free Student Account',
      ctaUrl: '/login-select'
    },
    independent_learning: {
      id: 'myro-independent',
      name: platformConfig.PLANS.independent_learning.name,
      subtitle: 'Complete Independent Learning for Home Revision & Self-Study',
      targetAudience: 'Designed for individual learners who are studying independently at home. Learners can revise daily, practise different subjects, receive independent learning activities and use the Torch Grab Socratic AI Study Copilot.',
      priceMonthlyUSD: platformConfig.PLANS.independent_learning.amountUsd,
      priceFormattedUSD: platformConfig.PLANS.independent_learning.priceUsdFormatted,
      priceFormatted: platformConfig.PLANS.independent_learning.priceFormatted,
      billingInterval: 'month',
      covers: platformConfig.PLANS.independent_learning.covers,
      taxNote: 'Billed monthly in USD ($) — completely separate from school subscriptions',
      features: [
        'Everything included in Torch Grab Student, adapted for independent home study',
        'Daily revision activities and subject-based practice questions across Kenyan CBC',
        'Independent study across all available subjects and learning areas',
        'Access to the Torch Grab Socratic AI Study Copilot for educational questions and explanations in English and Kiswahili',
        'Personalised learning progress, competency analytics and diagnostic tracking',
        'Revision history, habit streaks, XP rewards and learning insights',
        'A dedicated parent account linked to the learner at no additional fee',
        'A parent dashboard to monitor learning activity, study minutes and progress',
        'Parent-friendly progress reports and learning summaries',
        'Independent learning without requiring a school invitation or teacher code'
      ],
      aiIncluded: true,
      limitations: [
        'AI assistance is subject to daily educational usage limits (50 daily questions)',
        'Covers one learner and one linked parent account'
      ],
      ctaText: 'Start 3-Day Independent Trial',
      ctaUrl: '/trial?plan=independent'
    },
    teacher: {
      id: 'myro-teacher',
      name: 'Torch Grab Teacher',
      subtitle: 'Educator Portal — Connect to Your School via Head Teacher Code',
      targetAudience: 'Designed for Kenyan classroom teachers and subject specialists. Teachers create a free account, connect to their school using the Head Teacher\'s school connection code, and manage multiple classes and subjects once approved.',
      priceMonthlyUSD: 0,
      priceFormattedUSD: 'Free',
      priceFormatted: 'Included with School Subscription',
      billingInterval: 'none',
      covers: 'Educator Portal, Multi-Class & Subject Management, CBC Assessments & Marking',
      taxNote: 'No personal teacher fee — covered by your school\'s Torch Grab subscription once connected and approved',
      features: [
        'Free teacher account with secure Head Teacher approval workflow',
        'Create and manage multiple independent classes across different subjects and grades',
        'Generate, regenerate and revoke unique student class connection codes',
        'CBC homework and quiz generation across Grades 1–12',
        'Automated and manual rubric marking with personalised feedback',
        'Class attendance, competency analytics and student progress oversight'
      ],
      aiIncluded: false,
      limitations: [
        'School management, class creation and student enrolment require active Head Teacher approval'
      ],
      ctaText: 'Create Teacher Account',
      ctaUrl: '/teacher-register'
    },
    headteacher: {
      id: 'myro-school-subscription',
      name: 'Torch Grab School Subscription',
      subtitle: 'Whole-School Registration, Faculty Oversight & Shared Student Capacity (Grades 1–12)',
      targetAudience: 'Designed for Kenyan school Head Teachers and principals. Enter your required student capacity and Torch Grab automatically assigns your official academic-term package in KSh, starting with a shared 3-day free school trial.',
      priceMonthlyUSD: 0,
      priceKshMin: platformConfig.SCHOOL_SUBSCRIPTION_PACKAGES.starter.priceKsh,
      priceKshMax: platformConfig.SCHOOL_SUBSCRIPTION_PACKAGES.premium.priceKsh,
      currency: 'KES',
      currencySymbol: 'KSh',
      priceFormatted: 'From KSh 3,600 / academic term',
      billingInterval: 'term',
      covers: 'Head Teacher Portal, Unique School Code, Approved Teachers & Purchased Student Capacity',
      taxNote: 'Billed per academic term in Kenyan Shillings (KSh). Starts with a shared 3-day free school trial. No per-student charges.',
      packages: platformConfig.SCHOOL_PACKAGES_ORDERED,
      features: [
        'Official school registration with automatic capacity-based KSh package calculation',
        'Shared 3-day free school trial covering your entire school (Head Teacher, teachers and students)',
        'Secure Head Teacher school connection code with view, copy, regenerate and revoke controls',
        'Teacher request approval, rejection and immediate school access revocation',
        'Centralised school student capacity shared across all teachers, classes and subjects',
        'Multi-subject enrolment without double-counting student places',
        'KNEC formative rubric broadsheets, subscription management and payment history'
      ],
      aiIncluded: false,
      limitations: [
        'Active student enrolments are strictly bounded by the school\'s purchased student capacity'
      ],
      ctaText: 'Register Your School',
      ctaUrl: '/headteacher-register'
    },
    parent: {
      id: 'myro-parent',
      name: 'Torch Grab Parent / Guardian',
      subtitle: 'Free Guardian Oversight Portal',
      targetAudience: 'Free for all parents and guardians to link securely to their child\'s account and follow verified academic progress, attendance, study habits and teacher feedback.',
      priceMonthlyUSD: 0,
      priceFormattedUSD: 'Free',
      priceFormatted: 'Free',
      billingInterval: 'none',
      covers: 'Linked Child Progress, Reports & Teacher Feedback (Free)',
      taxNote: '100% Free — no payment details required',
      features: [
        'Free Parent / Guardian account with secure child linking code',
        'Real-time visibility into marked assignments, quizzes and teacher feedback',
        'Study minutes, streaks and CBC competency summaries',
        'Downloadable progress reports and direct teacher communication'
      ],
      aiIncluded: false,
      limitations: [],
      ctaText: 'Create Free Parent Account',
      ctaUrl: '/login-select'
    }
  }
};
