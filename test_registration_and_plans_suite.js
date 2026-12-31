/**
 * Myro Educational Platform — Registration & Subscription Plans Test Suite
 * Rigorously verifies:
 * 1. Plan A ($7.50 / month - Myro Student):
 *    - Role: 'student', Redirect: '/app', 14-day free trial, zero parent credentials required.
 * 2. Plan B ($12.50 / month - Independent Learning):
 *    - Role: 'independent', Redirect: '/independent', 14-day free trial, linked parent credentials created.
 * 3. School Connected Student (with class code):
 *    - Verified joining code enrolment, roster integration, official school metadata.
 * 4. Validation & Error Handling:
 *    - Duplicate username/email, weak password, invalid email, missing fields, reserved username.
 * 5. Safe Response Protocol:
 *    - Validates that API responses are pure application/json and never return raw HTML (<!DOCTYPE) error pages.
 * 6. Trial Window Persistence:
 *    - Validates that trialStartDate, trialEndDate, and isTrialActive are strictly preserved across sessions and cannot be reset.
 * 7. Identity & School Integrity:
 *    - Custom school names and unattached statuses are faithfully preserved without unintended "Greenwood" fallbacks.
 */

const assert = require('assert');
const http = require('http');

const BASE_URL = 'http://localhost:3030';

function makeRequest(method, path, body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const reqHeaders = Object.assign({
      'Accept': 'application/json'
    }, headers);

    let payload = null;
    if (body) {
      payload = typeof body === 'string' ? body : JSON.stringify(body);
      reqHeaders['Content-Type'] = 'application/json';
      reqHeaders['Content-Length'] = Buffer.byteLength(payload);
    }

    const req = http.request(url, { method, headers: reqHeaders }, (res) => {
      let rawData = '';
      res.on('data', chunk => { rawData += chunk; });
      res.on('end', () => {
        let json = null;
        try {
          json = JSON.parse(rawData);
        } catch (e) {
          // Keep rawData for assertions
        }
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          rawData,
          json
        });
      });
    });

    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

async function runRegistrationAndPlansSuite() {
  console.log('================================================================');
  console.log('🧪 RUNNING MYRO REGISTRATION & SUBSCRIPTION PLAN SUITE');
  console.log('================================================================\n');

  let passed = 0;
  let total = 0;

  function testAssert(condition, message) {
    total++;
    if (condition) {
      passed++;
      console.log(`  ✓ [PASS] ${message}`);
    } else {
      console.error(`  ✗ [FAIL] ${message}`);
      throw new Error(`Assertion failed: ${message}`);
    }
  }

  const timestamp = Date.now();

  // --------------------------------------------------------------------------
  // TEST 1: Plan A — Myro Student ($7.50 / month)
  // --------------------------------------------------------------------------
  console.log('\n--- 1. PLAN A: MYRO STUDENT ($7.50 / MO) REGISTRATION ---');
  const planAUsername = `zawadi_std_${timestamp}`;
  const planAEmail = `zawadi_${timestamp}@testmyro.com`;

  const planARes = await makeRequest('POST', '/api/auth/register', {
    firstName: 'Zawadi',
    lastName: 'Achieng',
    username: planAUsername,
    email: planAEmail,
    password: 'Password2026!',
    grade: 'Grade 8',
    country: 'Kenya',
    learningOption: 'school',
    role: 'student',
    plan: 'student',
    termsAccepted: true
  });

  testAssert(planARes.statusCode === 201, `Plan A registration returns HTTP 201 Created (got ${planARes.statusCode})`);
  testAssert(planARes.json && planARes.json.success === true, 'Plan A registration response JSON indicates success: true');
  testAssert(planARes.json.user.role === 'student', `Plan A user role is 'student' (got ${planARes.json.user.role})`);
  testAssert(planARes.json.redirect === '/app', `Plan A redirect points directly to student portal '/app' (got ${planARes.json.redirect})`);
  testAssert(planARes.json.user.plan === 'student', 'Plan A user.plan is set to student');
  
  // Trial Assertions
  const trialA = planARes.json.user.trial;
  testAssert(Boolean(trialA && (trialA.active === true || trialA.isTrialActive === true)), 'Plan A user has active 14-day free trial');
  testAssert(trialA.daysRemaining === 14, 'Plan A trial indicates 14 days remaining');
  testAssert(trialA.priceMonthlyUSD === '$7.50 / month', `Plan A standard monthly rate is '$7.50 / month' (got ${trialA.priceMonthlyUSD})`);
  testAssert(Boolean(trialA.startDate || trialA.trialStartDate), 'Plan A trial records ISO start date');
  testAssert(Boolean(trialA.endDate || trialA.trialEndDate), 'Plan A trial records ISO end date');

  // Verify no parent account was required or created
  testAssert(!planARes.json.linkedParent, 'Plan A registration does not create a linked parent account');
  testAssert(!planARes.json.user.linkedParentUsername, 'Plan A user has no linkedParentUsername');

  // School metadata default check
  testAssert(planARes.json.profile && planARes.json.profile.school === 'Pending School Connection',
    `Plan A without school code sets school to 'Pending School Connection' (got ${planARes.json.profile?.school})`);

  // --------------------------------------------------------------------------
  // TEST 2: Plan B — Independent Learning ($12.50 / month) with Parent Account
  // --------------------------------------------------------------------------
  console.log('\n--- 2. PLAN B: INDEPENDENT LEARNING ($12.50 / MO) REGISTRATION ---');
  const planBUsername = `kamau_indep_${timestamp}`;
  const planBEmail = `kamau_${timestamp}@testmyro.com`;
  const parentEmail = `parent_${timestamp}@testmyro.com`;

  const planBRes = await makeRequest('POST', '/api/auth/register', {
    firstName: 'Kamau',
    lastName: 'Mwangi',
    username: planBUsername,
    email: planBEmail,
    password: 'Password2026!',
    grade: 'Grade 9',
    country: 'Kenya',
    learningOption: 'independent',
    role: 'independent',
    plan: 'independent_learning',
    parentName: 'Mary Mwangi',
    parentEmail: parentEmail,
    parentPassword: 'ParentPassword2026!',
    termsAccepted: true
  });

  testAssert(planBRes.statusCode === 201, `Plan B registration returns HTTP 201 Created (got ${planBRes.statusCode})`);
  testAssert(planBRes.json && planBRes.json.success === true, 'Plan B registration response JSON indicates success: true');
  testAssert(planBRes.json.user.role === 'independent', `Plan B user role is 'independent' (got ${planBRes.json.user.role})`);
  testAssert(planBRes.json.redirect === '/independent', `Plan B redirect points directly to independent portal '/independent' (got ${planBRes.json.redirect})`);
  testAssert(planBRes.json.user.plan === 'independent_learning', 'Plan B user.plan is independent_learning');

  // Trial Assertions
  const trialB = planBRes.json.user.trial;
  testAssert(Boolean(trialB && (trialB.active === true || trialB.isTrialActive === true)), 'Plan B user has active 14-day free trial');
  testAssert(trialB.daysRemaining === 14, 'Plan B trial indicates 14 days remaining');
  testAssert(trialB.priceMonthlyUSD === '$12.50 / month', `Plan B standard monthly rate is '$12.50 / month' (got ${trialB.priceMonthlyUSD})`);

  // Linked Parent Account Assertions
  testAssert(planBRes.json.linkedParent !== null, 'Plan B successfully created linked parent account in response');
  testAssert(planBRes.json.linkedParent.email === parentEmail, `Linked parent email matches input (${parentEmail})`);
  testAssert(Boolean(planBRes.json.user.linkedParentUsername), 'Student record stores linkedParentUsername');
  testAssert(planBRes.json.profile.school === 'Independent Learner', `Plan B profile school is 'Independent Learner' (got ${planBRes.json.profile?.school})`);

  // Verify Parent Can Authenticate with Provided Credentials
  console.log('\n--- 2B. LINKED PARENT AUTHENTICATION VERIFICATION ---');
  const parentLoginRes = await makeRequest('POST', '/api/auth/login', {
    identifier: parentEmail,
    password: 'ParentPassword2026!',
    portal: 'parent'
  });
  testAssert(parentLoginRes.statusCode === 200, `Parent login succeeds with HTTP 200 (got ${parentLoginRes.statusCode})`);
  testAssert(parentLoginRes.json.user.role === 'parent', `Parent user authenticated with role 'parent' (got ${parentLoginRes.json.user.role})`);
  testAssert(parentLoginRes.json.user.linkedStudentUsername === planBUsername, 'Parent record correctly links to registered learner username');

  // --------------------------------------------------------------------------
  // TEST 3: School Connected Student (With Official Teacher Joining Code)
  // --------------------------------------------------------------------------
  console.log('\n--- 3. SCHOOL CONNECTED STUDENT ENROLMENT WITH JOINING CODE ---');
  // First register a teacher
  const teacherUsername = `tr_chem_${timestamp}`;
  const teacherRes = await makeRequest('POST', '/api/auth/register', {
    firstName: 'Samuel',
    lastName: 'Oduor',
    username: teacherUsername,
    email: `samuel_${timestamp}@greenwood.sch.ke`,
    password: 'TeacherPassword2026!',
    role: 'teacher',
    schoolName: 'Moi High School Eldoret',
    termsAccepted: true
  });
  testAssert(teacherRes.statusCode === 201, 'Teacher registration succeeds with HTTP 201');
  const teacherToken = teacherRes.json.token;

  // Create class for Grade 8
  const createClassRes = await makeRequest('POST', '/api/teacher/classes', {
    name: 'Grade 8 Science Pioneers',
    grade: 'Grade 8',
    subject: 'Integrated Science',
    academicYear: '2026'
  }, { 'Authorization': `Bearer ${teacherToken}` });
  testAssert(createClassRes.statusCode === 201, 'Teacher creates Grade 8 class successfully');

  // Retrieve joining code from teacher invitations
  const invRes = await makeRequest('GET', '/api/teacher/invitations', null, {
    'Authorization': `Bearer ${teacherToken}`
  });
  testAssert(invRes.statusCode === 200, 'Teacher fetches class invitation codes');
  const classCodeObj = (invRes.json.invitations || []).find(i => i.classId === createClassRes.json.class.id);
  const joiningCode = classCodeObj ? classCodeObj.code : null;
  testAssert(Boolean(joiningCode), `Class joining code successfully resolved: ${joiningCode}`);

  // Register student using this official school code
  const schoolStudentUser = `std_sch_${timestamp}`;
  const schoolStudentRes = await makeRequest('POST', '/api/auth/register', {
    firstName: 'Brian',
    lastName: 'Kiprotich',
    username: schoolStudentUser,
    email: `brian_${timestamp}@testmyro.com`,
    password: 'Password2026!',
    grade: 'Grade 8',
    country: 'Kenya',
    learningOption: 'school',
    role: 'student',
    plan: 'school',
    invitationCode: joiningCode,
    termsAccepted: true
  });
  testAssert(schoolStudentRes.statusCode === 201, 'School student registration with code succeeds HTTP 201');
  testAssert(schoolStudentRes.json.redirect === '/app', 'School student routed to /app');
  testAssert(schoolStudentRes.json.profile.school === 'Moi High School Eldoret', `Student profile shows teacher's official school (got ${schoolStudentRes.json.profile?.school})`);
  testAssert(schoolStudentRes.json.profile.connectedToSchool === true, 'Student profile marks connectedToSchool: true');

  // Verify student appears in teacher's class roster
  const rosterRes = await makeRequest('GET', `/api/teacher/classes/${createClassRes.json.class.id}`, null, {
    'Authorization': `Bearer ${teacherToken}`
  });
  testAssert(rosterRes.statusCode === 200, 'Teacher fetches class details successfully');
  const inRoster = (rosterRes.json.class.students || []).some(s => s.username === schoolStudentUser);
  testAssert(inRoster, 'New student is immediately and permanently connected to teacher class roster');

  // --------------------------------------------------------------------------
  // TEST 4: Registration Validation & Error Handling (Safe JSON & No HTML Fallbacks)
  // --------------------------------------------------------------------------
  console.log('\n--- 4. REGISTRATION VALIDATION & ANTI-HTML ERROR INTEGRITY ---');

  // 4A: Missing required fields
  const missingRes = await makeRequest('POST', '/api/auth/register', {
    firstName: 'OnlyName'
  });
  testAssert(missingRes.statusCode === 400, 'Missing required fields returns HTTP 400');
  testAssert(missingRes.headers['content-type'] && missingRes.headers['content-type'].includes('application/json'), 'Error response Content-Type is application/json');
  testAssert(missingRes.json && missingRes.json.success === false, 'Error JSON has success: false');
  testAssert(typeof missingRes.json.error === 'string', 'Error response returns friendly string message');
  testAssert(!missingRes.rawData.includes('<!DOCTYPE') && !missingRes.rawData.includes('<html'), 'Error response does NOT return HTML');

  // 4B: Duplicate username
  const dupUserRes = await makeRequest('POST', '/api/auth/register', {
    firstName: 'Duplicate',
    lastName: 'User',
    username: planAUsername, // Already used in Test 1
    email: `unique_${timestamp}@test.com`,
    password: 'Password2026!'
  });
  testAssert(dupUserRes.statusCode === 400, 'Duplicate username returns HTTP 400');
  testAssert(dupUserRes.json.error.includes('already taken'), 'Duplicate username returns clear message');

  // 4C: Duplicate email
  const dupEmailRes = await makeRequest('POST', '/api/auth/register', {
    firstName: 'Duplicate',
    lastName: 'Email',
    username: `unique_user_${timestamp}`,
    email: planAEmail, // Already used in Test 1
    password: 'Password2026!'
  });
  testAssert(dupEmailRes.statusCode === 400, 'Duplicate email returns HTTP 400');
  testAssert(dupEmailRes.json.error.includes('already exists'), 'Duplicate email returns clear message');

  // 4D: Short password
  const shortPassRes = await makeRequest('POST', '/api/auth/register', {
    firstName: 'Short',
    lastName: 'Pass',
    username: `shortpass_${timestamp}`,
    email: `shortpass_${timestamp}@test.com`,
    password: '123'
  });
  testAssert(shortPassRes.statusCode === 400, 'Password < 6 chars returns HTTP 400');
  testAssert(shortPassRes.json.error.includes('at least 6 characters'), 'Short password returns clear policy message');

  // 4E: Invalid email format
  const badEmailRes = await makeRequest('POST', '/api/auth/register', {
    firstName: 'Bad',
    lastName: 'Email',
    username: `bademail_${timestamp}`,
    email: 'not-an-email',
    password: 'Password2026!'
  });
  testAssert(badEmailRes.statusCode === 400, 'Invalid email format returns HTTP 400');
  testAssert(badEmailRes.json.error.includes('valid email address'), 'Invalid email returns clear validation message');

  // 4F: Reserved admin handle 'kingmo'
  const kingmoRes = await makeRequest('POST', '/api/auth/register', {
    firstName: 'Fake',
    lastName: 'Admin',
    username: 'kingmo',
    email: `fakekingmo_${timestamp}@test.com`,
    password: 'Password2026!'
  });
  testAssert(kingmoRes.statusCode === 400, 'Registering reserved handle "kingmo" is rejected with HTTP 400');
  testAssert(kingmoRes.json.error.includes('reserved'), 'Reserved username returns platform administration restriction message');

  // --------------------------------------------------------------------------
  // TEST 5: Trial Window Persistence & Non-Resetting Verification
  // --------------------------------------------------------------------------
  console.log('\n--- 5. TRIAL WINDOW PERSISTENCE & ANTI-RESET INTEGRITY ---');
  const planAToken = planARes.json.token;

  // Query subscription status
  const subStatusRes = await makeRequest('GET', '/api/subscription/status', null, {
    'Authorization': `Bearer ${planAToken}`
  });
  testAssert(subStatusRes.statusCode === 200, 'Querying /api/subscription/status returns HTTP 200');
  testAssert(subStatusRes.json.trial.daysRemaining === 14, 'Subscription status reports exactly 14 days remaining on fresh trial');
  testAssert(subStatusRes.json.trial.status === 'active', 'Subscription status confirms active status');

  const origStart = subStatusRes.json.trial.startDate;
  const origEnd = subStatusRes.json.trial.endDate;

  // Re-login with Plan A credentials
  const reloginRes = await makeRequest('POST', '/api/auth/login', {
    identifier: planAUsername,
    password: 'Password2026!',
    portal: 'student'
  });
  testAssert(reloginRes.statusCode === 200, 'Re-login succeeds with HTTP 200');
  testAssert(reloginRes.json.user.trial.startDate === origStart, 'Re-login preserves exact original trial startDate (no resetting)');
  testAssert(reloginRes.json.user.trial.endDate === origEnd, 'Re-login preserves exact original trial endDate (no resetting)');

  // --------------------------------------------------------------------------
  // TEST 6: Custom School Name Identity Preservation (No Hardcoded Fallbacks)
  // --------------------------------------------------------------------------
  console.log('\n--- 6. CUSTOM SCHOOL NAME IDENTITY PRESERVATION ---');
  const customSchoolStudent = `std_custom_${timestamp}`;
  const customSchoolRes = await makeRequest('POST', '/api/auth/register', {
    firstName: 'David',
    lastName: 'Kariuki',
    username: customSchoolStudent,
    email: `david_${timestamp}@testmyro.com`,
    password: 'Password2026!',
    grade: 'Grade 7',
    country: 'Kenya',
    schoolName: "St. Peter's Mumias Junior Academy",
    learningOption: 'school',
    role: 'student',
    plan: 'student',
    termsAccepted: true
  });
  testAssert(customSchoolRes.statusCode === 201, 'Registration with custom school name returns HTTP 201');
  testAssert(customSchoolRes.json.profile.school === "St. Peter's Mumias Junior Academy",
    `Profile accurately preserves custom school name (got '${customSchoolRes.json.profile?.school}')`);
  testAssert(customSchoolRes.json.user.school === "St. Peter's Mumias Junior Academy",
    `User record accurately preserves custom school name (got '${customSchoolRes.json.user?.school}')`);

  console.log('\n================================================================');
  console.log(`🎉 ALL TESTS PASSED: ${passed}/${total} Assertions Verified Successfully!`);
  console.log('================================================================\n');
}

runRegistrationAndPlansSuite().catch(err => {
  console.error('\n❌ TEST SUITE FAILED:', err);
  process.exit(1);
});
