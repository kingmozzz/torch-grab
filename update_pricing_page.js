const fs = require('fs');

let html = fs.readFileSync('index.html', 'utf8');

console.log('Original index.html length:', html.length);

// 1. Redesign #page-pricing
const oldPricingRegex = /<!-- =+ -->\s*<!-- ROUTE 5: PRICING[\s\S]*?<!-- =+ -->\s*<!-- ROUTE 6: START 14-DAY TRIAL/;

const newPricingHtml = `<!-- ======================================================================= -->
    <!-- ROUTE 5: PRICING (/pricing) — OFFICIAL CENTRAL PRICING MODEL            -->
    <!-- ======================================================================= -->
    <div id="page-pricing" class="page-route py-14 md:py-20 bg-[#F8F9F7]">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        
        <div class="stagger-heading max-w-3xl mx-auto">
          <span class="text-xs font-bold uppercase tracking-wider text-[#128F88]">Transparent Educational Investment</span>
          <h1 class="text-3xl sm:text-5xl font-extrabold text-[#10243A] tracking-tight mt-2">
            Simple, Transparent Plans for Learners & Schools
          </h1>
          <p class="text-base sm:text-lg text-slate-600 mt-3 font-normal leading-relaxed">
            Engineered around the realities of Kenyan education with plans to expand across Africa. Unrestricted 14-day free trial on individual subscriptions with tailored, flexible pricing for schools.
          </p>
        </div>

        <!-- =================================================================== -->
        <!-- 3 DISTINCT SUBSCRIPTION CARDS                                       -->
        <!-- =================================================================== -->
        <div class="mt-14 grid grid-cols-1 lg:grid-cols-3 gap-8 text-left max-w-6xl mx-auto items-stretch">
          
          <!-- PLAN 1: MYRO STUDENT ($7.50 / month) -->
          <div class="bg-white rounded-3xl border border-slate-200 shadow-editorial p-7 sm:p-8 flex flex-col justify-between hover:border-[#128F88] transition duration-300">
            <div>
              <div class="flex items-center justify-between pb-5 border-b border-slate-100">
                <div>
                  <span class="text-[11px] uppercase tracking-wider font-bold text-slate-400">Plan A &bull; Individual Student</span>
                  <h3 class="text-2xl font-extrabold text-[#10243A] mt-0.5">Myro Student</h3>
                </div>
                <div class="text-right">
                  <span class="text-3xl font-extrabold text-[#10243A]">$7.50</span>
                  <span class="text-xs text-slate-500 font-semibold block">/ month</span>
                </div>
              </div>

              <p class="text-xs text-slate-600 mt-4 leading-relaxed font-normal">
                Designed for students who want access to Myro's comprehensive learning and revision platform.
              </p>

              <div class="mt-5 mb-2 text-[11px] font-bold uppercase tracking-wider text-[#128F88]">Included Features:</div>
              <ul class="space-y-2.5 text-xs text-slate-700">
                <li class="flex items-start gap-2.5">
                  <i data-lucide="check" class="w-4 h-4 text-[#128F88] flex-shrink-0 mt-0.5"></i>
                  <span>Personal student account and learning dashboard</span>
                </li>
                <li class="flex items-start gap-2.5">
                  <i data-lucide="check" class="w-4 h-4 text-[#128F88] flex-shrink-0 mt-0.5"></i>
                  <span>Access to available learning areas and revision materials</span>
                </li>
                <li class="flex items-start gap-2.5">
                  <i data-lucide="check" class="w-4 h-4 text-[#128F88] flex-shrink-0 mt-0.5"></i>
                  <span>Subject-based quizzes and practice questions</span>
                </li>
                <li class="flex items-start gap-2.5">
                  <i data-lucide="check" class="w-4 h-4 text-[#128F88] flex-shrink-0 mt-0.5"></i>
                  <span>Progress tracking with completed work & assessment results</span>
                </li>
                <li class="flex items-start gap-2.5">
                  <i data-lucide="check" class="w-4 h-4 text-[#128F88] flex-shrink-0 mt-0.5"></i>
                  <span>Personal learning history and performance insights</span>
                </li>
                <li class="flex items-start gap-2.5">
                  <i data-lucide="check" class="w-4 h-4 text-[#128F88] flex-shrink-0 mt-0.5"></i>
                  <span>AI study assistance (subject to plan usage limits)</span>
                </li>
                <li class="flex items-start gap-2.5">
                  <i data-lucide="check" class="w-4 h-4 text-[#128F88] flex-shrink-0 mt-0.5"></i>
                  <span>Homework & assignment access when connected to a participating school</span>
                </li>
                <li class="flex items-start gap-2.5">
                  <i data-lucide="check" class="w-4 h-4 text-[#128F88] flex-shrink-0 mt-0.5"></i>
                  <span>Personal achievements and learning milestones</span>
                </li>
              </ul>

              <!-- Important Disclaimer -->
              <div class="mt-5 p-3 rounded-xl bg-amber-50/80 border border-amber-200/80 text-[11px] text-amber-900 leading-snug">
                <span class="font-bold">Please note:</span> School-assigned homework and teacher feedback require a participating school or teacher connection.
              </div>
            </div>

            <div class="pt-6 border-t border-slate-100 mt-6">
              <button onclick="startRegistrationFlow('student')" class="btn-cta w-full py-3 inline-flex items-center justify-center gap-2 bg-[#128F88] hover:bg-[#0D756F] text-white text-xs sm:text-sm font-semibold rounded-xl shadow-sm transition">
                <span>Choose Student Plan</span>
                <i data-lucide="arrow-right" class="w-4 h-4"></i>
              </button>
            </div>
          </div>

          <!-- PLAN 2: MYRO INDEPENDENT LEARNING ($12.50 / month) -->
          <div class="bg-white rounded-3xl border-2 border-[#128F88] shadow-editorial p-7 sm:p-8 flex flex-col justify-between relative">
            <div class="absolute -top-3 right-6 bg-[#128F88] text-white text-[10px] font-bold uppercase tracking-wider px-3.5 py-0.5 rounded-full shadow-sm">
              Includes 1 Student + 1 Parent
            </div>

            <div>
              <div class="flex items-center justify-between pb-5 border-b border-slate-100">
                <div>
                  <span class="text-[11px] uppercase tracking-wider font-bold text-[#128F88]">Plan B &bull; Independent & Guardian</span>
                  <h3 class="text-2xl font-extrabold text-[#10243A] mt-0.5">Independent Learning</h3>
                </div>
                <div class="text-right">
                  <span class="text-3xl font-extrabold text-[#10243A]">$12.50</span>
                  <span class="text-xs text-slate-500 font-semibold block">/ month</span>
                </div>
              </div>

              <p class="text-xs text-slate-600 mt-4 leading-relaxed font-normal">
                For students who want to use Myro independently without being enrolled through a participating school. Covers one student account and one securely linked parent account.
              </p>

              <div class="mt-5 mb-2 text-[11px] font-bold uppercase tracking-wider text-[#128F88]">Everything in Myro Student, plus:</div>
              <ul class="space-y-2.5 text-xs text-slate-700">
                <li class="flex items-start gap-2.5">
                  <i data-lucide="check" class="w-4 h-4 text-[#128F88] flex-shrink-0 mt-0.5"></i>
                  <span><strong>Dedicated Parent Account</strong> with secure, separate login credentials</span>
                </li>
                <li class="flex items-start gap-2.5">
                  <i data-lucide="check" class="w-4 h-4 text-[#128F88] flex-shrink-0 mt-0.5"></i>
                  <span>Parent dashboard displaying learning activity and revision progress</span>
                </li>
                <li class="flex items-start gap-2.5">
                  <i data-lucide="check" class="w-4 h-4 text-[#128F88] flex-shrink-0 mt-0.5"></i>
                  <span>Weekly progress reports and subject performance summaries</span>
                </li>
                <li class="flex items-start gap-2.5">
                  <i data-lucide="check" class="w-4 h-4 text-[#128F88] flex-shrink-0 mt-0.5"></i>
                  <span>Visibility of completed revision sessions and assessment results</span>
                </li>
                <li class="flex items-start gap-2.5">
                  <i data-lucide="check" class="w-4 h-4 text-[#128F88] flex-shrink-0 mt-0.5"></i>
                  <span>Personal learning goals and milestone monitoring</span>
                </li>
                <li class="flex items-start gap-2.5">
                  <i data-lucide="check" class="w-4 h-4 text-[#128F88] flex-shrink-0 mt-0.5"></i>
                  <span>Parent email/SMS notifications and learning digests</span>
                </li>
                <li class="flex items-start gap-2.5">
                  <i data-lucide="check" class="w-4 h-4 text-[#128F88] flex-shrink-0 mt-0.5"></i>
                  <span>Independent learning management without requiring a school invitation</span>
                </li>
              </ul>

              <!-- Important Disclaimer -->
              <div class="mt-5 p-3 rounded-xl bg-teal-50 border border-teal-200 text-[11px] text-teal-900 leading-snug">
                <span class="font-bold">Plan coverage:</span> Covers 1 student and 1 linked parent account. Additional students are priced separately.
              </div>
            </div>

            <div class="pt-6 border-t border-slate-100 mt-6">
              <button onclick="startRegistrationFlow('independent')" class="btn-cta w-full py-3 inline-flex items-center justify-center gap-2 bg-[#10243A] hover:bg-[#128F88] text-white text-xs sm:text-sm font-semibold rounded-xl shadow-sm transition">
                <span>Choose Independent Learning</span>
                <i data-lucide="arrow-right" class="w-4 h-4"></i>
              </button>
            </div>
          </div>

          <!-- PLAN 3: MYRO FOR SCHOOLS ($10 – $100 / month) -->
          <div class="bg-white rounded-3xl border border-slate-200 shadow-editorial p-7 sm:p-8 flex flex-col justify-between hover:border-[#128F88] transition duration-300">
            <div>
              <div class="flex items-center justify-between pb-5 border-b border-slate-100">
                <div>
                  <span class="text-[11px] uppercase tracking-wider font-bold text-slate-400">Plan C &bull; Institutional</span>
                  <h3 class="text-2xl font-extrabold text-[#10243A] mt-0.5">Myro for Schools</h3>
                </div>
                <div class="text-right">
                  <span class="text-2xl sm:text-3xl font-extrabold text-[#128F88]">$10 – $100</span>
                  <span class="text-xs text-slate-500 font-semibold block">/ month flexible</span>
                </div>
              </div>

              <p class="text-xs text-slate-600 mt-4 leading-relaxed font-normal">
                Configurable subscription based on school size, student numbers, teacher seats, and institutional reporting requirements.
              </p>

              <!-- Indicative Tiers -->
              <div class="my-5 space-y-2.5">
                <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs">
                  <div class="flex justify-between font-bold text-[#10243A]">
                    <span>Starter School</span>
                    <span class="text-[#128F88]">$10 – $25/mo</span>
                  </div>
                  <span class="text-[11px] text-slate-500">Up to ~120 students &bull; Single-stream pilot</span>
                </div>
                <div class="p-2.5 rounded-xl bg-teal-50/50 border border-teal-200/80 text-xs">
                  <div class="flex justify-between font-bold text-[#10243A]">
                    <span>Growing Academy</span>
                    <span class="text-[#128F88]">$25 – $60/mo</span>
                  </div>
                  <span class="text-[11px] text-slate-500">120 to 450 students &bull; Departmental tracking</span>
                </div>
                <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs">
                  <div class="flex justify-between font-bold text-[#10243A]">
                    <span>Comprehensive School</span>
                    <span class="text-[#128F88]">$60 – $100/mo</span>
                  </div>
                  <span class="text-[11px] text-slate-500">450 to 1,000+ students &bull; Full administration</span>
                </div>
              </div>

              <div class="mt-4 mb-2 text-[11px] font-bold uppercase tracking-wider text-[#128F88]">Institutional Capabilities:</div>
              <ul class="space-y-2 text-xs text-slate-700">
                <li class="flex items-start gap-2">
                  <i data-lucide="check" class="w-3.5 h-3.5 text-[#128F88] flex-shrink-0 mt-0.5"></i>
                  <span>Classroom Teacher Portal with 6-step Assignment Builder</span>
                </li>
                <li class="flex items-start gap-2">
                  <i data-lucide="check" class="w-3.5 h-3.5 text-[#128F88] flex-shrink-0 mt-0.5"></i>
                  <span>School-issued joining codes for verified class enrolment</span>
                </li>
                <li class="flex items-start gap-2">
                  <i data-lucide="check" class="w-3.5 h-3.5 text-[#128F88] flex-shrink-0 mt-0.5"></i>
                  <span>Head of School administration console with audit log</span>
                </li>
                <li class="flex items-start gap-2">
                  <i data-lucide="check" class="w-3.5 h-3.5 text-[#128F88] flex-shrink-0 mt-0.5"></i>
                  <span>Summative examination broadsheets & CSV export</span>
                </li>
              </ul>
            </div>

            <div class="pt-6 border-t border-slate-100 mt-6">
              <button onclick="openSchoolQuoteModal()" class="btn-cta w-full py-3 inline-flex items-center justify-center gap-2 bg-[#128F88] hover:bg-[#0D756F] text-white text-xs sm:text-sm font-semibold rounded-xl shadow-sm transition">
                <span>Contact Myro for Schools</span>
                <i data-lucide="calculator" class="w-4 h-4"></i>
              </button>
            </div>
          </div>

        </div>

        <!-- =================================================================== -->
        <!-- PLAN COMPARISON TABLE                                               -->
        <!-- =================================================================== -->
        <div class="mt-16 text-left max-w-5xl mx-auto">
          <h3 class="text-xl font-extrabold text-[#10243A] text-center mb-6">Plan Comparison Matrix</h3>
          
          <div class="overflow-x-auto bg-white rounded-3xl border border-slate-200 shadow-editorial">
            <table class="w-full text-left text-xs">
              <thead class="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                <tr>
                  <th class="py-4 px-5">Features & Capabilities</th>
                  <th class="py-4 px-4 text-center">Myro Student<br><span class="text-[#128F88] font-extrabold">$7.50/mo</span></th>
                  <th class="py-4 px-4 text-center bg-teal-50/50 text-[#10243A]">Independent Learning<br><span class="text-[#128F88] font-extrabold">$12.50/mo</span></th>
                  <th class="py-4 px-4 text-center">Myro for Schools<br><span class="text-[#128F88] font-extrabold">$10 – $100/mo</span></th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 text-slate-700">
                <tr>
                  <td class="py-3 px-5 font-semibold">Student learning dashboard & revision materials</td>
                  <td class="py-3 px-4 text-center text-emerald-600 font-bold">&check;</td>
                  <td class="py-3 px-4 text-center bg-teal-50/20 text-emerald-600 font-bold">&check;</td>
                  <td class="py-3 px-4 text-center text-emerald-600 font-bold">&check;</td>
                </tr>
                <tr>
                  <td class="py-3 px-5 font-semibold">KICD CBC subject quizzes & practice questions</td>
                  <td class="py-3 px-4 text-center text-emerald-600 font-bold">&check;</td>
                  <td class="py-3 px-4 text-center bg-teal-50/20 text-emerald-600 font-bold">&check;</td>
                  <td class="py-3 px-4 text-center text-emerald-600 font-bold">&check;</td>
                </tr>
                <tr>
                  <td class="py-3 px-5 font-semibold">Myro AI study assistance (usage limits apply)</td>
                  <td class="py-3 px-4 text-center text-emerald-600 font-bold">&check;</td>
                  <td class="py-3 px-4 text-center bg-teal-50/20 text-emerald-600 font-bold">&check;</td>
                  <td class="py-3 px-4 text-center text-emerald-600 font-bold">&check;</td>
                </tr>
                <tr>
                  <td class="py-3 px-5 font-semibold">Separate linked Parent Account & Dashboard</td>
                  <td class="py-3 px-4 text-center text-slate-400">&mdash;</td>
                  <td class="py-3 px-4 text-center bg-teal-50/20 text-emerald-600 font-bold">&check; (1 Parent)</td>
                  <td class="py-3 px-4 text-center text-slate-600 font-medium">Optional add-on</td>
                </tr>
                <tr>
                  <td class="py-3 px-5 font-semibold">Independent study without school requirement</td>
                  <td class="py-3 px-4 text-center text-emerald-600 font-bold">&check;</td>
                  <td class="py-3 px-4 text-center bg-teal-50/20 text-emerald-600 font-bold">&check;</td>
                  <td class="py-3 px-4 text-center text-slate-400">&mdash;</td>
                </tr>
                <tr>
                  <td class="py-3 px-5 font-semibold">Classroom homework & teacher rubric grading</td>
                  <td class="py-3 px-4 text-center text-slate-500 font-medium">School connection req.</td>
                  <td class="py-3 px-4 text-center bg-teal-50/20 text-slate-500 font-medium">School connection req.</td>
                  <td class="py-3 px-4 text-center text-emerald-600 font-bold">&check; Full access</td>
                </tr>
                <tr>
                  <td class="py-3 px-5 font-semibold">School joining codes & verified class enrolment</td>
                  <td class="py-3 px-4 text-center text-emerald-600 font-bold">&check; Can redeem code</td>
                  <td class="py-3 px-4 text-center bg-teal-50/20 text-emerald-600 font-bold">&check; Can redeem code</td>
                  <td class="py-3 px-4 text-center text-emerald-600 font-bold">&check; Teachers issue codes</td>
                </tr>
                <tr>
                  <td class="py-3 px-5 font-semibold">Teacher portal & assignment builder</td>
                  <td class="py-3 px-4 text-center text-slate-400">&mdash;</td>
                  <td class="py-3 px-4 text-center bg-teal-50/20 text-slate-400">&mdash;</td>
                  <td class="py-3 px-4 text-center text-emerald-600 font-bold">&check; Included</td>
                </tr>
                <tr>
                  <td class="py-3 px-5 font-semibold">Head of School administration & broadsheets</td>
                  <td class="py-3 px-4 text-center text-slate-400">&mdash;</td>
                  <td class="py-3 px-4 text-center bg-teal-50/20 text-slate-400">&mdash;</td>
                  <td class="py-3 px-4 text-center text-emerald-600 font-bold">&check; Included</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>

    <!-- ======================================================================= -->
    <!-- ROUTE 6: START 14-DAY TRIAL / REGISTRATION WIZARD                      -->`;

if (oldPricingRegex.test(html)) {
  html = html.replace(oldPricingRegex, newPricingHtml);
  console.log('✓ Successfully replaced #page-pricing with 3 plans ($7.50, $12.50, $10-$100/mo) and matrix');
} else {
  console.log('! Could not find oldPricingRegex in index.html');
}

fs.writeFileSync('index.html', html, 'utf8');
