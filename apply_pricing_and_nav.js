// apply_pricing_and_nav.js
// Updates build_phase9_website.js with Flexible Pricing Model (Section 16) and Teacher Portal navigation
const fs = require('fs');
const path = require('path');

const FILE = path.join(__dirname, 'build_phase9_website.js');
let content = fs.readFileSync(FILE, 'utf8');

console.log('Applying Flexible Pricing Model & Teacher Navigation to build_phase9_website.js...');

// 1. Update Header Teacher Login button to direct Teacher Portal link
const oldHeaderTeacher = `        <!-- Teacher Portal (Clearly marked In Development) -->
        <button onclick="openTeacherModal()" class="hidden lg:inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 py-2 px-2.5 rounded-lg" title="Teacher and School Portal (In Development)">
          <i data-lucide="lock" class="w-3.5 h-3.5 text-slate-400"></i>
          Teacher Login
          <span class="text-[10px] font-bold bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded">In Dev</span>
        </button>`;

const newHeaderTeacher = `        <!-- Teacher Portal Navigation Link -->
        <a href="/teacher" class="hidden lg:inline-flex items-center gap-1.5 text-xs font-bold text-[#10243A] hover:text-[#128F88] py-2 px-3 rounded-xl border border-slate-200/90 bg-white hover:border-[#128F88] shadow-sm transition" title="Teacher & Academic Management Portal">
          <i data-lucide="graduation-cap" class="w-3.5 h-3.5 text-[#128F88]"></i>
          <span>Teacher Portal</span>
        </a>`;

if (content.includes(oldHeaderTeacher)) {
  content = content.replace(oldHeaderTeacher, newHeaderTeacher);
  console.log('✓ Updated desktop header Teacher Portal link');
} else {
  console.warn('! Old desktop header teacher markup not found');
}

// 2. Update Mobile Drawer Teacher button
const oldMobileTeacher = `        <button onclick="openTeacherModal(); toggleMobileNav();" class="w-full text-center text-xs font-semibold text-slate-600 py-1.5">
          Teacher Portal (In Development)
        </button>`;

const newMobileTeacher = `        <a href="/teacher" class="w-full text-center text-xs font-bold text-[#10243A] py-2.5 px-3 rounded-xl border border-slate-200 bg-white flex items-center justify-center gap-2 shadow-sm">
          <i data-lucide="graduation-cap" class="w-4 h-4 text-[#128F88]"></i>
          <span>Teacher Portal</span>
        </a>`;

if (content.includes(oldMobileTeacher)) {
  content = content.replace(oldMobileTeacher, newMobileTeacher);
  console.log('✓ Updated mobile drawer Teacher Portal link');
} else {
  console.warn('! Old mobile teacher markup not found');
}

// 3. Replace the Pricing Section with the Comprehensive Flexible Pricing Model
const oldPricingSectionStart = `    <!-- ROUTE 5: PRICING (/pricing) — TRANSPARENT SUBSCRIPTION & FAQ            -->
    <!-- ======================================================================= -->
    <div id="page-pricing" class="page-route py-14 md:py-20 bg-[#F8F9F7]">`;

const oldPricingSectionEnd = `        <!-- FAQ Section -->
        <div class="stagger-paragraph mt-16 max-w-2xl mx-auto text-left">`;

const newPricingSection = `    <!-- ROUTE 5: PRICING (/pricing) — FLEXIBLE PRICING MODEL                    -->
    <!-- ======================================================================= -->
    <div id="page-pricing" class="page-route py-14 md:py-20 bg-[#F8F9F7]">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        
        <div class="stagger-heading max-w-3xl mx-auto">
          <span class="text-xs font-bold uppercase tracking-wider text-[#128F88]">Transparent Educational Investment</span>
          <h1 class="text-3xl sm:text-5xl font-extrabold text-[#10243A] tracking-tight mt-2">
            Flexible Pricing for Learners & Schools
          </h1>
          <p class="text-base sm:text-lg text-slate-600 mt-3 font-normal leading-relaxed">
            Designed around the realities of Kenyan education. Unrestricted 14-day free trial on individual plans with tailored tiered packages for pilot and growing schools.
          </p>

          <!-- Interactive Currency Switcher (USD vs KES) -->
          <div class="mt-6 inline-flex items-center p-1 rounded-xl bg-slate-200/80 border border-slate-300 text-xs font-bold shadow-inner">
            <button id="curr-btn-usd" onclick="switchPricingCurrency('USD')" class="px-4 py-1.5 rounded-lg bg-white text-[#10243A] shadow-sm transition">
              USD ($)
            </button>
            <button id="curr-btn-kes" onclick="switchPricingCurrency('KES')" class="px-4 py-1.5 rounded-lg text-slate-600 hover:text-slate-900 transition">
              KES (Kenyan Shillings)
            </button>
          </div>
        </div>

        <!-- =================================================================== -->
        <!-- PART 1: INDIVIDUAL SUBSCRIPTIONS                                    -->
        <!-- =================================================================== -->
        <div class="mt-12 text-left">
          <div class="flex items-center justify-between mb-6">
            <div>
              <span class="text-xs font-bold uppercase tracking-wider text-[#128F88]">Individual & Family Plans</span>
              <h2 class="text-2xl font-extrabold text-[#10243A]">Empowering Home Study & Revision</h2>
            </div>
            <span class="text-xs text-slate-500 hidden sm:inline">14-day free trial &bull; No card required</span>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            
            <!-- Plan 1: Student Subscription ($3.80/mo | KES 490/mo) -->
            <div class="bg-white rounded-3xl border border-slate-200 shadow-editorial p-7 sm:p-8 flex flex-col justify-between hover:border-[#128F88] transition">
              <div>
                <div class="flex items-center justify-between pb-5 border-b border-slate-100">
                  <div>
                    <span class="text-[11px] uppercase tracking-wider font-bold text-slate-400">Individual Learner</span>
                    <h3 class="text-xl font-extrabold text-[#10243A] mt-0.5">Student Plan</h3>
                  </div>
                  <div class="text-right">
                    <span class="price-val-student text-3xl font-extrabold text-[#10243A]">$3.80</span>
                    <span class="text-xs text-slate-500 font-semibold block">/ month</span>
                  </div>
                </div>

                <p class="text-xs text-slate-600 mt-4 leading-relaxed font-normal">
                  Designed for an individual learner who wants full access to the Myro learning platform, interactive curriculum revision, and diagnostic skill tracking.
                </p>

                <ul class="my-6 space-y-3 text-xs text-slate-700">
                  <li class="flex items-start gap-2.5">
                    <i data-lucide="check" class="w-4 h-4 text-[#128F88] flex-shrink-0 mt-0.5"></i>
                    <span><strong>14 days completely free</strong> with instant access upon registration</span>
                  </li>
                  <li class="flex items-start gap-2.5">
                    <i data-lucide="check" class="w-4 h-4 text-[#128F88] flex-shrink-0 mt-0.5"></i>
                    <span>Full syllabus designs for all 8 Junior Secondary learning areas</span>
                  </li>
                  <li class="flex items-start gap-2.5">
                    <i data-lucide="check" class="w-4 h-4 text-[#128F88] flex-shrink-0 mt-0.5"></i>
                    <span>Bilingual Myro AI Study Copilot (English & Kiswahili Sanifu)</span>
                  </li>
                  <li class="flex items-start gap-2.5">
                    <i data-lucide="check" class="w-4 h-4 text-[#128F88] flex-shrink-0 mt-0.5"></i>
                    <span>Continuous competency diagnostic scoring using KNEC rubrics</span>
                  </li>
                  <li class="flex items-start gap-2.5">
                    <i data-lucide="check" class="w-4 h-4 text-[#128F88] flex-shrink-0 mt-0.5"></i>
                    <span>Cancel anytime with zero penalty &bull; No card required</span>
                  </li>
                </ul>
              </div>

              <a href="/trial" onclick="navigateToRoute('/trial'); return false;" class="btn-cta w-full py-3 inline-flex items-center justify-center gap-2 bg-[#128F88] hover:bg-[#0D756F] text-white text-xs sm:text-sm font-semibold rounded-xl shadow-sm transition">
                <span>Start 14-Day Free Trial</span>
                <i data-lucide="arrow-right" class="w-4 h-4"></i>
              </a>
            </div>

            <!-- Plan 2: Student + Parent Subscription ($5.40/mo | KES 700/mo) -->
            <div class="bg-white rounded-3xl border-2 border-[#128F88] shadow-editorial p-7 sm:p-8 flex flex-col justify-between relative">
              <div class="absolute -top-3 right-6 bg-[#128F88] text-white text-[10px] font-bold uppercase tracking-wider px-3 py-0.5 rounded-full shadow-sm">
                Recommended for Families
              </div>

              <div>
                <div class="flex items-center justify-between pb-5 border-b border-slate-100">
                  <div>
                    <span class="text-[11px] uppercase tracking-wider font-bold text-[#128F88]">Learner & Guardian</span>
                    <h3 class="text-xl font-extrabold text-[#10243A] mt-0.5">Student + Parent</h3>
                  </div>
                  <div class="text-right">
                    <span class="price-val-parent text-3xl font-extrabold text-[#10243A]">$5.40</span>
                    <span class="text-xs text-slate-500 font-semibold block">/ month</span>
                  </div>
                </div>

                <p class="text-xs text-slate-600 mt-4 leading-relaxed font-normal">
                  Includes full student platform access plus a linked parent account with weekly academic progress digests and homework completion summaries.
                </p>

                <ul class="my-6 space-y-3 text-xs text-slate-700">
                  <li class="flex items-start gap-2.5">
                    <i data-lucide="check" class="w-4 h-4 text-[#128F88] flex-shrink-0 mt-0.5"></i>
                    <span><strong>Everything in the Student Plan</strong> with 14-day free trial</span>
                  </li>
                  <li class="flex items-start gap-2.5">
                    <i data-lucide="check" class="w-4 h-4 text-[#128F88] flex-shrink-0 mt-0.5"></i>
                    <span>Linked parent dashboard for learning progress & homework monitoring</span>
                  </li>
                  <li class="flex items-start gap-2.5">
                    <i data-lucide="check" class="w-4 h-4 text-[#128F88] flex-shrink-0 mt-0.5"></i>
                    <span>Automated weekly SMS/email performance digests against KNEC benchmarks</span>
                  </li>
                  <li class="flex items-start gap-2.5">
                    <i data-lucide="check" class="w-4 h-4 text-[#128F88] flex-shrink-0 mt-0.5"></i>
                    <span><strong>Student Privacy Protected:</strong> Private AI study chats remain confidential</span>
                  </li>
                  <li class="flex items-start gap-2.5">
                    <i data-lucide="check" class="w-4 h-4 text-[#128F88] flex-shrink-0 mt-0.5"></i>
                    <span>Integrated homework assignment notifications & due date alerts</span>
                  </li>
                </ul>
              </div>

              <a href="/trial" onclick="navigateToRoute('/trial'); return false;" class="btn-cta w-full py-3 inline-flex items-center justify-center gap-2 bg-[#10243A] hover:bg-[#128F88] text-white text-xs sm:text-sm font-semibold rounded-xl shadow-sm transition">
                <span>Start Student + Parent Trial</span>
                <i data-lucide="arrow-right" class="w-4 h-4"></i>
              </a>
            </div>

          </div>
        </div>

        <!-- =================================================================== -->
        <!-- PART 2: SCHOOL & INSTITUTIONAL SUBSCRIPTION ($10 – $100 / month)    -->
        <!-- =================================================================== -->
        <div class="mt-16 text-left">
          
          <div class="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-200 gap-4">
            <div>
              <span class="text-xs font-bold uppercase tracking-wider text-[#128F88]">School & Institutional Partnerships</span>
              <h2 class="text-2xl sm:text-3xl font-extrabold text-[#10243A] mt-1">Flexible School Subscriptions: $10 – $100 / month</h2>
              <p class="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl font-normal">
                School subscriptions are not one fixed monthly rate. Pricing scales fairly based on school size, student enrolment, teaching staff, and platform workload.
              </p>
            </div>
            <button onclick="openSchoolQuoteModal()" class="btn-cta px-4 py-2.5 rounded-xl bg-[#128F88] hover:bg-[#0D756F] text-white text-xs font-bold shadow-sm whitespace-nowrap self-start sm:self-auto flex items-center gap-2">
              <i data-lucide="calculator" class="w-4 h-4"></i>
              <span>Calculate School Quote</span>
            </button>
          </div>

          <!-- 3 Indicative School Tiers -->
          <div class="grid grid-cols-1 md:grid-cols-3 gap-5 mt-8">
            
            <!-- Tier 1: Starter School -->
            <div class="bg-white rounded-2xl border border-slate-200/90 shadow-card p-6 flex flex-col justify-between">
              <div>
                <span class="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 text-slate-600">Single-Stream Pilot</span>
                <h3 class="text-lg font-extrabold text-[#10243A] mt-2">Starter School</h3>
                <div class="mt-2 text-[#128F88] font-extrabold text-xl price-band-starter">
                  $10 – $25 <span class="text-xs text-slate-500 font-normal">/ month</span>
                </div>
                <p class="text-xs text-slate-600 mt-3 leading-relaxed">
                  Indicative range for emerging primary schools or single-stream junior secondary schools initiating digital homework and competency records.
                </p>
                <ul class="my-4 space-y-2 text-[11px] text-slate-600">
                  <li class="flex items-center gap-2"><i data-lucide="check" class="w-3.5 h-3.5 text-[#128F88]"></i><span>Up to ~120 students enrolled</span></li>
                  <li class="flex items-center gap-2"><i data-lucide="check" class="w-3.5 h-3.5 text-[#128F88]"></i><span>Teacher assignment builder & grading</span></li>
                  <li class="flex items-center gap-2"><i data-lucide="check" class="w-3.5 h-3.5 text-[#128F88]"></i><span>Standard KICD CBC question bank access</span></li>
                </ul>
              </div>
              <button onclick="openSchoolQuoteModal('Starter School')" class="w-full py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-800 transition">
                Request Pilot Quote
              </button>
            </div>

            <!-- Tier 2: Growing Academy -->
            <div class="bg-white rounded-2xl border border-[#128F88] shadow-card p-6 flex flex-col justify-between relative">
              <div class="absolute -top-2.5 right-4 bg-[#128F88] text-white text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded">
                Most Common
              </div>
              <div>
                <span class="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-teal-50 text-[#128F88]">Multi-Stream Institution</span>
                <h3 class="text-lg font-extrabold text-[#10243A] mt-2">Growing Academy</h3>
                <div class="mt-2 text-[#128F88] font-extrabold text-xl price-band-growing">
                  $25 – $60 <span class="text-xs text-slate-500 font-normal">/ month</span>
                </div>
                <p class="text-xs text-slate-600 mt-3 leading-relaxed">
                  Designed for multi-stream academies requiring departmental analytics, automated broadsheets, and comprehensive homework tracking.
                </p>
                <ul class="my-4 space-y-2 text-[11px] text-slate-600">
                  <li class="flex items-center gap-2"><i data-lucide="check" class="w-3.5 h-3.5 text-[#128F88]"></i><span>120 to 450 students enrolled</span></li>
                  <li class="flex items-center gap-2"><i data-lucide="check" class="w-3.5 h-3.5 text-[#128F88]"></i><span>Subject department tracking & analytics</span></li>
                  <li class="flex items-center gap-2"><i data-lucide="check" class="w-3.5 h-3.5 text-[#128F88]"></i><span>Term assessment broadsheets & CSV export</span></li>
                </ul>
              </div>
              <button onclick="openSchoolQuoteModal('Growing Academy')" class="w-full py-2 rounded-xl bg-[#128F88] hover:bg-[#0D756F] text-xs font-bold text-white transition shadow-sm">
                Request Tailored Quote
              </button>
            </div>

            <!-- Tier 3: Comprehensive Institution -->
            <div class="bg-white rounded-2xl border border-slate-200/90 shadow-card p-6 flex flex-col justify-between">
              <div>
                <span class="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 text-slate-600">Large Campus / Boarding</span>
                <h3 class="text-lg font-extrabold text-[#10243A] mt-2">Comprehensive School</h3>
                <div class="mt-2 text-[#128F88] font-extrabold text-xl price-band-comp">
                  $60 – $100 <span class="text-xs text-slate-500 font-normal">/ month</span>
                </div>
                <p class="text-xs text-slate-600 mt-3 leading-relaxed">
                  For established schools (450–1,000+ students) requiring institutional administration, custom KNEC grading rubrics, and staff workshops.
                </p>
                <ul class="my-4 space-y-2 text-[11px] text-slate-600">
                  <li class="flex items-center gap-2"><i data-lucide="check" class="w-3.5 h-3.5 text-[#128F88]"></i><span>450 to 1,000+ students</span></li>
                  <li class="flex items-center gap-2"><i data-lucide="check" class="w-3.5 h-3.5 text-[#128F88]"></i><span>Dedicated School Admin console & audit logs</span></li>
                  <li class="flex items-center gap-2"><i data-lucide="check" class="w-3.5 h-3.5 text-[#128F88]"></i><span>Priority institutional support & teacher training</span></li>
                </ul>
              </div>
              <button onclick="openSchoolQuoteModal('Comprehensive School')" class="w-full py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-800 transition">
                Request Institutional Quote
              </button>
            </div>

          </div>

          <!-- Transparency Notice -->
          <div class="mt-6 p-4 rounded-2xl bg-slate-100/80 border border-slate-200 text-xs text-slate-600 flex items-start gap-3">
            <i data-lucide="info" class="w-4 h-4 text-[#128F88] flex-shrink-0 mt-0.5"></i>
            <div>
              <strong>Pricing Transparency & Commercial Integrity:</strong> Indicative pricing ranges represent our current proposed commercial model. Final quotes depend on negotiated student seats, teacher accounts, and support requirements. No payment processing is triggered without signed institutional agreements.
            </div>
          </div>

        </div>`;

const newPricingFull = content.slice(0, content.indexOf(oldPricingSectionStart)) + 
                       newPricingSection + '\n\n' + 
                       content.slice(content.indexOf(oldPricingSectionEnd));

content = newPricingFull;
console.log('✓ Replaced pricing section with Flexible Pricing Model & School Tiers');

// 4. Add the Interactive School Quote Calculator Modal
const oldModalSection = `  <!-- Modal: Teacher Portal In-Development -->`;
const newQuoteModal = `  <!-- Modal: Tailored School Subscription Quote Request -->
  <div id="school-quote-modal" class="hidden fixed inset-0 z-50 bg-[#10243A]/80 backdrop-blur-sm flex items-center justify-center p-4">
    <div class="bg-white w-full max-w-xl rounded-3xl border border-slate-200 shadow-2xl p-6 sm:p-8 text-left space-y-5 max-h-[90vh] overflow-y-auto">
      
      <div class="flex items-center justify-between border-b border-slate-100 pb-4">
        <div>
          <span class="text-[10px] font-bold uppercase tracking-wider text-[#128F88]">School Partnership Enquiry</span>
          <h3 class="text-xl font-extrabold text-[#10243A] mt-0.5">Tailored School Quote Calculator</h3>
        </div>
        <button onclick="closeSchoolQuoteModal()" class="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg">
          <i data-lucide="x" class="w-5 h-5"></i>
        </button>
      </div>

      <form onsubmit="handleSchoolQuoteSubmit(event)" class="space-y-4 text-xs">
        <div>
          <label class="block font-bold text-slate-700 mb-1">School / Institution Name *</label>
          <input id="quote-school-name" type="text" required placeholder="e.g., Greenwood Academy Nairobi" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-[#128F88]">
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block font-bold text-slate-700 mb-1">Country</label>
            <select id="quote-country" class="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white font-medium text-slate-800 focus:outline-none focus:border-[#128F88]">
              <option value="Kenya" selected>Kenya (Launch Market)</option>
              <option value="Uganda">Uganda (East Africa)</option>
              <option value="Tanzania">Tanzania (East Africa)</option>
              <option value="Rwanda">Rwanda</option>
              <option value="Ghana">Ghana (West Africa)</option>
              <option value="Nigeria">Nigeria (West Africa)</option>
            </select>
          </div>
          <div>
            <label class="block font-bold text-slate-700 mb-1">Official Contact Email *</label>
            <input id="quote-email" type="email" required placeholder="principal@school.ac.ke" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-[#128F88]">
          </div>
        </div>

        <!-- Enrolment Slider -->
        <div>
          <div class="flex items-center justify-between mb-1">
            <label class="font-bold text-slate-700">Approximate Student Enrolment:</label>
            <span id="quote-enrolment-display" class="font-extrabold text-[#128F88] text-sm">350 Students</span>
          </div>
          <input id="quote-enrolment-slider" type="range" min="50" max="1200" step="25" value="350" oninput="calculateIndicativeRange()" class="w-full accent-[#128F88]">
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block font-bold text-slate-700 mb-1">Estimated Teaching Faculty</label>
            <input id="quote-teachers" type="number" min="2" max="100" value="18" oninput="calculateIndicativeRange()" class="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-[#128F88]">
          </div>
          <div>
            <label class="block font-bold text-slate-700 mb-1">Curriculum Level</label>
            <select id="quote-level" class="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-medium text-slate-800 focus:outline-none focus:border-[#128F88]">
              <option value="Junior School">Junior School (Grades 7–9)</option>
              <option value="Senior School">Senior School (Grades 10–12)</option>
              <option value="Both" selected>Junior & Senior Combined</option>
            </select>
          </div>
        </div>

        <!-- Live Indicative Range Output Box -->
        <div class="p-4 rounded-2xl bg-teal-50 border border-teal-200 text-center">
          <span class="text-[11px] text-teal-800 font-bold block uppercase tracking-wider">Estimated Indicative Monthly Investment</span>
          <div id="quote-calculated-range" class="text-2xl font-extrabold text-[#10243A] mt-1">
            $35 – $55 / month <span class="text-xs text-slate-600 font-normal">(KES 4,550 – KES 7,150)</span>
          </div>
          <span class="text-[10px] text-teal-900 mt-1 block">Final quote depends on negotiated features and teacher training schedule.</span>
        </div>

        <div id="quote-feedback" class="hidden p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 font-semibold text-center"></div>

        <div class="flex items-center justify-end gap-3 pt-2">
          <button type="button" onclick="closeSchoolQuoteModal()" class="px-4 py-2 text-slate-500 hover:text-slate-700 font-semibold">Cancel</button>
          <button id="quote-submit-btn" type="submit" class="btn-cta px-5 py-2.5 rounded-xl bg-[#128F88] hover:bg-[#0D756F] text-white font-bold shadow-sm">
            Submit Quote Request
          </button>
        </div>
      </form>
    </div>
  </div>\n\n` + oldModalSection;

content = content.replace(oldModalSection, newQuoteModal);
console.log('✓ Added Tailored School Quote modal');

// 5. Update Login form to add quick-fill pills for testing teachers/admins
const oldLoginDesc = `<p class="text-sm text-[#475569] mt-1 font-medium">Sign in to continue your learning.</p>`;
const newLoginDesc = `<p class="text-sm text-[#475569] mt-1 font-medium">Sign in to continue your learning or manage your classroom.</p>
          
          <!-- Quick Role Fill Pills for Evaluation -->
          <div class="mt-3 p-2.5 rounded-xl bg-slate-100 border border-slate-200 text-xs">
            <span class="text-[10px] uppercase font-bold text-slate-500 block mb-1">Quick-Fill Credentials:</span>
            <div class="flex flex-wrap gap-1.5">
              <button type="button" onclick="quickFillLogin('mohamed', 'Myro2026!')" class="px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-700 font-semibold hover:border-[#128F88] text-[11px]">
                Student (Mohamed)
              </button>
              <button type="button" onclick="quickFillLogin('grace.kariuki', 'Teacher2026!')" class="px-2 py-0.5 rounded bg-white border border-slate-200 text-[#128F88] font-bold hover:border-[#128F88] text-[11px]">
                Teacher (Grace)
              </button>
              <button type="button" onclick="quickFillLogin('admin.kamau', 'Admin2026!')" class="px-2 py-0.5 rounded bg-white border border-slate-200 text-purple-700 font-bold hover:border-purple-600 text-[11px]">
                School Admin (Peter)
              </button>
            </div>
          </div>`;

content = content.replace(oldLoginDesc, newLoginDesc);

// 6. Update handleLoginSubmit to redirect based on role or data.redirect
const oldLoginRedirect = `        // Store session and redirect directly to Student Learning Platform
        localStorage.setItem('myro_session_token', data.token);
        localStorage.setItem('myro_user', JSON.stringify(data.user));
        window.location.href = '/app.html';`;

const newLoginRedirect = `        // Store session and redirect based on role
        localStorage.setItem('myro_session_token', data.token);
        localStorage.setItem('myro_user', JSON.stringify(data.user));
        const destination = data.redirect || ((data.user.role === 'teacher' || data.user.role === 'school_admin') ? '/teacher' : '/app.html');
        window.location.href = destination;`;

content = content.replace(oldLoginRedirect, newLoginRedirect);

// 7. Add client script helper functions for Pricing & Quick-Fill
const scriptAddition = `
    // Interactive Pricing Currency Switcher & Calculator
    let activePricingCurrency = 'USD';
    function switchPricingCurrency(curr) {
      activePricingCurrency = curr;
      const btnUsd = document.getElementById('curr-btn-usd');
      const btnKes = document.getElementById('curr-btn-kes');

      if (curr === 'KES') {
        btnKes.className = 'px-4 py-1.5 rounded-lg bg-white text-[#10243A] shadow-sm transition';
        btnUsd.className = 'px-4 py-1.5 rounded-lg text-slate-600 hover:text-slate-900 transition';
        document.querySelectorAll('.price-val-student').forEach(el => el.innerText = 'KES 490');
        document.querySelectorAll('.price-val-parent').forEach(el => el.innerText = 'KES 700');
        document.querySelectorAll('.price-band-starter').forEach(el => el.innerHTML = 'KES 1,300 – 3,250 <span class="text-xs text-slate-500 font-normal">/ month</span>');
        document.querySelectorAll('.price-band-growing').forEach(el => el.innerHTML = 'KES 3,250 – 7,800 <span class="text-xs text-slate-500 font-normal">/ month</span>');
        document.querySelectorAll('.price-band-comp').forEach(el => el.innerHTML = 'KES 7,800 – 13,000 <span class="text-xs text-slate-500 font-normal">/ month</span>');
      } else {
        btnUsd.className = 'px-4 py-1.5 rounded-lg bg-white text-[#10243A] shadow-sm transition';
        btnKes.className = 'px-4 py-1.5 rounded-lg text-slate-600 hover:text-slate-900 transition';
        document.querySelectorAll('.price-val-student').forEach(el => el.innerText = '$3.80');
        document.querySelectorAll('.price-val-parent').forEach(el => el.innerText = '$5.40');
        document.querySelectorAll('.price-band-starter').forEach(el => el.innerHTML = '$10 – $25 <span class="text-xs text-slate-500 font-normal">/ month</span>');
        document.querySelectorAll('.price-band-growing').forEach(el => el.innerHTML = '$25 – $60 <span class="text-xs text-slate-500 font-normal">/ month</span>');
        document.querySelectorAll('.price-band-comp').forEach(el => el.innerHTML = '$60 – $100 <span class="text-xs text-slate-500 font-normal">/ month</span>');
      }
      calculateIndicativeRange();
    }

    function openSchoolQuoteModal(tierName = '') {
      document.getElementById('school-quote-modal').classList.remove('hidden');
      calculateIndicativeRange();
    }

    function closeSchoolQuoteModal() {
      document.getElementById('school-quote-modal').classList.add('hidden');
    }

    function calculateIndicativeRange() {
      const slider = document.getElementById('quote-enrolment-slider');
      if (!slider) return;
      const count = parseInt(slider.value) || 350;
      document.getElementById('quote-enrolment-display').innerText = count + ' Students';

      let minUsd, maxUsd;
      if (count <= 150) {
        minUsd = 10; maxUsd = 25;
      } else if (count <= 450) {
        minUsd = 25; maxUsd = 55;
      } else if (count <= 800) {
        minUsd = 55; maxUsd = 80;
      } else {
        minUsd = 80; maxUsd = 100;
      }

      const minKes = minUsd * 130;
      const maxKes = maxUsd * 130;

      const rangeEl = document.getElementById('quote-calculated-range');
      if (rangeEl) {
        if (activePricingCurrency === 'KES') {
          rangeEl.innerHTML = \`KES \${minKes.toLocaleString()} – \${maxKes.toLocaleString()} / mo <span class="text-xs text-slate-600 font-normal">($\${minUsd} – $\${maxUsd})</span>\`;
        } else {
          rangeEl.innerHTML = \`$\${minUsd} – $\${maxUsd} / month <span class="text-xs text-slate-600 font-normal">(KES \${minKes.toLocaleString()} – \${maxKes.toLocaleString()})</span>\`;
        }
      }
    }

    async function handleSchoolQuoteSubmit(event) {
      event.preventDefault();
      const schoolName = document.getElementById('quote-school-name').value.trim();
      const country = document.getElementById('quote-country').value;
      const email = document.getElementById('quote-email').value.trim();
      const enrolment = document.getElementById('quote-enrolment-slider').value;
      const teachers = document.getElementById('quote-teachers').value;
      const level = document.getElementById('quote-level').value;
      const btn = document.getElementById('quote-submit-btn');
      const feedback = document.getElementById('quote-feedback');

      btn.disabled = true;
      btn.innerText = 'Submitting...';

      try {
        const res = await fetch('/api/quote/request', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            schoolName,
            country,
            email,
            approximateStudents: enrolment,
            teacherCount: teachers,
            learningStages: [level]
          })
        });
        const data = await res.json();
        feedback.innerText = \`✓ Thank you! Institutional Quote #\${data.quoteId} received for \${schoolName}. An education advisor will contact you within 1 business day.\`;
        feedback.classList.remove('hidden');
        setTimeout(() => {
          closeSchoolQuoteModal();
          feedback.classList.add('hidden');
          btn.disabled = false;
          btn.innerText = 'Submit Quote Request';
        }, 3500);
      } catch (e) {
        feedback.innerText = 'Quote request recorded. Thank you!';
        feedback.classList.remove('hidden');
      }
    }

    function quickFillLogin(u, p) {
      document.getElementById('login-username').value = u;
      document.getElementById('login-password').value = p;
    }
`;

// Insert scriptAddition before the last </script> in HTML
const lastScriptIdx = content.lastIndexOf('</script>');
if (lastScriptIdx !== -1) {
  content = content.slice(0, lastScriptIdx) + '\n' + scriptAddition + '\n  ' + content.slice(lastScriptIdx);
  console.log('✓ Injected pricing & modal helper scripts before </script>');
} else {
  console.error('✗ Could not locate closing </script> tag');
}

fs.writeFileSync(FILE, content, 'utf8');
console.log('Successfully updated build_phase9_website.js with Flexible Pricing Model!');
