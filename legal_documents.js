// =============================================================================
// TORCH GRAB LEGAL DOCUMENTS RENDERER — KENYA DATA PROTECTION ACT, 2019 ALIGNED
// Serves clear, accurate, Kenya-first Privacy Policy, Terms & Conditions,
// School & Teacher Terms, Subscription Disclosures, Acceptable Use, Cookie Notice,
// and Honest Technical Infrastructure / Sub-Processor Disclosures.
// =============================================================================

const platformConfig = require('./platform_config');

function renderLegalShell({ title, subtitle, version, bodyHtml }) {
  const year = new Date().getFullYear();
  const brand = platformConfig.BRAND_NAME || 'Torch Grab';
  const email = platformConfig.OFFICIAL_EMAIL || 'torchgrabservice@gmail.com';
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <title>${title} — ${brand}</title>
  <link rel="icon" type="image/png" href="/assets/images/torch-grab-favicon.png" />
  <link rel="shortcut icon" href="/favicon.ico" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <style>
    * { box-sizing: border-box; }
    html, body { max-width: 100%; overflow-x: clip; }
    body { margin: 0; font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; background: #F8F9F7; color: #1e293b; line-height: 1.65; overflow-wrap: anywhere; }
    header { background: linear-gradient(135deg, #10243A 0%, #0D756F 100%); color: #ffffff; padding: 24px max(16px, env(safe-area-inset-left)); }
    .wrap { max-width: 920px; margin: 0 auto; width: 100%; }
    .top-nav { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px 16px; margin-bottom: 18px; }
    .brand { display: inline-flex; align-items: center; gap: 10px; font-size: 20px; font-weight: 800; letter-spacing: -0.03em; color: #ffffff; text-decoration: none; }
    .brand-badge { display: inline-flex; align-items: center; justify-content: center; background: #ffffff; border-radius: 10px; padding: 4px 5px; box-shadow: 0 2px 8px rgba(7,23,43,0.28); }
    .brand-badge img { height: 28px; width: auto; display: block; object-fit: contain; }
    .nav-links { display: flex; flex-wrap: wrap; gap: 8px 16px; }
    .nav-links a { color: #ccfbf1; text-decoration: none; font-size: 13px; font-weight: 600; min-height: 36px; display: inline-flex; align-items: center; }
    .nav-links a:hover { color: #ffffff; text-decoration: underline; }
    .badge { display: inline-block; background: rgba(255,255,255,0.16); color: #ccfbf1; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.7px; padding: 4px 10px; border-radius: 999px; }
    h1 { margin: 10px 0 6px 0; font-size: clamp(22px, 5vw, 30px); font-weight: 800; line-height: 1.2; letter-spacing: -0.02em; }
    .subtitle { margin: 0; color: #e2e8f0; font-size: 14px; max-width: 740px; }
    main { padding: 24px max(14px, env(safe-area-inset-left)) 56px max(14px, env(safe-area-inset-left)); }
    .card { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 18px; padding: clamp(18px, 4vw, 34px); box-shadow: 0 2px 12px rgba(16,36,58,0.05); }
    h2 { color: #10243A; font-size: 19px; margin: 30px 0 10px 0; padding-bottom: 6px; border-bottom: 1px solid #e2e8f0; letter-spacing: -0.015em; }
    h2:first-child { margin-top: 0; }
    h3 { color: #0D756F; font-size: 15px; margin: 18px 0 6px 0; }
    p, li { font-size: 14px; color: #334155; }
    code { font-size: 12.5px; background: #f1f5f9; padding: 1px 5px; border-radius: 4px; word-break: break-word; }
    ul { padding-left: 20px; }
    li { margin-bottom: 6px; }
    .notice { background: #f0fdfa; border-left: 4px solid #128F88; padding: 14px 16px; border-radius: 0 10px 10px 0; margin: 16px 0; font-size: 13px; color: #115e59; }
    .warning { background: #fffbeb; border-left: 4px solid #d97706; padding: 14px 16px; border-radius: 0 10px 10px 0; margin: 16px 0; font-size: 13px; color: #92400e; }
    .grid-2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 14px; margin: 14px 0; }
    .box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 14px 16px; font-size: 13px; }
    .box strong { color: #10243A; }
    .table-wrap { width: 100%; overflow-x: auto; -webkit-overflow-scrolling: touch; margin: 14px 0; border-radius: 10px; border: 1px solid #e2e8f0; }
    table { width: 100%; min-width: 540px; border-collapse: collapse; margin: 0; font-size: 13px; }
    th, td { text-align: left; padding: 10px 12px; border-bottom: 1px solid #e2e8f0; border-right: 1px solid #e2e8f0; vertical-align: top; }
    th:last-child, td:last-child { border-right: none; }
    tr:last-child td { border-bottom: none; }
    th { background: #f1f5f9; color: #0f172a; font-weight: 700; }
    footer { text-align: center; padding: 24px 16px calc(24px + env(safe-area-inset-bottom)); font-size: 12px; color: #64748b; border-top: 1px solid #e2e8f0; background: #ffffff; }
    footer a { color: #0D756F; text-decoration: none; font-weight: 600; }
    footer a:hover { text-decoration: underline; }
  </style>
</head>
<body>
  <header>
    <div class="wrap">
      <div class="top-nav">
        <a class="brand" href="/">
          <span class="brand-badge"><img src="/assets/images/torch-grab-symbol.png" alt="${brand}" /></span>
          <span>${brand}</span>
        </a>
        <div class="nav-links">
          <a href="/">Home</a>
          <a href="/pricing">Pricing</a>
          <a href="/privacy">Privacy Policy</a>
          <a href="/terms">Terms &amp; Policies</a>
          <a href="/login">Sign In</a>
        </div>
      </div>
      <span class="badge">Version ${version} &bull; Effective ${platformConfig.LEGAL_VERSIONS.effectiveDate} &bull; Republic of Kenya</span>
      <h1>${title}</h1>
      <p class="subtitle">${subtitle}</p>
    </div>
  </header>
  <main>
    <div class="wrap">
      <div class="card">
        ${bodyHtml}
      </div>
    </div>
  </main>
  <footer>
    <div class="wrap">
      <p>&copy; ${year} ${brand} &bull; Kenyan CBC Education &amp; School Management Platform &bull; Contact: <a href="mailto:${email}">${email}</a></p>
      <p><a href="/privacy">Privacy Policy (Kenya DPA 2019)</a> &bull; <a href="/terms">Terms, Subscriptions, Acceptable Use &amp; Cookies</a></p>
    </div>
  </footer>
</body>
</html>`;
}

function renderPrivacyPolicyHtml() {
  const planIndep = platformConfig.PLANS.independent_learning;
  const email = platformConfig.OFFICIAL_EMAIL || 'torchgrabservice@gmail.com';
  return renderLegalShell({
    title: 'Torch Grab Privacy Policy',
    subtitle: 'Transparent personal data and children\'s educational privacy practices aligned with the Kenya Data Protection Act, 2019 (Act No. 24 of 2019) and ODPC guidance.',
    version: platformConfig.LEGAL_VERSIONS.privacyPolicy,
    bodyHtml: `
      <div class="notice">
        <strong>Plain-Language Summary:</strong> Torch Grab is designed for Kenyan Competency-Based Curriculum (CBC) schools, teachers, learners (Grades 1–12), independent learners, and parents/guardians. We collect only the personal and academic records needed to authenticate accounts, run classrooms and streams, record marks and report cards, power teacher lesson planning, schemes of work, and track books, and share authorised progress with parents. We do not sell personal data, do not run third-party advertising trackers, and do not collect or store payment card numbers or M-Pesa PINs.
      </div>

      <h2>1. Platform Operator, Scope &amp; Data Protection Roles</h2>
      <p><strong>Torch Grab</strong> operates as an education management and CBC digital learning platform primarily serving schools, educators, learners, and families across the <strong>Republic of Kenya</strong>.</p>
      <div class="grid-2">
        <div class="box">
          <strong>Platform Contact &amp; Privacy Desk</strong><br />
          Brand: Torch Grab<br />
          Primary Operating Jurisdiction: Republic of Kenya<br />
          Official Privacy &amp; Support Email: <a href="mailto:${email}">${email}</a>
        </div>
        <div class="box">
          <strong>Data Controller &amp; Data Processor Roles (KDPA 2019)</strong><br />
          Where a Kenyan school enrols students, manages custom streams, invites teachers, and records examinations or report cards, the participating <strong>School</strong> acts as the primary institutional <strong>Data Controller</strong> for school education records and Torch Grab acts as a <strong>Data Processor</strong> operating on the school's instructions (while remaining controller for platform security logs). For Independent Learners and direct account holders, Torch Grab acts as the <strong>Data Controller</strong>.
        </div>
      </div>
      <div class="warning">
        <strong>Kenyan Legal &amp; ODPC Registration Confirmation Notice:</strong> This policy accurately describes the technical behaviour of the Torch Grab platform. No Kenyan corporate registration number, registered physical street address, or Office of the Data Protection Commissioner (ODPC) registration certificate number is asserted until formally registered and confirmed. Before wide commercial school deployment in Kenya, qualified Kenyan legal counsel must confirm corporate entity particulars, ODPC Data Controller/Processor registration status under Section 18 of the Data Protection Act, 2019, and executed School Data Processing Agreements (DPAs).
      </div>

      <h2>2. Kenyan Legal &amp; Regulatory Framework</h2>
      <p>Torch Grab structures its data protection controls around the laws and regulatory guidance of the Republic of Kenya:</p>
      <ul>
        <li><strong>Kenya Data Protection Act, 2019 (Act No. 24 of 2019 — "KDPA"):</strong> Lawful, fair, and transparent processing (Section 25), data minimisation, accuracy, storage limitation, security safeguards (Section 41), and data subject rights (Section 26).</li>
        <li><strong>Data Protection (General) Regulations, 2021 &amp; Registration of Data Controllers and Data Processors Regulations, 2021:</strong> Operational obligations for consent verification, data subject access requests, breach reporting timelines, and institutional transparency.</li>
        <li><strong>Protection of Children's Data (KDPA Section 33):</strong> Special care, age-appropriate access controls, institutional/parental authorisation requirements, and strict prohibition against commercial profiling of minors.</li>
        <li><strong>Office of the Data Protection Commissioner (ODPC) Guidance Notes:</strong> Sector guidance applicable to education institutions, digital learning platforms, and cross-border service infrastructure.</li>
      </ul>

      <h2>3. Personal &amp; Academic Information We Collect</h2>
      <div class="table-wrap">
      <table>
        <thead>
          <tr><th>Category</th><th>Exact Data Recorded by Torch Grab</th><th>Purpose</th></tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Account Identity &amp; Credentials</strong></td>
            <td>First name, last name, display name, unique username, unique email address, optional Kenyan phone number, user role, and salted cryptographic password hash (<code>scrypt</code> — plaintext passwords are never stored).</td>
            <td>Authenticating users securely, preventing impersonation, password recovery, and role-based access control.</td>
          </tr>
          <tr>
            <td><strong>School, Stream &amp; Staff Administration</strong></td>
            <td>School name, county, school category, optional KNEC/MOE centre code, purchased student capacity, custom school streams, Head Teacher school connection codes, single-use teacher invitation records (stored as SHA-256 token hashes), teacher subjects/grades, and approval/revocation logs.</td>
            <td>Managing school structure, custom streams, teacher onboarding invitations, and central school subscription capacity.</td>
          </tr>
          <tr>
            <td><strong>Student Academic &amp; Enrolment Records</strong></td>
            <td>CBC Grade (Grades 1–12), Senior School Pathway (Grades 10–12), admission number, class and custom stream placements, examination marks, approval/amendment audit trails, generated PDF report cards, homework submissions, quiz scores, competency levels, XP, and deduplicated active study sessions.</td>
            <td>Delivering CBC learning, grading examinations accurately, publishing approved report cards, and tracking historical student performance across terms and years.</td>
          </tr>
          <tr>
            <td><strong>Teacher Planning &amp; Classroom Records</strong></td>
            <td>Digital CBC lesson plans (strands, sub-strands, outcomes, resources), schemes of work with teacher-confirmed syllabus coverage, and digital teacher track books with immutable edit audit trails.</td>
            <td>Supporting teachers' classroom preparation, syllabus coverage tracking, and verifiable teaching records within their school.</td>
          </tr>
          <tr>
            <td><strong>Parent / Guardian Access</strong></td>
            <td>Parent name, email, username, password hash, and revocable parent-child linking records.</td>
            <td>Providing read-only access to a linked child's published academic results, report cards, and learning progress.</td>
          </tr>
          <tr>
            <td><strong>Security &amp; Verification Records</strong></td>
            <td>Salted SHA-256 hashes of single-use verification, reset, and invitation tokens, signed session tokens, rate-limit counters, audit logs, and accepted policy versions.</td>
            <td>Preventing brute-force attacks, securing single-use links, and maintaining institutional accountability.</td>
          </tr>
        </tbody>
      </table>
      </div>

      <h2>4. Lawful Bases Under Section 30 of the Kenya Data Protection Act, 2019</h2>
      <ul>
        <li><strong>Performance of a Contract (Section 30(1)(b)):</strong> Operating school subscriptions, shared 3-day trials, teacher workspaces, learner accounts, examinations, and report cards.</li>
        <li><strong>Consent &amp; School / Parental Authorisation (Section 30(1)(a) &amp; Section 33):</strong> Obtaining guardian or authorised school consent for learners under 18 and for voluntary parent-child account linking.</li>
        <li><strong>Legitimate Interests (Section 30(1)(b)(vii)):</strong> Protecting platform security, stopping cross-school unauthorised access, preventing duplicate or fraudulent registrations, and preserving academic audit trails — always overridden where a child's privacy rights require protection.</li>
        <li><strong>Legal Obligation (Section 30(1)(b)(ii)):</strong> Complying with statutory accounting, tax, or lawful regulatory requirements in Kenya.</li>
      </ul>

      <h2>5. Safeguarding Children's &amp; Students' Educational Data</h2>
      <ul>
        <li><strong>School Responsibilities:</strong> Schools and Head Teachers enrolling learners under a school subscription are responsible for maintaining appropriate parental/guardian notification and institutional authority, issuing teacher invitations only to authorised staff, and promptly removing departed staff or transferred learners.</li>
        <li><strong>Parent / Guardian Responsibilities:</strong> Parents and guardians supervise minor independent learners, manage consent for learners under 18, and may view or revoke linked child access at any time.</li>
        <li><strong>Torch Grab Technical Protections:</strong> Strict server-side role-based access control (RBAC), school-by-school database isolation, private-by-default student profiles (never indexed by search engines), zero third-party behavioural advertising, and zero sale of learner data.</li>
      </ul>

      <h2>6. Technical Infrastructure, Service Providers &amp; Data-Location Honesty</h2>
      <p>In keeping with transparency under the Kenya Data Protection Act, 2019 (including Sections 48–49 regarding cross-border transfers where external cloud or communications services are used), below is an accurate disclosure of the infrastructure components that may process platform data depending on deployment configuration:</p>
      <div class="table-wrap">
      <table>
        <thead>
          <tr><th>Infrastructure Component</th><th>Current Technical Implementation</th><th>Data Processed &amp; Location Note</th></tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Application Server &amp; Database</strong></td>
            <td>Node.js server with transactional SQLite (WAL mode) and structured JSON persistence.</td>
            <td>Stores school, teacher, student, examination, report card, stream, and planning records on the configured host server. <em>We do not claim exclusive physical storage inside Kenya unless a dedicated Kenyan/regional host is formally provisioned and verified.</em></td>
          </tr>
          <tr>
            <td><strong>Transactional Email Delivery</strong></td>
            <td>Authenticated SMTP STARTTLS (currently configured for Gmail SMTP via Google LLC when live email is enabled; suppressed in local testing mode).</td>
            <td>Recipient email address, display name, and essential account notifications (verification codes, password resets, teacher invitations, published result alerts). Google mail servers operate globally under TLS encryption in transit.</td>
          </tr>
          <tr>
            <td><strong>Optional AI Learning Assistance</strong></td>
            <td>External AI APIs (only if explicitly enabled via administrator environment keys; disabled by default when unconfigured).</td>
            <td>Strictly minimised curriculum/lesson prompt context; student credentials and raw administrative tables are never sent to AI models.</td>
          </tr>
          <tr>
            <td><strong>Payment Gateways (Future)</strong></td>
            <td>Not yet active for live collection during the current testing/trial phase.</td>
            <td>Once M-Pesa / regulated card processors are enabled, payment credentials will be handled directly by the regulated provider; Torch Grab will store only verified transaction references and receipts.</td>
          </tr>
        </tbody>
      </table>
      </div>
      <p>Whenever personal data is transmitted to infrastructure providers outside Kenya, Torch Grab minimises payloads, enforces TLS encryption in transit, and applies contractual and technical safeguards aligned with <strong>Sections 48–49 of the Kenya Data Protection Act, 2019</strong>.</p>

      <h2>7. Security Safeguards &amp; Data Retention</h2>
      <ul>
        <li><strong>Security Measures (KDPA Section 41):</strong> Salted <code>scrypt</code> password hashing, SHA-256 hashing of single-use verification, password-reset, and teacher-invitation tokens, HMAC-SHA256 signed <code>HttpOnly</code> cookies, server-side rate limiting, strict cross-school isolation, and immutable audit trails for examination amendments and track book edits.</li>
        <li><strong>Retention:</strong>
          <ul>
            <li>Expired unverified registrations and expired single-use tokens are invalidated automatically.</li>
            <li>Active school academic records, report cards, and historical exam records are preserved while the school maintains its account so learner histories remain accurate across grades and terms.</li>
            <li>Removing a teacher or student from a school revokes active access immediately without erasing historical academic records.</li>
            <li>Verified deletion/erasure requests are processed promptly subject to statutory and school-record obligations.</li>
          </ul>
        </li>
      </ul>

      <h2>8. Cookies &amp; Browser Storage</h2>
      <p>Torch Grab uses only <strong>strictly necessary</strong> authentication session cookies (<code>HttpOnly</code>, <code>SameSite=Lax</code>) and essential browser <code>localStorage</code> state (portal view preferences and session tokens) required to operate the platform securely. We do not use advertising or cross-site tracking cookies.</p>

      <h2>9. Your Rights Under the Kenya Data Protection Act, 2019 (Section 26)</h2>
      <p>Every user (and parents/guardians acting on behalf of minors) has the right under Kenyan law to:</p>
      <ul>
        <li><strong>Be informed</strong> clearly of the use to which personal data is put.</li>
        <li><strong>Access</strong> personal data held in Torch Grab records.</li>
        <li><strong>Object</strong> to the processing of all or part of their personal data where lawful grounds apply.</li>
        <li><strong>Correction</strong> of false, inaccurate, or misleading personal data.</li>
        <li><strong>Deletion / Erasure</strong> of false, misleading, or no-longer-needed personal data.</li>
        <li><strong>Data Portability</strong> and withdrawal of consent where processing relies on consent.</li>
      </ul>
      <p>To exercise any right, email <a href="mailto:${email}"><strong>${email}</strong></a> with your registered username, school name (if applicable), and request details. For school-managed student accounts, we may coordinate identity and authority verification with the school's Head Teacher or verified guardian. We respond within the statutory timeframes set under the KDPA and Data Protection (General) Regulations, 2021 (within 7–14 days depending on request type).</p>

      <h2>10. Contact &amp; Lodging a Complaint with the ODPC (Kenya)</h2>
      <p>Please contact Torch Grab first at <a href="mailto:${email}"><strong>${email}</strong></a> so we can resolve any privacy concern quickly. If you are dissatisfied with our response, you have the right to lodge a complaint with Kenya's data protection regulator:</p>
      <div class="box">
        <strong>Office of the Data Protection Commissioner (ODPC) — Republic of Kenya</strong><br />
        Britam Tower, 13th Floor, Hospital Road, Upper Hill, P.O. Box 30920-00100, Nairobi, Kenya<br />
        Complaints Email: <a href="mailto:complaints@odpc.go.ke">complaints@odpc.go.ke</a> &bull; General: <a href="mailto:info@odpc.go.ke">info@odpc.go.ke</a><br />
        Website: <a href="https://www.odpc.go.ke" target="_blank" rel="noopener">www.odpc.go.ke</a>
      </div>
    `
  });
}

function renderTermsAndPoliciesHtml() {
  const indep = platformConfig.PLANS.independent_learning;
  const email = platformConfig.OFFICIAL_EMAIL || 'torchgrabservice@gmail.com';
  return renderLegalShell({
    title: 'Torch Grab Terms of Service, Subscriptions & Acceptable Use',
    subtitle: 'Clear operational terms governing Kenyan school accounts, KSh academic-term subscriptions, teacher onboarding, student records, and separate Independent Learner plans.',
    version: platformConfig.LEGAL_VERSIONS.termsOfService,
    bodyHtml: `
      <h2>1. Scope &amp; Kenyan Educational Context</h2>
      <ul>
        <li><strong>Platform Operator:</strong> These Terms govern access to and use of the <strong>Torch Grab</strong> education management and learning platform. Enquiries and formal notices may be sent to <a href="mailto:${email}">${email}</a>.</li>
        <li><strong>Curriculum Scope:</strong> Torch Grab supports the Kenyan Competency-Based Curriculum (CBC / CBE) across Grades 1–12 (Lower Primary, Upper Primary, Junior School, and Senior School pathways; Academic Year ${platformConfig.CURRENT_ACADEMIC_YEAR}).</li>
        <li><strong>Time Standard:</strong> Server records are timestamped in UTC and displayed in <strong>East Africa Time (Africa/Nairobi, EAT)</strong> for Kenyan school operations.</li>
        <li><strong>Kenyan Consumer &amp; Contract Context:</strong> These Terms are drafted to align with transparent disclosure principles under Kenyan contract law and the Kenyan Consumer Protection Act (Cap. 501).</li>
      </ul>

      <h2>2. Official School Subscriptions (KSh) &amp; Independent Learner Plans (USD)</h2>
      <div class="notice">
        <strong>Honest Billing &amp; Trial Disclosure:</strong> Live automated payment collection is not yet activated on this server instance. No bank card numbers or M-Pesa PINs are requested during the ${platformConfig.TRIAL_DAYS}-day free trial, and <strong>no automatic billing occurs</strong> when a trial expires. Paid activation occurs only after verified server-side payment confirmation once payment gateways are formally enabled.
      </div>
      <ul>
        <li><strong>Official School Subscription Packages (Kenyan Shillings — KSh per Academic Term):</strong>
          <ul>
            ${(platformConfig.SCHOOL_PACKAGES_ORDERED || []).map(pkg => `<li><strong>${pkg.name} (${pkg.capacityRangeLabel}):</strong> ${pkg.priceFormatted} per academic term</li>`).join('\n            ')}
          </ul>
          <p style="margin:6px 0 0;">Each registered school receives one shared <strong>${platformConfig.TRIAL_DAYS}-day free school trial</strong>. Package tiers and KSh amounts are calculated authoritatively on the server from purchased student capacity. Enrolled school students, approved teachers, and linked parents are covered under the school's subscription with zero separate student billing.</p>
        </li>
        <li><strong>Separate Independent Learner Subscription (USD):</strong>
          <ul>
            <li><strong>${indep.name}:</strong> ${indep.priceFormatted} (${indep.billingFrequency} — ${indep.covers}). Independent Learner billing remains strictly separate from Kenyan school KSh billing and includes its own ${platformConfig.TRIAL_DAYS}-day trial.</li>
          </ul>
        </li>
      </ul>

      <h2>3. School Administration, Custom Streams &amp; Teacher Onboarding</h2>
      <ul>
        <li><strong>Head Teacher / School Administrator Authority:</strong> Registering a school confirms institutional authorisation to configure school details, create and manage school-defined classes and custom streams, enrol learners within purchased capacity, generate single-use teacher onboarding invitations, approve or decline teacher connection requests, and approve official examination results and report cards.</li>
        <li><strong>Teacher Access &amp; Least Privilege:</strong> Teachers onboarded via a Head Teacher invitation link or approved school connection code receive <strong>School Teacher</strong> permissions only and never inherit Head Teacher administrative privileges automatically. Approved teachers may manage assigned classes, digital lesson plans, schemes of work, digital track books, and draft examination marks.</li>
        <li><strong>Historical Integrity:</strong> Removing a teacher or transferring/removing a student revokes active access immediately while preserving historical marks, report cards, and audit logs for institutional accountability.</li>
      </ul>

      <h2>4. Examinations, Report Cards &amp; Academic Integrity</h2>
      <ul>
        <li>Schools remain solely responsible for verifying examination marks, configuring grading thresholds and term weightings in accordance with official school and Ministry of Education / KICD guidance, and authorising publication of official report cards.</li>
        <li>Published examination results cannot be silently altered by teachers; any authorised post-publication amendment is logged in the school's permanent audit trail.</li>
      </ul>

      <h2>5. Acceptable Use Policy</h2>
      <ul>
        <li>Users must not share account passwords, impersonate Head Teachers or teachers, attempt to access records belonging to another school or unauthorised learner, bypass purchased student capacity, reuse expired or revoked invitations/codes, or upload unlawful, harmful, or infringing content.</li>
        <li>Torch Grab may suspend or restrict accounts involved in security abuse, unauthorised access attempts, or safeguarding violations.</li>
      </ul>

      <h2>6. Data Protection, Cancellation, Account Recovery &amp; Cookies</h2>
      <ul>
        <li>Personal and educational data are processed in accordance with our <a href="/privacy">Privacy Policy</a>, aligned with the <strong>Kenya Data Protection Act, 2019</strong> and guidance from Kenya's <strong>Office of the Data Protection Commissioner (ODPC)</strong>.</li>
        <li>Users may reset forgotten passwords securely via <a href="/forgot-password">/forgot-password</a> (invalidating prior active sessions upon password change).</li>
        <li>Trial or subscription cancellation can be requested in Account Settings or via <a href="mailto:${email}">${email}</a> without deleting historical academic records.</li>
        <li>Torch Grab uses strictly necessary signed <code>HttpOnly</code> authentication cookies and essential local interface storage — zero advertising trackers.</li>
      </ul>

      <div class="warning">
        <strong>Kenyan Legal Review Notice:</strong> These Terms accurately reflect Torch Grab's technical architecture and Kenyan CBC school operations. Before commercial launch across Kenyan schools, qualified Kenyan legal counsel should review and finalise formal governing-law clauses (Laws of Kenya), corporate entity particulars, dispute resolution wording, and institution-specific Data Processing Agreements (DPAs).
      </div>
    `
  });
}

module.exports = {
  renderPrivacyPolicyHtml,
  renderTermsAndPoliciesHtml
};
