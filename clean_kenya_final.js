const fs = require('fs');

let content = fs.readFileSync('app.html', 'utf8');

// Replace all remaining occurrences
const pairs = [
  // Line 1822
  [
    `class="text-xs font-bold bg-surface-100 dark:bg-surface-800 text-surface-800 dark:text-surface-200 px-2.5 py-1 rounded-lg">Form 11B<`,
    `class="text-xs font-bold bg-surface-100 dark:bg-surface-800 text-surface-800 dark:text-surface-200 px-2.5 py-1 rounded-lg">Class 8A<`
  ],
  // Leaderboard buttons
  [
    `switchLeaderboardScope('form11b'`,
    `switchLeaderboardScope('class8a'`
  ],
  [
    `switchLeaderboardScope('year11'`,
    `switchLeaderboardScope('grade8'`
  ],
  [
    `>Form 11B (Class)<`,
    `>Class 8A (Stream)<`
  ],
  [
    `>Year 11 Cohort<`,
    `>Grade 8 Cohort<`
  ],
  // Lines 2059, 2149
  [
    `FORM 11B LEADERS`,
    `CLASS 8A LEADERS`
  ],
  // Line 2746
  [
    `YEAR 7 - 11`,
    `GRADES 1 - 12 (CBC)`
  ],
  // Options for grade / year
  [
    `<option value="Year 7">Year 7 (KS3)</option>`,
    `<option value="Grade 6">Grade 6 (KPSEA Candidate)</option>`
  ],
  [
    `<option value="Year 8">Year 8 (KS3)</option>`,
    `<option value="Grade 7">Grade 7 (Junior School)</option>`
  ],
  [
    `<option value="Year 9">Year 9 (KS3)</option>`,
    `<option value="Grade 8" selected>Grade 8 (Junior School)</option>`
  ],
  [
    `<option value="Year 10">Year 10 (GCSE)</option>`,
    `<option value="Grade 9">Grade 9 (Junior School - KJSEA)</option>`
  ],
  [
    `<option value="Year 11" selected>Year 11 (GCSE)</option>`,
    `<option value="Grade 10">Grade 10 (Senior STEM Pathway)</option>`
  ],
  [
    `<option value="Year 12">Year 12 (A-Level)</option>`,
    `<option value="Grade 11">Grade 11 (Senior School)</option>\n                    <option value="Grade 12">Grade 12 (Senior School)</option>`
  ],
  // AppState & Student object
  [
    `year: 'Year 11',`,
    `year: 'Grade 8',`
  ],
  [
    `form: 'Form 11B',`,
    `form: 'Class 8A',`
  ],
  [
    `school: 'Greenwood Secondary School',`,
    `school: 'Greenwood Academy Nairobi',`
  ],
  [
    `school: 'Greenwood Secondary',`,
    `school: 'Greenwood Academy Nairobi',`
  ],
  [
    `yearGroup: 'Year 11',`,
    `yearGroup: 'Grade 8',`
  ],
  [
    `yearGroup: 'Year 10',`,
    `yearGroup: 'Grade 7',`
  ],
  [
    `form: 'Form 10A',`,
    `form: 'Class 7B',`
  ],
  [
    `topSubject: 'Mathematics (GCSE Higher)'`,
    `topSubject: 'Mathematics (KICD Grade 8)'`
  ],
  // Modal level up
  [
    `Keep building your GCSE scholarship!`,
    `Keep building your CBC scholarship and competency mastery!`
  ],
  // Streak sub
  [
    `continue your GCSE curriculum revision below.`,
    `continue your KICD CBC revision below.`
  ],
  [
    `begin your foundational GCSE diagnostic assessments below.`,
    `begin your foundational CBC diagnostic assessments below.`
  ],
  // Badges & defaults
  [
    `AppState.student.year || 'Year 11'`,
    `AppState.student.year || 'Grade 8'`
  ],
  [
    `AppState.student.form || 'Form 11B'`,
    `AppState.student.form || 'Class 8A'`
  ],
  [
    `AppState.student.academicPathway || 'GCSE Academic Pathway'`,
    `AppState.student.academicPathway || 'Junior School CBC Curriculum'`
  ],
  [
    `student.year || 'Year 11'`,
    `student.year || 'Grade 8'`
  ],
  [
    `student.form || 'Form 11B'`,
    `student.form || 'Class 8A'`
  ],
  [
    `student.academicPathway || 'GCSE Academic Pathway (Final Revision & Mocks)'`,
    `student.academicPathway || 'Junior School CBC Curriculum (KICD Aligned)'`
  ],
  [
    `document.getElementById('new-student-year')?.value || 'Year 11'`,
    `document.getElementById('new-student-year')?.value || 'Grade 8'`
  ],
  [
    `document.getElementById('new-student-school')?.value?.trim() || 'Greenwood Secondary'`,
    `document.getElementById('new-student-school')?.value?.trim() || 'Greenwood Academy Nairobi'`
  ],
  // Leaderboards controller
  [
    `#8 Mohamed Naser (Form 11B • YOU)`,
    `#8 Mohamed (Class 8A • YOU)`
  ],
  [
    `Form 11B Class Standings`,
    `Class 8A Stream Standings`
  ],
  [
    `Year 11 Overall Cohort`,
    `Grade 8 Overall Cohort`
  ],
  [
    `Form 11B - Expanded to 25 Students`,
    `Class 8A - Expanded to 25 Learners`
  ],
  [
    `leaderboardForm11B`,
    `leaderboardClass8A`
  ],
  // Copilot responses
  [
    `using the <em>ac</em> method for GCSE:`,
    `using standard KICD Grade 8 algebraic methods:`
  ],
  [
    `For top marks in GCSE English Literature, use the <strong>PETAL / Conceptualised</strong> framework:`,
    `For top marks in Kiswahili Sanifu Insha and English composition, use structured competency analysis:`
  ]
];

for (const [target, replacement] of pairs) {
  content = content.split(target).join(replacement);
}

// Global regex cleanup for any straggler case-insensitive GCSE / Year 11 / Form 11B
content = content.replace(/\bForm 11B\b/g, 'Class 8A');
content = content.replace(/\bYear 11\b/g, 'Grade 8');
content = content.replace(/\bYear 10\b/g, 'Grade 7');
content = content.replace(/\bYear 9\b/g, 'Grade 9');
content = content.replace(/\bYear 7\b/g, 'Grade 7');
content = content.replace(/\bYear 8\b/g, 'Grade 8');
content = content.replace(/\bYear 12\b/g, 'Grade 12');
content = content.replace(/\bGCSE\b/g, 'CBC');
content = content.replace(/\bEdexcel\b/g, 'KICD');
content = content.replace(/\bAQA\b/g, 'KNEC');
content = content.replace(/\bKey Stage\b/g, 'CBC Stage');
content = content.replace(/\bKS3\b/g, 'Junior School');
content = content.replace(/\bKS4\b/g, 'Senior School');

fs.writeFileSync('app.html', content, 'utf8');
console.log('Finished updating app.html');
