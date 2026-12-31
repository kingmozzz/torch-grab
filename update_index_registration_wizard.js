const fs = require('fs');

let html = fs.readFileSync('index.html', 'utf8');

console.log('Original index.html length:', html.length);

// 1. Target Route 6 in index.html
const r6Regex = /<!-- =+ -->\s*<!-- ROUTE 6: START 14-DAY TRIAL[\s\S]*?<!-- =+ -->\s*<!-- ROUTE 7: STUDENT LOGIN/;

const newR6Html = `<!-- ======================================================================= -->
    <!-- ROUTE 6: START 14-DAY TRIAL / 3-STEP STUDENT REGISTRATION WIZARD        -->
    <!-- ======================================================================= -->
    <div id="page-trial" class="page-route py-12 md:py-16 bg-[#F8F9F7]">
      <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <!-- Wizard Progress Bar -->
        <div class="mb-8 max-w-xl mx-auto">
          <div class="flex items-center justify-between text-xs font-bold text-slate-500 mb-2">
            <span id="step-label-1" class="text-[#128F88] flex items-center gap-1.5">
              <span class="w-5 h-5 rounded-full bg-[#128F88] text-white flex items-center justify-center text-[10px]">1</span>
              <span>Account Info</span>
            </span>
            <div class="flex-1 h-0.5 mx-3 bg-slate-200" id="step-bar-1"></div>
            <span id="step-label-2" class="text-slate-400 flex items-center gap-1.5">
              <span class="w-5 h-5 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center text-[10px]" id="step-badge-2">2</span>
              <span>Learning Mode</span>
            </span>
            <div class="flex-1 h-0.5 mx-3 bg-slate-200" id="step-bar-2"></div>
            <span id="step-label-3" class="text-slate-400 flex items-center gap-1.5">
              <span class="w-5 h-5 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center text-[10px]" id="step-badge-3">3</span>
              <span>Class Code / Plan</span>
            </span>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start text-left">
          
          <!-- Left Sidebar Information -->
          <div class="stagger-heading lg:col-span-4 space-y-6">
            <div>
              <span class="text-xs font-bold uppercase tracking-wider text-[#128F88]">Child-Friendly Registration</span>
              <h1 class="text-2xl sm:text-3xl font-extrabold text-[#10243A] tracking-tight mt-1">
                Begin Your 14–Day Free Trial
              </h1>
              <p class="text-xs sm:text-sm text-slate-600 mt-2 font-normal leading-relaxed">
                Connect your school class with an official code, or start your independent learning journey at home.
              </p>
            </div>

            <div class="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm text-xs text-slate-600 space-y-2.5">
              <div class="font-bold text-[#10243A] flex items-center gap-1.5">
                <i data-lucide="shield-check" class="w-4 h-4 text-[#128F88]"></i>
                <span>Myro Guarantee:</span>
              </div>
              <div class="flex items-center gap-2">
                <span class="text-emerald-600 font-bold">&check;</span>
                <span>14 days unrestricted free access</span>
              </div>
              <div class="flex items-center gap-2">
                <span class="text-emerald-600 font-bold">&check;</span>
                <span>Zero credit card required to register</span>
              </div>
              <div class="flex items-center gap-2">
                <span class="text-emerald-600 font-bold">&check;</span>
                <span>Secure school-code verified enrolment</span>
              </div>
              <div class="flex items-center gap-2">
                <span class="text-emerald-600 font-bold">&check;</span>
                <span>Kenya Data Protection Act 2019 compliant</span>
              </div>
            </div>

            <div class="p-3.5 rounded-2xl bg-teal-50/70 border border-teal-200/80 text-[11px] text-teal-900 leading-snug">
              <span class="font-bold">Transparent Pricing:</span> Individual Student plan is <span class="font-bold text-[#128F88]">$7.50/mo</span>. Independent Learning with linked Parent account is <span class="font-bold text-[#128F88]">$12.50/mo</span>. School pilot joining codes cover school tuition.
            </div>

            <div class="text-xs text-slate-500 pt-1">
              Already have an account? <a href="/login" onclick="navigateToRoute('/login'); return false;" class="font-bold text-[#128F88] hover:underline">Sign in to Learner Hub</a>
            </div>
          </div>

          <!-- Wizard Container -->
          <div class="lg:col-span-8 bg-white rounded-3xl border border-slate-200 shadow-editorial p-6 sm:p-8">
            
            <div id="wizard-error-alert" class="hidden mb-5 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-800"></div>

            <!-- ============================================================= -->
            <!-- STEP 1: ACCOUNT INFORMATION                                   -->
            <!-- ============================================================= -->
            <div id="wizard-step-1" class="wizard-step space-y-4">
              <div class="pb-3 border-b border-slate-100">
                <h3 class="text-base sm:text-lg font-bold text-[#10243A]">Step 1: Student Account Details</h3>
                <p class="text-xs text-slate-500">Create your unique username and learning credentials.</p>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1" for="reg-first-name">First Name *</label>
                  <input id="reg-first-name" type="text" required placeholder="e.g. Zawadi" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-[#128F88]" />
                </div>
                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1" for="reg-last-name">Last Name *</label>
                  <input id="reg-last-name" type="text" required placeholder="e.g. Achieng" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-[#128F88]" />
                </div>
              </div>

              <!-- Username with Live Availability Check -->
              <div>
                <div class="flex items-center justify-between mb-1">
                  <label class="block text-xs font-bold text-slate-700" for="reg-username">Preferred Username *</label>
                  <span id="username-status" class="text-[11px] font-semibold text-slate-400">Unique login handle</span>
                </div>
                <div class="relative">
                  <input id="reg-username" type="text" required placeholder="e.g. zawadi_study" oninput="handleUsernameInput(this.value)" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-[#128F88]" />
                  <div id="username-spinner" class="hidden absolute right-3 top-2.5">
                    <div class="w-4 h-4 border-2 border-[#128F88] border-t-transparent rounded-full animate-spin"></div>
                  </div>
                </div>
                <div id="username-feedback" class="mt-1 text-[11px] hidden"></div>
              </div>

              <!-- Email & Password -->
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1" for="reg-email">Student or Guardian Email *</label>
                  <input id="reg-email" type="email" required placeholder="name@example.com" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-[#128F88]" />
                </div>
                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1" for="reg-password">Password (min 6 characters) *</label>
                  <input id="reg-password" type="password" required minlength="6" placeholder="Create a secure password" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-[#128F88]" />
                </div>
              </div>

              <!-- Grade & Country -->
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1" for="reg-grade">Curriculum Grade *</label>
                  <select id="reg-grade" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-[#128F88] bg-white">
                    <option value="Grade 7">Grade 7 (Junior School)</option>
                    <option value="Grade 8" selected>Grade 8 (Junior School)</option>
                    <option value="Grade 9">Grade 9 (KJSEA Candidate)</option>
                    <option value="Grade 6">Grade 6 (KPSEA Candidate)</option>
                    <option value="Grade 10">Grade 10 (Senior School STEM)</option>
                  </select>
                </div>
                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1" for="reg-country">Country of Residence *</label>
                  <select id="reg-country" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-[#128F88] bg-white">
                    <option value="Kenya" selected>Kenya (KICD CBC Active)</option>
                    <option value="Uganda">Uganda (UNEB Curriculum)</option>
                    <option value="Tanzania">Tanzania (NECTA Curriculum)</option>
                    <option value="Rwanda">Rwanda (REB Curriculum)</option>
                    <option value="Other">Other African Country</option>
                  </select>
                </div>
              </div>

              <!-- Agreement Checkbox -->
              <div class="pt-2">
                <label class="flex items-start gap-2.5 text-xs text-slate-600 cursor-pointer">
                  <input id="reg-terms" type="checkbox" required class="mt-0.5 rounded border-slate-300 text-[#128F88] focus:ring-[#128F88]" />
                  <span>
                    I agree to Myro's <a href="/pricing" onclick="navigateToRoute('/pricing'); return false;" class="text-[#128F88] underline">Terms of Service</a> and <a href="/privacy-policy" onclick="navigateToRoute('/privacy-policy'); return false;" class="text-[#128F88] underline">Privacy Policy</a> under the <strong>Kenya Data Protection Act 2019</strong>.
                  </span>
                </label>
              </div>

              <div class="pt-3">
                <button type="button" onclick="validateStep1AndProceed()" class="btn-cta w-full py-3 inline-flex items-center justify-center gap-2 bg-[#128F88] hover:bg-[#0D756F] text-white text-xs sm:text-sm font-semibold rounded-xl shadow-sm transition">
                  <span>Continue to Step 2: Choose How You Learn</span>
                  <i data-lucide="arrow-right" class="w-4 h-4"></i>
                </button>
              </div>
            </div>

            <!-- ============================================================= -->
            <!-- STEP 2: CHOOSE HOW TO LEARN                                   -->
            <!-- ============================================================= -->
            <div id="wizard-step-2" class="wizard-step space-y-5 hidden">
              <div class="pb-3 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h3 class="text-base sm:text-lg font-bold text-[#10243A]">Step 2: Choose How You Learn</h3>
                  <p class="text-xs text-slate-500">Select how your learning will be guided.</p>
                </div>
                <button type="button" onclick="goToWizardStep(1)" class="text-xs font-bold text-[#128F88] hover:underline flex items-center gap-1">
                  <i data-lucide="chevron-left" class="w-3.5 h-3.5"></i>
                  <span>Back to Step 1</span>
                </button>
              </div>

              <!-- 2 Accessible Choices -->
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                <!-- Option A: Join My School -->
                <div onclick="selectLearningMode('school')" class="p-5 rounded-2xl border-2 border-slate-200 hover:border-[#128F88] bg-white cursor-pointer transition shadow-sm hover:shadow-editorial group flex flex-col justify-between">
                  <div>
                    <div class="w-10 h-10 rounded-xl bg-teal-50 text-[#128F88] flex items-center justify-center mb-3 group-hover:bg-[#128F88] group-hover:text-white transition">
                      <i data-lucide="graduation-cap" class="w-5 h-5"></i>
                    </div>
                    <span class="text-[10px] font-bold uppercase tracking-wider text-[#128F88]">Option A</span>
                    <h4 class="text-base font-extrabold text-[#10243A] mt-0.5">Join My School</h4>
                    <p class="text-xs text-slate-600 mt-2 leading-relaxed">
                      "My teacher or school gave me a class joining code." Connect to your school to receive homework assignments, test feedback, and teacher guidance.
                    </p>
                  </div>
                  <div class="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-[#128F88]">
                    <span>Enter Class Code &rarr;</span>
                    <i data-lucide="arrow-right" class="w-4 h-4"></i>
                  </div>
                </div>

                <!-- Option B: Learn Independently -->
                <div onclick="selectLearningMode('independent')" class="p-5 rounded-2xl border-2 border-slate-200 hover:border-[#128F88] bg-white cursor-pointer transition shadow-sm hover:shadow-editorial group flex flex-col justify-between">
                  <div>
                    <div class="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-3 group-hover:bg-blue-600 group-hover:text-white transition">
                      <i data-lucide="book-open" class="w-5 h-5"></i>
                    </div>
                    <span class="text-[10px] font-bold uppercase tracking-wider text-blue-600">Option B</span>
                    <h4 class="text-base font-extrabold text-[#10243A] mt-0.5">Learn Independently</h4>
                    <p class="text-xs text-slate-600 mt-2 leading-relaxed">
                      "I am learning on my own at home with my parent or guardian." Full access to revision modules, practice quizzes, and personal progress tracking.
                    </p>
                  </div>
                  <div class="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-blue-600">
                    <span>Select Home Plan &rarr;</span>
                    <i data-lucide="arrow-right" class="w-4 h-4"></i>
                  </div>
                </div>

              </div>

              <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-500 leading-snug">
                <span class="font-bold text-[#10243A]">Tip:</span> If you are learning independently now and your school joins Myro later, you can easily connect your account using your school's code without losing any of your progress.
              </div>
            </div>

            <!-- ============================================================= -->
            <!-- STEP 3A: JOIN MY SCHOOL WITH VERIFIED CODE                    -->
            <!-- ============================================================= -->
            <div id="wizard-step-3a" class="wizard-step space-y-5 hidden">
              <div class="pb-3 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <span class="text-[10px] font-bold uppercase tracking-wider text-[#128F88]">Step 3A &bull; School-Connected</span>
                  <h3 class="text-base sm:text-lg font-bold text-[#10243A]">Enter School Joining Code</h3>
                  <p class="text-xs text-slate-500">Connect to your official school class with the code from your teacher.</p>
                </div>
                <button type="button" onclick="goToWizardStep(2)" class="text-xs font-bold text-[#128F88] hover:underline flex items-center gap-1">
                  <i data-lucide="chevron-left" class="w-3.5 h-3.5"></i>
                  <span>Change Mode</span>
                </button>
              </div>

              <div class="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/80 text-xs text-amber-900 leading-relaxed">
                <span class="font-bold">Security Rule:</span> A student cannot join by typing arbitrary school names or guessing teacher usernames. You must enter a valid code issued by your teacher (e.g. <span class="font-mono font-bold text-[#10243A]">GWA-8A-2026</span>).
              </div>

              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1" for="reg-school-code">School Joining Code *</label>
                <div class="flex gap-2">
                  <input id="reg-school-code" type="text" placeholder="e.g. GWA-8A-2026" class="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 font-mono text-sm tracking-wider uppercase focus:outline-none focus:border-[#128F88]" />
                  <button type="button" onclick="verifyJoiningCode()" id="btn-verify-code" class="px-4 py-2.5 rounded-xl bg-[#10243A] hover:bg-[#128F88] text-white text-xs font-bold transition">
                    Verify Code
                  </button>
                </div>
                <div id="code-feedback" class="mt-1.5 text-xs hidden"></div>
              </div>

              <!-- Verified School Card (Rendered dynamically) -->
              <div id="verified-school-card" class="hidden p-4 rounded-2xl bg-teal-50 border-2 border-[#128F88] text-xs space-y-2">
                <div class="flex items-center justify-between pb-2 border-b border-teal-200/80">
                  <span class="text-[10px] font-bold uppercase tracking-wider text-[#128F88] flex items-center gap-1">
                    <i data-lucide="check-circle" class="w-3.5 h-3.5"></i>
                    <span>Verified Official School Code</span>
                  </span>
                  <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#128F88] text-white">Active</span>
                </div>
                <div class="font-extrabold text-[#10243A] text-sm" id="card-school-name">Greenwood Academy Nairobi</div>
                <div class="text-slate-600 flex items-center gap-2">
                  <span class="font-bold text-slate-700">Class Stream:</span>
                  <span id="card-class-name">Grade 8A Emerald</span>
                </div>
                <div class="text-slate-600 flex items-center gap-2">
                  <span class="font-bold text-slate-700">Subject / Teacher:</span>
                  <span id="card-teacher-name">Grace Kariuki (Mathematics & Science)</span>
                </div>
              </div>

              <div class="pt-2">
                <button type="button" id="btn-submit-school" onclick="completeRegistrationWithSchool()" disabled class="btn-cta w-full py-3 inline-flex items-center justify-center gap-2 bg-[#128F88] hover:bg-[#0D756F] text-white text-xs sm:text-sm font-semibold rounded-xl shadow-sm transition disabled:opacity-50 disabled:cursor-not-allowed">
                  <span>Confirm & Complete Registration</span>
                  <i data-lucide="check" class="w-4 h-4"></i>
                </button>
              </div>
            </div>

            <!-- ============================================================= -->
            <!-- STEP 3B: LEARN INDEPENDENTLY & PLAN SELECTION                 -->
            <!-- ============================================================= -->
            <div id="wizard-step-3b" class="wizard-step space-y-5 hidden">
              <div class="pb-3 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <span class="text-[10px] font-bold uppercase tracking-wider text-blue-600">Step 3B &bull; Independent Learning</span>
                  <h3 class="text-base sm:text-lg font-bold text-[#10243A]">Select Your Subscription Plan</h3>
                  <p class="text-xs text-slate-500">14-day free trial on all plans. Zero payment required today.</p>
                </div>
                <button type="button" onclick="goToWizardStep(2)" class="text-xs font-bold text-[#128F88] hover:underline flex items-center gap-1">
                  <i data-lucide="chevron-left" class="w-3.5 h-3.5"></i>
                  <span>Change Mode</span>
                </button>
              </div>

              <!-- 2 Plan Options -->
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                
                <!-- Plan A: Student ($7.50) -->
                <div id="card-plan-student" onclick="selectIndependentPlan('student')" class="p-4 rounded-2xl border-2 border-slate-200 hover:border-[#128F88] cursor-pointer transition flex flex-col justify-between">
                  <div>
                    <div class="flex items-center justify-between">
                      <span class="text-[10px] font-bold uppercase tracking-wider text-slate-500">Plan A</span>
                      <span class="text-base font-extrabold text-[#10243A]">$7.50<span class="text-xs text-slate-400 font-normal">/mo</span></span>
                    </div>
                    <h4 class="text-sm font-bold text-[#10243A] mt-1">Myro Student</h4>
                    <p class="text-[11px] text-slate-600 mt-1 leading-snug">
                      1 Student Account & learning dashboard, CBC revision, AI study copilot, practice quizzes.
                    </p>
                  </div>
                  <div class="mt-3 pt-2 border-t border-slate-100 text-[11px] font-bold text-[#128F88] flex items-center gap-1">
                    <span id="plan-check-student" class="hidden">&check; Selected</span>
                    <span id="plan-action-student">Select Plan &rarr;</span>
                  </div>
                </div>

                <!-- Plan B: Independent Learning ($12.50) -->
                <div id="card-plan-independent" onclick="selectIndependentPlan('independent_learning')" class="p-4 rounded-2xl border-2 border-[#128F88] bg-teal-50/30 cursor-pointer transition flex flex-col justify-between relative">
                  <div class="absolute -top-2.5 right-3 bg-[#128F88] text-white text-[9px] font-bold uppercase px-2 py-0.5 rounded-full">
                    Includes 1 Student + 1 Parent
                  </div>
                  <div>
                    <div class="flex items-center justify-between">
                      <span class="text-[10px] font-bold uppercase tracking-wider text-[#128F88]">Plan B</span>
                      <span class="text-base font-extrabold text-[#10243A]">$12.50<span class="text-xs text-slate-400 font-normal">/mo</span></span>
                    </div>
                    <h4 class="text-sm font-bold text-[#10243A] mt-1">Independent & Parent</h4>
                    <p class="text-[11px] text-slate-600 mt-1 leading-snug">
                      Everything in Student + <strong>Dedicated Parent Account</strong> with separate login & Parent Dashboard.
                    </p>
                  </div>
                  <div class="mt-3 pt-2 border-t border-slate-100 text-[11px] font-bold text-[#128F88] flex items-center gap-1">
                    <span id="plan-check-independent">&check; Selected</span>
                    <span id="plan-action-independent" class="hidden">Select Plan &rarr;</span>
                  </div>
                </div>

              </div>

              <!-- Parent Details (Visible when Plan B is selected) -->
              <div id="parent-details-section" class="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3">
                <div class="flex items-center gap-2 pb-2 border-b border-slate-100">
                  <i data-lucide="user-check" class="w-4 h-4 text-[#128F88]"></i>
                  <span class="text-xs font-bold text-[#10243A]">Parent Account Setup (Separate Login Credentials)</span>
                </div>
                <p class="text-[11px] text-slate-500 leading-relaxed">
                  Your parent/guardian will receive separate credentials to log into their dedicated Parent Dashboard at any time.
                </p>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label class="block text-[11px] font-bold text-slate-700 mb-1" for="reg-parent-name">Parent Full Name *</label>
                    <input id="reg-parent-name" type="text" placeholder="e.g. Mary Rotich" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-[#128F88]" />
                  </div>
                  <div>
                    <label class="block text-[11px] font-bold text-slate-700 mb-1" for="reg-parent-email">Parent Email *</label>
                    <input id="reg-parent-email" type="email" placeholder="parent@example.com" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-[#128F88]" />
                  </div>
                </div>

                <div>
                  <label class="block text-[11px] font-bold text-slate-700 mb-1" for="reg-parent-password">Parent Portal Password *</label>
                  <input id="reg-parent-password" type="password" minlength="6" placeholder="Create parent login password" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-[#128F88]" />
                </div>
              </div>

              <div class="pt-2">
                <button type="button" id="btn-submit-indep" onclick="completeRegistrationIndependent()" class="btn-cta w-full py-3 inline-flex items-center justify-center gap-2 bg-[#128F88] hover:bg-[#0D756F] text-white text-xs sm:text-sm font-semibold rounded-xl shadow-sm transition">
                  <span>Complete Registration & Start 14-Day Free Trial</span>
                  <i data-lucide="arrow-right" class="w-4 h-4"></i>
                </button>
              </div>
            </div>

          </div>

        </div>

      </div>
    </div>

    <!-- ======================================================================= -->
    <!-- ROUTE 7: STUDENT LOGIN`;

if (r6Regex.test(html)) {
  html = html.replace(r6Regex, newR6Html);
  console.log('✓ Successfully replaced #page-trial with 3-Step Student Registration Wizard');
} else {
  console.log('! Could not find r6Regex in index.html');
}

fs.writeFileSync('index.html', html, 'utf8');
