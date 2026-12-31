const fs = require('fs');

// 1. Patch server.js
let serverCode = fs.readFileSync('server.js', 'utf8');
const oldVerifyEndpoint = `    const result = teacherData.verifyInvitationCode(code);
    return sendJson(res, result.success ? 200 : 400, result);`;

const newVerifyEndpoint = `    const result = teacherData.verifyInvitationCode(code);
    if (result.success && result.invitation) {
      result.valid = true;
      result.schoolName = result.invitation.schoolName;
      result.className = result.invitation.className;
      result.teacherName = result.invitation.teacherName;
      result.subject = result.invitation.subject;
      result.grade = result.invitation.grade;
      result.academicYear = result.invitation.academicYear || '2026';
    } else {
      result.valid = false;
    }
    return sendJson(res, result.success ? 200 : 400, result);`;

if (serverCode.includes(oldVerifyEndpoint)) {
  serverCode = serverCode.replace(oldVerifyEndpoint, newVerifyEndpoint);
  fs.writeFileSync('server.js', serverCode, 'utf8');
  console.log('✓ Enhanced /api/invitations/verify in server.js');
} else {
  console.log('! oldVerifyEndpoint not matched in server.js');
}

// 2. Patch index.html
let indexCode = fs.readFileSync('index.html', 'utf8');
const oldVerifyFunc = `        if (!data.valid) {
          wizardState.verifiedCodeData = null;
          if (card) card.classList.add('hidden');
          if (submitBtn) submitBtn.disabled = true;
          if (feedback) { feedback.className = 'mt-1.5 text-xs text-rose-600 font-bold'; feedback.innerText = '✗ ' + (data.error || 'Invalid or expired joining code.'); feedback.classList.remove('hidden'); }
          return;
        }

        // Success
        wizardState.verifiedCodeData = data;
        if (feedback) { feedback.className = 'mt-1.5 text-xs text-emerald-600 font-bold'; feedback.innerText = '✓ Code verified successfully!'; feedback.classList.remove('hidden'); }

        // Populate verified card
        var scName = document.getElementById('card-school-name');
        if (scName) scName.innerText = data.schoolName || 'Greenwood Academy Nairobi';
        var clName = document.getElementById('card-class-name');
        if (clName) clName.innerText = (data.className || 'Grade 8A Emerald') + ' (' + (data.academicYear || '2026') + ')';
        var tcName = document.getElementById('card-teacher-name');
        if (tcName) tcName.innerText = (data.teacherName || 'Grace Kariuki') + ' (' + (data.subject || 'All Subjects') + ')';

        if (card) card.classList.remove('hidden');
        if (submitBtn) submitBtn.disabled = false;`;

const newVerifyFunc = `        var isOk = (data.success === true || data.valid === true);
        if (!isOk) {
          wizardState.verifiedCodeData = null;
          if (card) card.classList.add('hidden');
          if (submitBtn) submitBtn.disabled = true;
          if (feedback) { feedback.className = 'mt-1.5 text-xs text-rose-600 font-bold'; feedback.innerText = '✗ ' + (data.error || 'Invalid or expired joining code.'); feedback.classList.remove('hidden'); }
          return;
        }

        // Success
        var inv = data.invitation || data;
        wizardState.verifiedCodeData = inv;
        if (feedback) { feedback.className = 'mt-1.5 text-xs text-emerald-600 font-bold'; feedback.innerText = '✓ Code verified successfully!'; feedback.classList.remove('hidden'); }

        // Populate verified card
        var scName = document.getElementById('card-school-name');
        if (scName) scName.innerText = inv.schoolName || 'Greenwood Academy Nairobi';
        var clName = document.getElementById('card-class-name');
        if (clName) clName.innerText = (inv.className || 'Grade 8A Emerald') + ' (' + (inv.academicYear || '2026') + ')';
        var tcName = document.getElementById('card-teacher-name');
        if (tcName) tcName.innerText = (inv.teacherName || 'Grace Kariuki') + ' (' + (inv.subject || 'All Subjects') + ')';

        if (card) card.classList.remove('hidden');
        if (submitBtn) submitBtn.disabled = false;`;

if (indexCode.includes(oldVerifyFunc)) {
  indexCode = indexCode.replace(oldVerifyFunc, newVerifyFunc);
  fs.writeFileSync('index.html', indexCode, 'utf8');
  console.log('✓ Updated verifyJoiningCode in index.html to handle both success and valid');
} else {
  console.log('! oldVerifyFunc not found in index.html');
}

// 3. Patch app.html
let appCode = fs.readFileSync('app.html', 'utf8');
if (!appCode.includes('window.navigateTo = navigateTo;')) {
  appCode = appCode.replace('function navigateTo(viewId) {', 'window.navigateTo = navigateTo;\n    function navigateTo(viewId) {');
  fs.writeFileSync('app.html', appCode, 'utf8');
  console.log('✓ Exported window.navigateTo in app.html');
}

// 4. Patch teacher.html
let teacherCode = fs.readFileSync('teacher.html', 'utf8');
if (!teacherCode.includes('window.navigateTo = navigateTo;')) {
  teacherCode = teacherCode.replace('function navigateTo(viewId) {', 'window.navigateTo = navigateTo;\n    function navigateTo(viewId) {');
  fs.writeFileSync('teacher.html', teacherCode, 'utf8');
  console.log('✓ Exported window.navigateTo in teacher.html');
}

// 5. Patch admin.html
let adminCode = fs.readFileSync('admin.html', 'utf8');
if (!adminCode.includes('window.navigateTo = navigateTo;')) {
  adminCode = adminCode.replace('function navigateTo(viewId) {', 'window.navigateTo = navigateTo;\n    function navigateTo(viewId) {');
  fs.writeFileSync('admin.html', adminCode, 'utf8');
  console.log('✓ Exported window.navigateTo in admin.html');
}

console.log('Done patching files.');
