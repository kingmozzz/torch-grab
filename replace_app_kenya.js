const fs = require('fs');

let content = fs.readFileSync('app.html', 'utf8');

const replacements = [
  // Title
  [
    '<title>Myro — Intelligent UK GCSE Learning & Revision Platform</title>',
    '<title>Myro — Intelligent CBC Learning & Revision Platform | Kenya</title>'
  ],
  // Header / top bar
  [
    'Year 11 • Form 11B',
    'Grade 8 • Class 8A'
  ],
  [
    '<div class="text-[10px] font-bold uppercase tracking-wider text-slate-400">GCSE Term Progress</div>',
    '<div class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Term 2 CBC Progress</div>'
  ],
  [
    '<span>Daily GCSE Diagnostic</span>',
    '<span>Daily CBC Diagnostic</span>'
  ],
  [
    '<div class="text-xs font-bold text-surface-900 dark:text-white">5-Question Daily GCSE Diagnostic</div>',
    '<div class="text-xs font-bold text-surface-900 dark:text-white">5-Question Daily CBC Diagnostic</div>'
  ],
  [
    '<!-- 3. Clean Quick Jump Row: Enrolled GCSE Subjects (Single spacious strip — NOT a heavy grid) -->',
    '<!-- 3. Clean Quick Jump Row: Enrolled CBC Learning Areas (Single spacious strip — NOT a heavy grid) -->'
  ],
  [
    'Full secondary/GCSE curriculum for Years 7 to 12',
    'Full Kenyan 2–6–3–3 CBC Curriculum (KICD Aligned)'
  ],
  [
    '<p class="text-xs text-surface-500">Year 11 GCSE Pathway • Greenwood Academy</p>',
    '<p class="text-xs text-surface-500">Grade 8 Junior School • Greenwood Academy Nairobi</p>'
  ],
  [
    '<span id="ws-spec-pill" class="text-[10px] text-surface-400 font-mono hidden md:inline">Edexcel 1MA1</span>',
    '<span id="ws-spec-pill" class="text-[10px] text-surface-400 font-mono hidden md:inline">KICD JSS-MAT-08</span>'
  ],
  // Settings profile
  [
    '<p id="settings-profile-sub" class="text-xs text-surface-500">Greenwood Secondary School • Year 11 • Form 11B</p>',
    '<p id="settings-profile-sub" class="text-xs text-surface-500">Greenwood Academy Nairobi • Grade 8 • Class 8A</p>'
  ],
  [
    '<input id="settings-year-group" type="text" value="Year 11" disabled class="w-full px-3 py-2 rounded-xl text-xs bg-surface-100 dark:bg-surface-800 border border-surface-200 dark:border-surface-700 text-surface-500 cursor-not-allowed">',
    '<input id="settings-year-group" type="text" value="Grade 8" disabled class="w-full px-3 py-2 rounded-xl text-xs bg-surface-100 dark:bg-surface-800 border border-surface-200 dark:border-surface-700 text-surface-500 cursor-not-allowed">'
  ],
  [
    '<input id="settings-pathway" type="text" value="GCSE Academic Pathway (Final Revision & Mocks)" disabled class="w-full px-3 py-2 rounded-xl text-xs bg-surface-100 dark:bg-surface-800 border border-surface-200 dark:border-surface-700 text-surface-500 cursor-not-allowed">',
    '<input id="settings-pathway" type="text" value="Junior School (JSS) CBC Curriculum (KICD Aligned)" disabled class="w-full px-3 py-2 rounded-xl text-xs bg-surface-100 dark:bg-surface-800 border border-surface-200 dark:border-surface-700 text-surface-500 cursor-not-allowed">'
  ],
  // Progress page
  [
    '<p class="text-xs text-surface-500">Mohamed Naser • Year 11 GCSE Performance • Greenwood</p>',
    '<p class="text-xs text-surface-500">Mohamed • Grade 8 Junior School Performance • Greenwood Academy</p>'
  ],
  [
    '<span class="text-xs font-bold bg-surface-100 dark:bg-surface-800 text-surface-800 dark:text-surface-200 px-2.5 py-1 rounded-lg">Form 11B</span>',
    '<span class="text-xs font-bold bg-surface-100 dark:bg-surface-800 text-surface-800 dark:text-surface-200 px-2.5 py-1 rounded-lg">Class 8A</span>'
  ],
  [
    '<p class="text-[11px] text-surface-500">Year 11 GCSE Sprint • Active</p>',
    '<p class="text-[11px] text-surface-500">Term 2 CBC Assessment Sprint • Active</p>'
  ],
  [
    '<span class="text-[10px] uppercase font-bold text-brand-600">Year 11 Benchmark</span>',
    '<span class="text-[10px] uppercase font-bold text-brand-600">Grade 8 National Benchmark</span>'
  ],
  // Leaderboards
  [
    'Form 11B Standings, Year 11 Cohort, House Competition & Honors Shelf',
    'Class 8A Standings, Grade 8 Cohort, House Competition & Honors Shelf'
  ],
  [
    '<p class="text-xs text-surface-500">Year 11 GCSE cohort standings • Celebrate consistency and scholarship</p>',
    '<p class="text-xs text-surface-500">Grade 8 CBC cohort standings • Celebrate consistency and scholarship</p>'
  ],
  [
    `<button onclick="switchLeaderboardScope('form11b', this)" class="lb-scope-btn px-3 py-1 rounded-lg text-xs font-semibold bg-brand-600 text-white shadow-sm">Form 11B (Class)</button>`,
    `<button onclick="switchLeaderboardScope('form11b', this)" class="lb-scope-btn px-3 py-1 rounded-lg text-xs font-semibold bg-brand-600 text-white shadow-sm">Class 8A</button>`
  ],
  [
    `<button onclick="switchLeaderboardScope('year11', this)" class="lb-scope-btn px-3 py-1 rounded-lg text-xs font-semibold text-surface-600 dark:text-surface-400 hover:text-surface-900 dark:hover:text-white">Year 11 Cohort</button>`,
    `<button onclick="switchLeaderboardScope('year11', this)" class="lb-scope-btn px-3 py-1 rounded-lg text-xs font-semibold text-surface-600 dark:text-surface-400 hover:text-surface-900 dark:hover:text-white">Grade 8 Cohort</button>`
  ],
  [
    'Mohamed Naser (Form 11B)',
    'Mohamed (Class 8A)'
  ],
  // Copilot initial message
  [
    "Feel free to paste a homework question you're stuck on, request revision help on an upcoming GCSE test, or ask me to explain any difficult concept from your Year 11 lessons.",
    "Feel free to paste a homework question you're stuck on, request revision help on an upcoming CBC assessment or KJSEA prep, or ask me to explain any difficult concept from your Grade 8 lessons in English or Kiswahili Sanifu."
  ],
  // Homework submission
  [
    "Multiple choice and numerical answers are instantly verified against the UK GCSE marking criteria. Extended and short-answer questions are transmitted directly to your subject teacher for grading and written feedback.",
    "Multiple choice and numerical answers are instantly verified against KICD/KNEC competency criteria. Extended and practical questions are transmitted directly to your subject teacher for rubric grading (EE, ME, AE, BE) and feedback."
  ],
  [
    '<p id="modal-asg-teacher-spec" class="text-xs text-surface-500">Mr. Harrison • Edexcel Higher GCSE (1MA1)</p>',
    '<p id="modal-asg-teacher-spec" class="text-xs text-surface-500">Mwalimu Omondi • KICD Grade 8 Mathematics (JSS-MAT)</p>'
  ],
  [
    '<span id="modal-sub-spec-code" class="text-[10px] font-mono font-bold bg-brand-100 dark:bg-brand-950 text-brand-700 dark:text-brand-300 px-2 py-0.5 rounded">EDEXCEL GCSE (1MA1)</span>',
    '<span id="modal-sub-spec-code" class="text-[10px] font-mono font-bold bg-brand-100 dark:bg-brand-950 text-brand-700 dark:text-brand-300 px-2 py-0.5 rounded">KICD CBC (JSS-MAT-08)</span>'
  ],
  // Custom revision session modal
  [
    'UK GCSE Curriculum Pre-session Customisation (Subject, Topic, Difficulty, Count)',
    'Kenyan CBC Curriculum Pre-session Customisation (Learning Area, Strand, Sub-strand, Count)'
  ],
  [
    '<p class="text-xs text-surface-500">Tailor GCSE curriculum questions to your current study priorities</p>',
    '<p class="text-xs text-surface-500">Tailor KICD CBC curriculum questions to your current study priorities</p>'
  ],
  // Account modal
  [
    '<!-- Account 1: Mohamed Naser (Active Year 11 Scholar) -->',
    '<!-- Account 1: Mohamed (Active Grade 8 Scholar) -->'
  ],
  [
    '<p class="text-xs text-surface-500">Year 11 • Form 11B • Greenwood Secondary</p>',
    '<p class="text-xs text-surface-500">Grade 8 • Class 8A • Greenwood Academy Nairobi</p>'
  ],
  [
    '<p class="text-xs text-surface-500">Year 10 • Form 10A • Greenwood Secondary</p>',
    '<p class="text-xs text-surface-500">Grade 7 • Class 7B • Greenwood Academy Nairobi</p>'
  ],
  // Dropdown options for Year / Grade
  [
    `<option value="Year 7">Year 7 (KS3)</option>
                    <option value="Year 8">Year 8 (KS3)</option>
                    <option value="Year 9">Year 9 (KS3)</option>
                    <option value="Year 10">Year 10 (GCSE)</option>
                    <option value="Year 11" selected>Year 11 (GCSE)</option>
                    <option value="Year 12">Year 12 (A-Level)</option>`,
    `<option value="Grade 6">Grade 6 (Upper Primary - KPSEA)</option>
                    <option value="Grade 7">Grade 7 (Junior School)</option>
                    <option value="Grade 8" selected>Grade 8 (Junior School)</option>
                    <option value="Grade 9">Grade 9 (Junior School - KJSEA)</option>
                    <option value="Grade 10">Grade 10 (Senior School STEM)</option>
                    <option value="Grade 11">Grade 11 (Senior School)</option>
                    <option value="Grade 12">Grade 12 (Senior School)</option>`
  ],
  // AppState defaults
  [
    `// Global Student & Academic State (Mohamed Naser • Year 11)
  const AppState = {
    student: {
      name: 'Mohamed Naser',
      preferredName: 'Mohamed',
      initials: 'MN',
      avatarColor: 'bg-emerald-600',
      school: 'Greenwood Secondary School',
      year: 'Year 11',
      form: 'Form 11B',
      academicPathway: 'GCSE Academic Pathway (Final Revision & Mocks)',`,
    `// Global Student & Academic State (Mohamed • Grade 8 Junior School)
  const AppState = {
    student: {
      name: 'Mohamed Naser',
      preferredName: 'Mohamed',
      initials: 'MN',
      avatarColor: 'bg-emerald-600',
      school: 'Greenwood Academy Nairobi',
      year: 'Grade 8',
      form: 'Class 8A',
      academicPathway: 'Junior School (JSS) CBC Curriculum (KICD Aligned)',`
  ],
  // Subject specs
  [
    "spec: 'Edexcel Higher GCSE (1MA1)',",
    "spec: 'KICD Grade 8 Mathematics (JSS-MAT)',"
  ],
  [
    "spec: 'AQA Combined Science: Trilogy (8464)',",
    "spec: 'KICD Grade 8 Integrated Science (JSS-SCI)',"
  ],
  [
    "spec: 'AQA GCSE English Literature (8702)',",
    "spec: 'KICD Grade 8 English Language (JSS-ENG)',"
  ],
  [
    "spec: 'AQA Physics (8463) / Combined Science',",
    "spec: 'KICD Grade 8 Pre-Technical Studies (JSS-PTE)',"
  ],
  [
    "spec: 'Edexcel GCSE History (1HI0)',",
    "spec: 'KICD Grade 8 Social Studies (JSS-SST)',"
  ],
  // Flashcards specs
  [
    "spec: 'Edexcel Higher GCSE',",
    "spec: 'KICD Grade 8 Mathematics',"
  ],
  [
    "spec: 'AQA Trilogy',",
    "spec: 'KICD Integrated Science',"
  ],
  [
    "spec: 'AQA GCSE Physics',",
    "spec: 'KICD Pre-Technical Studies',"
  ],
  [
    "spec: 'AQA GCSE Biology',",
    "spec: 'KICD Integrated Science',"
  ],
  [
    "front: 'Define Osmosis with complete precision for GCSE marking.',",
    "front: 'Define Osmosis with complete precision for KICD/KNEC marking.',"
  ],
  [
    "spec: 'AQA GCSE Literature',",
    "spec: 'KICD Kiswahili Sanifu',"
  ],
  [
    "spec: 'OCR GCSE (J277)',",
    "spec: 'KICD Agriculture & Nutrition',"
  ],
  // Level perks & milestones
  [
    "'Full GCSE Subject Specifications Access',",
    "'Full KICD Learning Area Curriculum Access',"
  ],
  [
    "description: 'Proficient grasp of Key Stage 4 / GCSE core competencies across all 8 subjects.',",
    "description: 'Proficient grasp of Junior School CBC core competencies across all 8 learning areas.',"
  ],
  [
    "'Edexcel & AQA Mark Scheme Annotations',",
    "'KNEC Competency Rubrics (EE, ME, AE, BE)',"
  ],
  [
    "description: 'Advanced mastery in Higher Tier GCSE curriculum. Consistent top-cohort performance.',",
    "description: 'Advanced mastery in Junior School CBC curriculum with Exceeding Expectations (EE) streak.',"
  ],
  [
    "'Form 11B Honors Podium Eligibility',",
    "'Class 8A Honors Podium Eligibility',"
  ],
  [
    "'GCSE Mocks Grade Predictor Engine',",
    "'KJSEA / KPSEA Assessment Predictor Engine',"
  ],
  [
    "'Form 11B Top 3 Honors Runner Recognition'",
    "'Class 8A Top 3 Honors Runner Recognition'"
  ],
  [
    "'AQA & Edexcel Specification Laurels'",
    "'KICD National Curriculum Laurels'"
  ],
  [
    "'Verified GCSE Distinction Certificate',",
    "'Verified CBC Distinction Certificate (EE Rank)',"
  ],
  [
    "description: 'Supreme academic achievement. Top 1% of national Year 11 candidates.',",
    "description: 'Supreme academic achievement. Top 1% of national Grade 8 Junior School candidates.',"
  ],
  // Badges criteria
  [
    "criteria: 'Master 200 high-frequency GCSE vocabulary cards and oral conjugations.'",
    "criteria: 'Master 200 high-frequency Kiswahili and English vocabulary cards and oral expressions.'"
  ],
  [
    "criteria: 'Answered every question with 100% accuracy on a timed GCSE checkpoint.'",
    "criteria: 'Answered every question with 100% accuracy on a timed CBC assessment checkpoint.'"
  ],
  [
    "criteria: 'Complete 100 authentic GCSE exam-style questions across all enrolled subjects.'",
    "criteria: 'Complete 100 authentic KICD/KNEC competency questions across all enrolled learning areas.'"
  ],
  // App navigation titles & subtitles
  [
    "'dashboard': { title: 'Learner Hub', subtitle: 'Greenwood Secondary • Year 11 GCSE' },",
    "'dashboard': { title: 'Learner Hub', subtitle: 'Greenwood Academy Nairobi • Grade 8 Junior School (CBC)' },"
  ],
  [
    "'subjects': { title: 'Curriculum & Subjects', subtitle: 'GCSE Specifications & Study Units' },",
    "'subjects': { title: 'Curriculum & Subjects', subtitle: 'KICD CBC Learning Areas & Strands' },"
  ],
  [
    "'leaderboards': { title: 'Leaderboards', subtitle: 'Year 11 Cohort Standings & House Cup' },",
    "'leaderboards': { title: 'Leaderboards', subtitle: 'Grade 8 Cohort Standings & School House Cup' },"
  ],
  // Evaluation dropdown
  [
    "'multiple_choice': 'Multiple Choice (GCSE AQA/Edexcel)',",
    "'multiple_choice': 'Multiple Choice (KICD / KNEC Assessment Format)',"
  ],
  // Unit subtext
  [
    'Unit ${idx + 1} • Year 11 GCSE Specification',
    'Unit ${idx + 1} • KICD Grade 8 CBC Strand'
  ],
  // Leaderboard text controllers
  [
    'if (titleEl) titleEl.innerText = "Form 11B Class Standings (25 Students)";',
    'if (titleEl) titleEl.innerText = "Class 8A Standings (25 Learners)";'
  ],
  [
    'if (titleEl) titleEl.innerText = "Year 11 Overall Cohort (180 Students)";',
    'if (titleEl) titleEl.innerText = "Grade 8 Overall Cohort (180 Learners)";'
  ],
  // Copilot math / english examples
  [
    "<p>Let's break down <strong>2x² + 7x - 4 = 0</strong> using the <em>ac</em> method for GCSE Mathematics.</p>",
    "<p>Let's solve linear equations with KES commercial transactions using KICD Grade 8 Junior School methods.</p>"
  ],
  [
    "<p>For top marks in GCSE English Literature, use the <strong>PETAL / Conceptualised</strong> structure.</p>",
    "<p>Kwa alama za juu katika Insha ya Kiswahili Sanifu, tumia upatanisho sahihi wa kisarufi (ngeli) na methali mwafaka.</p>"
  ]
];

let replacedCount = 0;
for (const [target, replacement] of replacements) {
  if (content.includes(target)) {
    content = content.replace(target, replacement);
    replacedCount++;
  } else {
    console.log('NOT FOUND:', target.substring(0, 60));
  }
}

console.log(`Replaced ${replacedCount} target phrases.`);
fs.writeFileSync('app.html', content, 'utf8');
console.log('Saved app.html successfully.');
