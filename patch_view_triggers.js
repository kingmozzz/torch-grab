const fs = require('fs');

// 1. In app.html, call renderAssignmentsList() when viewId === 'assignments'
let appHtml = fs.readFileSync('app.html', 'utf8');
const oldAppNav = `      if (headerTitle && sectionTitles[viewId]) {
        headerTitle.innerText = sectionTitles[viewId].title;
      }`;
const newAppNav = `      if (headerTitle && sectionTitles[viewId]) {
        headerTitle.innerText = sectionTitles[viewId].title;
      }
      if (viewId === 'assignments') {
        renderAssignmentsList();
      }`;

if (appHtml.includes(oldAppNav)) {
  appHtml = appHtml.replace(oldAppNav, newAppNav);
  fs.writeFileSync('app.html', appHtml, 'utf8');
  console.log('✓ Injected renderAssignmentsList trigger in app.html navigateTo');
}

// 2. In teacher.html, call loadTeacherJoiningCodes() when navigating to 'classes'
let teacherHtml = fs.readFileSync('teacher.html', 'utf8');
const oldTeacherNav = `    function navigateTo(viewId) {
      currentView = viewId;`;
const newTeacherNav = `    function navigateTo(viewId) {
      currentView = viewId;
      if (viewId === 'classes' && typeof loadTeacherJoiningCodes === 'function') {
        loadTeacherJoiningCodes();
      }`;

if (teacherHtml.includes(oldTeacherNav)) {
  teacherHtml = teacherHtml.replace(oldTeacherNav, newTeacherNav);
  fs.writeFileSync('teacher.html', teacherHtml, 'utf8');
  console.log('✓ Injected loadTeacherJoiningCodes trigger in teacher.html navigateTo');
}

// 3. In admin.html, call loadAdminJoiningCodes() when navigating to 'students'
let adminHtml = fs.readFileSync('admin.html', 'utf8');
const oldAdminNav = `    function navigateTo(viewId) {
      currentView = viewId;`;
const newAdminNav = `    function navigateTo(viewId) {
      currentView = viewId;
      if (viewId === 'students' && typeof loadAdminJoiningCodes === 'function') {
        loadAdminJoiningCodes();
      }`;

if (adminHtml.includes(oldAdminNav)) {
  adminHtml = adminHtml.replace(oldAdminNav, newAdminNav);
  fs.writeFileSync('admin.html', adminHtml, 'utf8');
  console.log('✓ Injected loadAdminJoiningCodes trigger in admin.html navigateTo');
}

console.log('All view triggers patched.');
