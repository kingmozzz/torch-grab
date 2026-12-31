// update_app_kenya.js
// Rewrites app.html for official Kenyan Competency-Based Education (CBE/CBC) architecture

const fs = require('fs');
const path = require('path');

const appFile = path.join(__dirname, 'app.html');
let html = fs.readFileSync(appFile, 'utf8');

console.log('Original app.html size:', html.length);

// 1. Title & Meta
html = html.replace(
  '<title>Myro — Student Learning Platform</title>',
  '<title>Myro — Student Learning Platform (Kenya CBC)</title>'
);

// 2. Sidebar Navigation Updates
html = html.replace(
  '<span class="text-[10px] bg-surface-100 dark:bg-surface-800 text-navy-700 dark:text-navy-300 border border-surface-200/80 dark:border-surface-700/80 px-1.5 py-0.5 rounded font-mono font-bold">YEAR 11</span>',
  '<span id="sidebar-grade-badge" class="text-[10px] bg-teal-50 dark:bg-teal-950/80 text-teal-800 dark:text-teal-300 border border-teal-200/80 dark:border-teal-800 px-1.5 py-0.5 rounded font-mono font-bold">GRADE 8</span>'
);

html = html.replace(
  '<span>Subjects & Specifications</span>',
  '<span>Learning Areas</span>'
);

html = html.replace(
  '<p class="text-[11px] font-medium text-surface-500 dark:text-surface-400">Greenwood Academy</p>',
  '<p class="text-[11px] font-medium text-surface-500 dark:text-surface-400">Greenwood Academy Nairobi</p>'
);

html = html.replace(
  'Step-by-step diagnostic feedback, helpful concept hints, and verifiable GCSE specification mastery.',
  'Step-by-step diagnostic feedback, helpful concept hints, and verifiable Kenyan Competency-Based Education (CBE) mastery.'
);

html = html.replace(
  '<p id="sidebar-user-sub" class="text-[10px] text-surface-400 font-medium truncate">Year 11 Student • Form 11B</p>',
  '<p id="sidebar-user-sub" class="text-[10px] text-surface-400 font-medium truncate">Grade 8 Junior School • Class 8A</p>'
);

html = html.replace(
  'mohamed.naser@greenwood.sch.uk',
  'mohamed.naser@greenwood.ac.ke'
);

// 3. Top Header Updates
html = html.replace(
  '<span id="top-header-subtitle" class="hidden xl:inline text-xs font-semibold text-surface-500 dark:text-surface-400 truncate max-w-xs">Greenwood Secondary • Year 11 GCSE</span>',
  '<span id="top-header-subtitle" class="hidden xl:inline text-xs font-semibold text-surface-500 dark:text-surface-400 truncate max-w-xs">Greenwood Academy Nairobi • Grade 8 Junior School</span>'
);

// 4. Learner Hub Hero Banner Updates
html = html.replace(
  '<span id="home-school-badge" class="text-xs text-slate-300 font-medium">Greenwood Secondary • GCSE Academic Pathway</span>',
  '<span id="home-school-badge" class="text-xs text-slate-300 font-medium">Greenwood Academy Nairobi • Kenyan Competency-Based Education</span>'
);

html = html.replace(
  'Welcome back. You’re on a <strong class="text-amber-300 font-semibold">14-day study streak</strong>. Review your immediate homework deadlines and continue your GCSE curriculum revision below.',
  'Welcome back. You’re on a <strong class="text-amber-300 font-semibold">14-day study streak</strong>. Review your immediate homework deadlines and continue your Kenyan CBC curriculum revision below.'
);

html = html.replace(
  'Mathematics (Higher Tier) • Unit 3: Quadratic Factorisation',
  'Mathematics (Grade 8) • Unit: Linear Equations & Commercial Arithmetic in KES'
);

html = html.replace(
  '<span class="text-[10px] font-bold uppercase tracking-wider text-surface-400 block mb-0.5">GCSE TERM PROGRESS</span>',
  '<span class="text-[10px] font-bold uppercase tracking-wider text-surface-400 block mb-0.5">JUNIOR SCHOOL PROGRESS</span>'
);

// 5. Replace AppState Dataset (Kenyan CBC Subjects & Details)
const kenyanSubjectsDataset = `      // Kenyan Competency-Based Education (Junior School Grades 7-9 & Assessments)
      subjects: [
        {
          id: 'maths',
          name: 'Mathematics',
          spec: 'KICD Junior School Design — Grade 8',
          teacher: 'Mwalimu Omondi',
          category: 'core',
          progressKey: 'maths',
          unitsCount: 5,
          activeTask: 'Linear Equations & KES Commercial Math',
          units: [
            { title: 'Strand 1: Numbers & Commercial Arithmetic in KES', status: 'Mastered', progress: 100 },
            { title: 'Strand 2: Linear Equations with Fractional Coefficients', status: 'Mastered', progress: 100 },
            { title: "Strand 3: Pythagoras' Theorem & Coordinate Geometry", status: 'In Progress', progress: 88 },
            { title: 'Strand 4: Surface Area & Volume of Cylinders', status: 'Queued', progress: 0 },
            { title: 'Strand 5: Data Handling, Statistics & Mean/Median', status: 'Queued', progress: 0 }
          ]
        },
        {
          id: 'integrated-science',
          name: 'Integrated Science',
          spec: 'KICD Junior School Design — Grade 8',
          teacher: 'Mwalimu Wanjala',
          category: 'science',
          progressKey: 'integrated-science',
          unitsCount: 5,
          activeTask: 'Cell Biology & Mixtures Separation',
          units: [
            { title: 'Strand 1: Living Things – Cell Structures & Microscopy', status: 'Mastered', progress: 100 },
            { title: 'Strand 2: Matter – Immiscible Liquids & Separating Funnel', status: 'Mastered', progress: 95 },
            { title: 'Strand 3: Energy – Heat Transfer & Convection Currents', status: 'In Progress', progress: 84 },
            { title: 'Strand 4: Human Digestive & Respiratory Systems', status: 'In Progress', progress: 75 },
            { title: 'Strand 5: Force, Atmospheric Pressure & Hydraulics', status: 'Queued', progress: 0 }
          ]
        },
        {
          id: 'pre-technical',
          name: 'Pre-Technical Studies',
          spec: 'KICD Junior School Design — Grade 8',
          teacher: 'Mwalimu Kariuki',
          category: 'technical',
          progressKey: 'pre-technical',
          unitsCount: 5,
          activeTask: 'Workshop Safety & Measuring Tools',
          units: [
            { title: 'Strand 1: Workshop Safety Protocols & PPE Standards', status: 'Mastered', progress: 100 },
            { title: 'Strand 2: Measuring Instruments (Vernier Calliper & Micrometer)', status: 'Mastered', progress: 90 },
            { title: 'Strand 3: Materials – Ferrous vs Non-Ferrous Metals', status: 'In Progress', progress: 80 },
            { title: 'Strand 4: Electrical Circuits & Resistor Components', status: 'In Progress', progress: 70 },
            { title: 'Strand 5: Computing Systems & Flowchart Algorithms', status: 'Queued', progress: 0 }
          ]
        },
        {
          id: 'agriculture',
          name: 'Agriculture & Nutrition',
          spec: 'KICD Junior School Design — Grade 8',
          teacher: 'Mwalimu Chebet',
          category: 'agriculture',
          progressKey: 'agriculture',
          unitsCount: 4,
          activeTask: 'Soil Conservation & Livestock Parasites',
          units: [
            { title: 'Strand 1: Soil Conservation – Fanya Juu Terraces & Mulching', status: 'Mastered', progress: 100 },
            { title: 'Strand 2: Crop Production – Sukuma Wiki Nursery Care', status: 'Mastered', progress: 90 },
            { title: 'Strand 3: Animal Production – Brown Ear Ticks & ECF Control', status: 'In Progress', progress: 86 },
            { title: 'Strand 4: Human Nutrition & Nutrient Deficiency Prevention', status: 'Queued', progress: 0 }
          ]
        },
        {
          id: 'kiswahili',
          name: 'Kiswahili Sanifu',
          spec: 'KICD Muhtasari wa Kiswahili — Darasa la 8',
          teacher: 'Mwalimu Mwangi',
          category: 'languages',
          progressKey: 'kiswahili',
          unitsCount: 4,
          activeTask: 'Sarufi: Ngeli za Nomino & Methali',
          units: [
            { title: 'Mada 1: Sarufi – Ngeli za Nomino (A-WA, KI-VI, U-I)', status: 'Mastered', progress: 100 },
            { title: 'Mada 2: Vitenzi na Nyakati za Lugha', status: 'Mastered', progress: 95 },
            { title: 'Mada 3: Fasihi Simulizi na Muktadha wa Methali za Jamii', status: 'In Progress', progress: 92 },
            { title: 'Mada 4: Ufahamu na Uandishi wa Insha za Kubuni', status: 'In Progress', progress: 85 }
          ]
        },
        {
          id: 'social-studies',
          name: 'Social Studies',
          spec: 'KICD Junior School Design — Grade 8',
          teacher: 'Mwalimu Atieno',
          category: 'humanities',
          progressKey: 'social-studies',
          unitsCount: 4,
          activeTask: 'Constitution of Kenya (2010) & Arms of Gov',
          units: [
            { title: 'Strand 1: Physical Environment of Eastern Africa', status: 'Mastered', progress: 100 },
            { title: 'Strand 2: Governance & The Constitution of Kenya (2010)', status: 'Mastered', progress: 90 },
            { title: 'Strand 3: Devolution & The 47 County Governments', status: 'In Progress', progress: 85 },
            { title: 'Strand 4: Regional Economic Integration (EAC)', status: 'Queued', progress: 0 }
          ]
        },
        {
          id: 'kpsea-prep',
          name: 'KPSEA Preparation',
          spec: 'KNEC Kenya Primary School Education Assessment',
          teacher: 'Mwalimu Mutua',
          category: 'assessment',
          progressKey: 'kpsea-prep',
          unitsCount: 3,
          activeTask: 'Grade 6 National Assessment Simulation',
          units: [
            { title: 'Module 1: Upper Primary Mathematics & Problem Solving', status: 'Mastered', progress: 100 },
            { title: 'Module 2: Science & Environmental Diagnostic Tasks', status: 'Mastered', progress: 90 },
            { title: 'Module 3: KNEC Formative & Summative Rubric Practice', status: 'In Progress', progress: 85 }
          ]
        },
        {
          id: 'kjsea-prep',
          name: 'KJSEA Preparation',
          spec: 'KNEC Kenya Junior School Education Assessment',
          teacher: 'Mwalimu Kamau',
          category: 'assessment',
          progressKey: 'kjsea-prep',
          unitsCount: 3,
          activeTask: 'Grade 9 National Assessment Simulation',
          units: [
            { title: 'Module 1: Integrated Science & Mathematics Simulation', status: 'In Progress', progress: 80 },
            { title: 'Module 2: Pre-Technical & Creative Arts Summative Assessment', status: 'In Progress', progress: 75 },
            { title: 'Module 3: KNEC 4-Level Performance Descriptors Diagnostic', status: 'In Progress', progress: 70 }
          ]
        }
      ],`;

html = html.replace(/\/\/ Enrolled Subjects Dataset\s*subjects:\s*\[[\s\S]*?\n\s*\],\n/m, kenyanSubjectsDataset + '\n');

// 6. Update subjectProgress in AppState
html = html.replace(/subjectProgress:\s*\{[\s\S]*?\},/m, `subjectProgress: {
        maths: 88,
        'integrated-science': 84,
        'pre-technical': 80,
        agriculture: 86,
        kiswahili: 92,
        'social-studies': 85,
        'kpsea-prep': 85,
        'kjsea-prep': 78
      },`);

// 7. Update quiz-subject-select in Revision Centre
const newQuizSelect = `<select id="quiz-subject-select" onchange="changeQuizSubject(this.value)" class="text-xs font-bold bg-surface-100 dark:bg-surface-800 text-surface-800 dark:text-surface-200 px-3 py-1.5 rounded-lg border border-surface-200 dark:border-surface-700 cursor-pointer">
                      <option value="all">All Learning Areas (CBC Mixed Diagnostic)</option>
                      <option value="maths">Mathematics (Grade 8 Linear & KES Commercial)</option>
                      <option value="integrated-science">Integrated Science (Cells, Mixtures & Energy)</option>
                      <option value="pre-technical">Pre-Technical Studies (Safety, Tools & Circuits)</option>
                      <option value="agriculture">Agriculture & Nutrition (Soil, Crops & Parasites)</option>
                      <option value="kiswahili">Kiswahili Sanifu (Sarufi, Ngeli & Methali)</option>
                      <option value="social-studies">Social Studies (East Africa & 2010 Constitution)</option>
                      <option value="kpsea-prep">KPSEA Preparation (Grade 6 Candidate Diagnostics)</option>
                      <option value="kjsea-prep">KJSEA Preparation (Grade 9 Candidate Simulation)</option>
                      <option value="biology">Senior STEM: Biology (Cell Physiology & Osmosis)</option>
                      <option value="chemistry">Senior STEM: Chemistry (Atomic Structure & Bonding)</option>
                    </select>`;

html = html.replace(/<select id="quiz-subject-select"[\s\S]*?<\/select>/m, newQuizSelect);

// 8. Update config-subject in modal-revision-config
const newConfigSubject = `<select id="config-subject" onchange="updateConfigTopics(this.value)" class="w-full px-3.5 py-2.5 rounded-xl border border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-950 font-bold text-surface-900 dark:text-white cursor-pointer focus:ring-2 focus:ring-purple-500 outline-none">
            <option value="all">All Learning Areas (CBC Mixed Diagnostic)</option>
            <option value="maths">Mathematics (Grade 8 Linear & KES Commercial)</option>
            <option value="integrated-science">Integrated Science (Cells, Mixtures & Energy)</option>
            <option value="pre-technical">Pre-Technical Studies (Safety, Tools & Circuits)</option>
            <option value="agriculture">Agriculture & Nutrition (Soil, Crops & Parasites)</option>
            <option value="kiswahili">Kiswahili Sanifu (Sarufi, Ngeli & Methali)</option>
            <option value="social-studies">Social Studies (East Africa & 2010 Constitution)</option>
            <option value="kpsea-prep">KPSEA Preparation (Grade 6 Candidate Diagnostics)</option>
            <option value="kjsea-prep">KJSEA Preparation (Grade 9 Candidate Simulation)</option>
            <option value="biology">Senior STEM: Biology (Cell Physiology & Osmosis)</option>
            <option value="chemistry">Senior STEM: Chemistry (Atomic Structure & Bonding)</option>
          </select>`;

html = html.replace(/<select id="config-subject"[\s\S]*?<\/select>/m, newConfigSubject);

// 9. Update Difficulty levels in config modal
const newDifficultySelect = `<select id="config-difficulty" class="w-full px-3.5 py-2.5 rounded-xl border border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-950 font-medium text-surface-900 dark:text-white cursor-pointer focus:ring-2 focus:ring-purple-500 outline-none">
              <option value="all">All Competency Levels</option>
              <option value="Foundational">Foundational Competency</option>
              <option value="Intermediate">Intermediate Competency</option>
              <option value="Advanced">Advanced / Critical Problem Solving</option>
            </select>`;

html = html.replace(/<select id="config-difficulty"[\s\S]*?<\/select>/m, newDifficultySelect);

// 10. Update Revision Completion Card to show CBC Performance Level (EE, ME, AE, BE)
html = html.replace(
  'Authentic UK GCSE Curriculum revision recorded. Active time, accuracy, and XP have been verified and added to your scholarship record.',
  'Authentic Kenyan Competency-Based Education (CBE) revision recorded. Active time, competency descriptors (EE/ME/AE/BE), and verified XP added to your academic record.'
);

// 11. Update AI Study Copilot Header & Guidelines
html = html.replace(
  '<span>Year 11 GCSE Specification</span>',
  '<span id="copilot-curriculum-badge">Kenyan Competency-Based Education (CBE)</span>'
);

html = html.replace(
  'Myro provides curriculum-aligned academic assistance for Years 7–12. Always verify step-by-step working against your course specification.',
  'Myro provides curriculum-aligned academic assistance for Kenyan Competency-Based Education (Grades 1–12). English & Kiswahili Sanifu supported.'
);

// 12. Update submitMyroChat() to handle Kenyan CBC curriculum in English and Kiswahili
const kenyanCopilotChatScript = `    function submitMyroChat() {
      const input = document.getElementById('myro-input-field');
      if (!input || !input.value.trim()) return;
      const userText = input.value.trim();
      input.value = '';

      const container = document.getElementById('myro-dynamic-messages');
      if (!container) return;

      const initials = AppState.student.initials || 'ST';

      // Student message
      const userMsgHtml = \`
        <div class="flex items-start justify-end gap-3 max-w-2xl ml-auto animate-fadeSlideUp">
          <div class="bg-navy-700 text-white p-3.5 rounded-2xl rounded-tr-none text-xs sm:text-sm font-medium leading-relaxed shadow-xs">
            \${userText}
          </div>
          <div class="w-8 h-8 rounded-xl bg-surface-900 dark:bg-surface-100 text-white dark:text-surface-900 font-extrabold text-xs flex items-center justify-center flex-shrink-0 shadow-xs mt-0.5">
            \${initials}
          </div>
        </div>
      \`;
      container.insertAdjacentHTML('beforeend', userMsgHtml);

      // Temporary Thinking Indicator
      const thinkingHtml = \`
        <div id="myro-thinking-bubble" class="flex items-center gap-1.5 p-3 rounded-2xl bg-white dark:bg-surface-900 border border-surface-200/90 dark:border-surface-800 text-iris-500 w-20 shadow-xs animate-fadeIn">
          <span class="w-1.5 h-1.5 rounded-full bg-iris-500 animate-bounce"></span>
          <span class="w-1.5 h-1.5 rounded-full bg-iris-500 animate-bounce [animation-delay:0.15s]"></span>
          <span class="w-1.5 h-1.5 rounded-full bg-iris-500 animate-bounce [animation-delay:0.3s]"></span>
        </div>
      \`;
      container.insertAdjacentHTML('beforeend', thinkingHtml);

      // Intelligent Socratic Assistant Response for Kenyan CBC
      let replyTitle = "Myro Academic Guidance (Kenyan CBC)";
      let replyBody = "";

      const lower = userText.toLowerCase();

      // Kiswahili requests
      if (lower.includes('kiswahili') || lower.includes('ngeli') || lower.includes('kiti') || lower.includes('nomino') || lower.includes('methali') || lower.includes('habari') || lower.includes('vitenzi')) {
        replyTitle = "Uchambuzi wa Sarufi ya Kiswahili Sanifu (KICD)";
        replyBody = \`
          <p><strong>Habari \${AppState.student.firstName || 'mwanafunzi'}!</strong> Karibu kwenye mafunzo ya Kiswahili Sanifu chini ya Mtaala wa Umilisi (CBC):</p>
          <ul class="space-y-2 mt-2 list-disc list-inside">
            <li><strong>Ngeli ya KI-VI:</strong> Hujumuisha nomino zinazoanza na <em>ki-</em> au <em>ch-</em> katika umoja na <em>vi-</em> au <em>vy-</em> katika wingi.
              <br><span class="text-teal-600 dark:text-teal-400 text-xs font-mono">Mfano: Kiti hiki kilichonunuliwa kimependeza (Umoja) &rarr; Viti hivi vilivyonunuliwa vimependeza (Wingi).</span>
            </li>
            <li><strong>Upatanisho wa Kisarufi:</strong> Viambishi ngeli lazima vipatane katika kivumishi na kitenzi.</li>
            <li><strong>Methali:</strong> "Asiyesikia la mkuu huvunjika guu" hutukumbusha kuthamini mawaidha ya wazazi na walimu.</li>
          </ul>
          <p class="mt-2 text-surface-500">Je, ungependa tufanye zoezi fupi la upatanisho wa ngeli nyingine kama vile A-WA au U-I?</p>
        \`;
      } 
      // Mathematics & KES Financial
      else if (lower.includes('linear') || lower.includes('equation') || lower.includes('kes') || lower.includes('shilling') || lower.includes('profit') || lower.includes('percentage') || lower.includes('math')) {
        replyTitle = "Grade 8 Mathematics: Linear Equations & Financial Arithmetic";
        replyBody = \`
          <p>Let's examine how to solve linear equations and commercial arithmetic in Kenyan Shillings (KES):</p>
          <ol class="list-decimal list-inside space-y-1 mt-2">
            <li><strong>Equation Solving:</strong> For <em>(3x - 5) / 4 = 7</em>, multiply both sides by 4 to clear the denominator: 3x - 5 = 28. Then add 5 (3x = 33) and divide by 3: <strong>x = 11</strong>.</li>
            <li><strong>Commercial Profit in KES:</strong> Always calculate profit on the Cost Price (CP), not the Selling Price (SP).
              <br><span class="text-teal-600 dark:text-teal-400 font-mono text-xs">Percentage Profit = [(SP - CP) / CP] &times; 100%</span>
            </li>
            <li><strong>Practical Example:</strong> If farm inputs cost KES 12,000 and harvest sells for KES 15,000, profit = KES 3,000. Percentage profit = (3,000 / 12,000) &times; 100% = <strong>25%</strong>.</li>
          </ol>
          <p class="mt-2 text-surface-500">Would you like to try a question on simple interest or coordinate geometry?</p>
        \`;
      }
      // Integrated Science
      else if (lower.includes('science') || lower.includes('cell') || lower.includes('mixture') || lower.includes('separation') || lower.includes('kerosene') || lower.includes('convection') || lower.includes('digest')) {
        replyTitle = "Grade 8 Integrated Science: Matter & Cellular Systems";
        replyBody = \`
          <p>Under the KICD Junior School Integrated Science curriculum design:</p>
          <ul class="list-disc list-inside space-y-1.5 mt-2">
            <li><strong>Separation of Immiscible Liquids:</strong> Kerosene and water do not mix and form two distinct layers. A <strong>separating funnel</strong> drains the denser liquid (water) through the tap, leaving kerosene behind.</li>
            <li><strong>Plant vs Animal Cells:</strong> Plant cells contain a rigid outer <strong>cellulose cell wall</strong>, large central permanent vacuole, and chloroplasts. Animal cells have only a flexible cell membrane.</li>
            <li><strong>Thermal Energy Convection:</strong> Sea breezes along the Kenyan coast in Mombasa are convection currents driven by density changes as land warms faster than ocean water during daylight.</li>
          </ul>
          <p class="mt-2 text-surface-500">What specific laboratory procedure or scientific concept would you like to review next?</p>
        \`;
      }
      // Pre-Technical Studies
      else if (lower.includes('pre-technical') || lower.includes('safety') || lower.includes('tools') || lower.includes('vernier') || lower.includes('metal') || lower.includes('circuit')) {
        replyTitle = "Grade 8 Pre-Technical Studies: Workshop Practices & Materials";
        replyBody = \`
          <p>Here are key foundational competencies for Pre-Technical Studies:</p>
          <ul class="list-disc list-inside space-y-1.5 mt-2">
            <li><strong>Personal Protective Equipment (PPE):</strong> Safety goggles are mandatory during bench grinding and metal shaping to protect eyes from high-velocity swarf and projectile particles.</li>
            <li><strong>Precision Measuring Tools:</strong> A <strong>Vernier calliper</strong> measures external and internal diameters with precision up to 0.02 mm.</li>
            <li><strong>Ferrous vs Non-Ferrous Metals:</strong> Ferrous metals contain iron and are magnetic (cast iron, mild steel). Non-ferrous metals contain no iron and are non-magnetic (aluminium, copper, brass).</li>
          </ul>
          <p class="mt-2 text-surface-500">Would you like guidance on circuit diagrams, resistors, or computer flowcharts?</p>
        \`;
      }
      // General Inquiry
      else {
        replyTitle = "Myro Academic Guidance (Kenyan CBC)";
        replyBody = \`
          <p>Habari! I am your Myro AI Study Copilot, calibrated to the <strong>Kenyan Competency-Based Education (CBE)</strong> curriculum designs across Junior and Senior School.</p>
          <ul class="list-disc list-inside space-y-1 mt-2">
            <li><strong>Junior School (Grades 7–9):</strong> Mathematics, Integrated Science, Pre-Technical Studies, Agriculture, Kiswahili Sanifu, and Social Studies.</li>
            <li><strong>National Assessment Prep:</strong> Formative and summative diagnostic practice for <strong>KPSEA</strong> (Grade 6) and <strong>KJSEA</strong> (Grade 9).</li>
            <li><strong>Senior School Pathways:</strong> STEM (Pure & Applied Sciences), Social Sciences, and Arts & Sports Science.</li>
          </ul>
          <p class="mt-2 text-surface-500">What learning area or concept can I help you master today?</p>
        \`;
      }

      setTimeout(() => {
        const thinking = document.getElementById('myro-thinking-bubble');
        if (thinking) thinking.remove();

        const myroMsgHtml = \`
          <div class="flex items-start gap-3.5 max-w-2xl animate-fadeSlideUp">
            <div class="w-8 h-8 rounded-xl bg-iris-600 text-white flex items-center justify-center font-extrabold text-xs flex-shrink-0 shadow-xs mt-0.5">
              M
            </div>
            <div class="space-y-1 flex-1">
              <div class="bg-white dark:bg-surface-900 p-4 rounded-2xl rounded-tl-none border border-surface-200/90 dark:border-surface-800 text-surface-800 dark:text-surface-200 text-xs sm:text-sm leading-relaxed shadow-xs">
                <div class="font-extrabold text-iris-600 dark:text-iris-400 text-xs mb-1">\${replyTitle}</div>
                \${replyBody}
              </div>
              <span class="text-[10px] text-surface-400 pl-1">Myro • Kenyan CBC Study Copilot</span>
            </div>
          </div>
        \`;
        container.insertAdjacentHTML('beforeend', myroMsgHtml);
        container.scrollTop = container.scrollHeight;
        lucide.createIcons();
      }, 500);
    }`;

html = html.replace(/function submitMyroChat\(\) \{[\s\S]*?container\.insertAdjacentHTML\('beforeend', myroMsgHtml\);[\s\S]*?\}, 500\);\s*\}/m, kenyanCopilotChatScript);

// Save updated app.html
fs.writeFileSync(appFile, html, 'utf8');
console.log('Successfully updated app.html with Kenyan Competency-Based Education architecture!');
console.log('New app.html size:', html.length);
