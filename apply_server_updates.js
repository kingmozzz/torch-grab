const fs = require('fs');

let serverJs = fs.readFileSync('server.js', 'utf8');

// 1. Add pricing, check-username, invitations, and parent dashboard endpoints if not present
if (!serverJs.includes('// PRICING: GET /api/pricing')) {
  const patchScript = require('./patch_server_endpoints');
  serverJs = fs.readFileSync('server.js', 'utf8');
}

// 2. Replace AUTH 2: POST /api/auth/register
const oldRegisterPattern = / \/\/ AUTH 2: POST \/api\/auth\/register[\s\S]*?return sendJson\(res, 200, \{[\s\S]*?\}, \{ 'Set-Cookie': cookieHeader \}\);\s*\}/;

const upgradedRegister = ` // AUTH 2: POST /api/auth/register — Multi-Step Student Registration
  if (req.method === 'POST' && pathname === '/api/auth/register') {
    const body = await parseBody(req);
    const firstName = String(body.firstName || '').trim();
    const lastName = String(body.lastName || '').trim();
    const username = String(body.username || '').trim().toLowerCase();
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    const grade = String(body.grade || body.yearGroup || 'Grade 8');
    const country = String(body.country || 'Kenya');
    const termsAccepted = Boolean(body.termsAccepted !== false);
    const learningOption = String(body.learningOption || body.accountType || (body.joiningCode ? 'school' : 'independent'));
    const planChoice = String(body.plan || (learningOption === 'school' ? 'school' : 'student'));
    const joiningCode = String(body.joiningCode || '').trim().toUpperCase();
    const parentName = String(body.parentName || '').trim();
    const parentEmail = String(body.parentEmail || '').trim().toLowerCase();
    const parentPassword = String(body.parentPassword || '').trim();

    if (!firstName || !username || !email || !password) {
      return sendJson(res, 400, { success: false, error: 'Please provide all required account fields (Name, Username, Email, Password).' });
    }

    if (password.length < 6) {
      return sendJson(res, 400, { success: false, error: 'Password must be at least 6 characters long.' });
    }

    if (!termsAccepted) {
      return sendJson(res, 400, { success: false, error: 'Please accept the Terms of Service and Privacy Policy to create your account.' });
    }

    const db = loadDb();
    if (!db.users) db.users = getInitialDb().users;
    if (!db.profiles) db.profiles = {};
    if (!db.sessions) db.sessions = {};

    // Check duplicate username or email
    for (const u of Object.values(db.users)) {
      if (u.username && u.username.toLowerCase() === username) {
        return sendJson(res, 400, { success: false, error: 'Username is already taken. Please choose another.' });
      }
      if (u.email && u.email.toLowerCase() === email) {
        return sendJson(res, 400, { success: false, error: 'An account with this email address already exists. Please sign in.' });
      }
    }

    let verifiedSchoolName = null;
    let verifiedClassId = null;
    let verifiedClassName = null;
    let verifiedSubject = null;

    // If joiningCode provided, verify it first before creating account
    if (learningOption === 'school' && joiningCode) {
      const codeCheck = teacherData.verifyInvitationCode(joiningCode);
      if (!codeCheck.success) {
        return sendJson(res, 400, { success: false, error: codeCheck.error });
      }
      verifiedSchoolName = codeCheck.invitation.schoolName;
      verifiedClassId = codeCheck.invitation.classId;
      verifiedClassName = codeCheck.invitation.className;
      verifiedSubject = codeCheck.invitation.subject;
    }

    // Hash password
    const { hash, salt } = hashPassword(password);
    const newStudentId = 'student-' + Date.now();
    const newUserId = 'user-' + Date.now();
    const now = new Date();
    const trialEnd = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000).toISOString();

    const stage = (grade.includes('10') || grade.includes('11') || grade.includes('12'))
      ? 'Senior School'
      : (grade.includes('PP') ? 'Pre-Primary' : (parseInt(grade.replace(/\\D/g, '')) <= 6 ? 'Primary School' : 'Junior School'));

    // Accurate pricing metadata
    let planTitle = 'Myro Student';
    let planPrice = '$7.50 / month';
    if (learningOption === 'school' || joiningCode) {
      planTitle = 'School Connected (Greenwood Academy)';
      planPrice = 'Included with School Subscription';
    } else if (planChoice === 'independent_learning' || planChoice === 'independent') {
      planTitle = 'Myro Independent Learning (Student + Parent)';
      planPrice = '$12.50 / month';
    }

    // Create Clean Student Profile (Zero fake stats)
    const newProfile = {
      id: newStudentId,
      firstName,
      lastName,
      preferredFirstName: firstName,
      displayName: lastName ? \`\${firstName} \${lastName}\` : firstName,
      email,
      accountCreated: 'October 2026',
      yearGroup: grade,
      form: verifiedClassName || \`Class \${grade.replace(/\\D/g, '') || '8'}A\`,
      school: verifiedSchoolName || (learningOption === 'school' ? 'Pending School Connection' : 'Independent Learner'),
      classId: verifiedClassId || null,
      country,
      currency: 'USD',
      timezone: 'Africa/Nairobi',
      curriculum: 'kenya-cbc',
      educationStage: stage,
      grade,
      academicPathway: \`\${stage} Competency-Based Education (\${grade})\`,
      connectedToSchool: Boolean(verifiedSchoolName),
      accountType: learningOption === 'school' ? 'school' : 'independent',
      plan: planChoice,
      isDemo: false,
      level: 1,
      rankTier: 'Bronze',
      rankName: 'Bronze Scholar I',
      totalXp: 0,
      streakDays: 0,
      studyTimeMinutes: 0,
      completedSessions: 0,
      totalQuestionsAnswered: 0,
      totalCorrectAnswers: 0,
      enrolledSubjects: ['maths', 'integrated-science', 'pre-technical', 'agriculture', 'kiswahili', 'social-studies'],
      subjectMastery: {},
      unlockedAchievements: [],
      settings: {
        appearance: 'system',
        notifications: { newHomework: true, deadlines: true, feedback: true, achievements: true, reminders: true },
        accessibility: { reducedMotion: false, textSize: 'normal', highContrast: false }
      }
    };

    // User record
    const newUser = {
      id: newUserId,
      username,
      role: 'student',
      accountType: newProfile.accountType,
      plan: planChoice,
      email,
      displayName: newProfile.displayName,
      studentProfileId: newStudentId,
      school: newProfile.school,
      classId: newProfile.classId,
      passwordHash: hash,
      passwordSalt: salt,
      createdAt: now.toISOString(),
      trial: {
        active: true,
        plan: planTitle,
        daysRemaining: 14,
        priceMonthlyUSD: planPrice,
        currency: 'USD',
        note: \`14-Day Free Trial. Standard rate: \${planPrice}.\`,
        startDate: now.toISOString(),
        endDate: trialEnd
      }
    };

    // If joiningCode provided, redeem it immediately
    if (learningOption === 'school' && joiningCode) {
      teacherData.redeemInvitationCode(joiningCode, newStudentId, {
        profileId: newStudentId,
        firstName,
        lastName,
        displayName: newProfile.displayName,
        username
      });
    }

    // If Plan B Independent Learning ($12.50) with Parent details, create linked parent account
    let linkedParentUser = null;
    if (planChoice === 'independent_learning' || planChoice === 'independent') {
      const pEmail = parentEmail || (email.split('@')[0] + '.parent@example.com');
      const pUsername = ('parent_' + username).substring(0, 24);
      const pPass = parentPassword || 'Parent2026!';
      const pHash = hashPassword(pPass);
      const pUserId = 'user-parent-' + Date.now();

      linkedParentUser = {
        id: pUserId,
        username: pUsername,
        role: 'parent',
        displayName: parentName ? \`\${parentName} (Parent/Guardian)\` : \`\${firstName}'s Parent/Guardian\`,
        email: pEmail,
        linkedStudentUsername: username,
        linkedStudentProfileId: newStudentId,
        passwordHash: pHash.hash,
        passwordSalt: pHash.salt,
        createdAt: now.toISOString(),
        subscription: {
          plan: 'Myro Independent Learning',
          priceMonthlyUSD: '$12.50',
          covers: '1 Student + 1 Linked Parent',
          status: 'Active'
        }
      };

      db.users[pUsername] = linkedParentUser;
      newUser.linkedParentUsername = pUsername;
      newProfile.linkedParentUsername = pUsername;
    }

    db.profiles[newStudentId] = newProfile;
    db.users[username] = newUser;

    // Create session
    const sessionToken = 'myro_' + crypto.randomBytes(32).toString('hex');
    db.sessions[sessionToken] = {
      userId: newUserId,
      username,
      role: 'student',
      studentProfileId: newStudentId,
      createdAt: Date.now(),
      expiresAt: Date.now() + 30 * 24 * 60 * 60 * 1000
    };
    db.activeStudentId = newStudentId;
    saveDb(db);

    const cookieHeader = \`myro_session=\${sessionToken}; Path=/; HttpOnly; SameSite=Lax; Max-Age=\${30 * 24 * 3600}\`;

    return sendJson(res, 201, {
      success: true,
      token: sessionToken,
      redirect: '/app',
      user: {
        id: newUser.id,
        username: newUser.username,
        role: newUser.role,
        displayName: newUser.displayName,
        email: newUser.email,
        school: newUser.school,
        classId: newUser.classId,
        plan: newUser.plan,
        trial: newUser.trial,
        linkedParentUsername: newUser.linkedParentUsername || null
      },
      profile: newProfile,
      linkedParent: linkedParentUser ? {
        username: linkedParentUser.username,
        displayName: linkedParentUser.displayName,
        email: linkedParentUser.email
      } : null
    }, { 'Set-Cookie': cookieHeader });
  }`;

if (oldRegisterPattern.test(serverJs)) {
  serverJs = serverJs.replace(oldRegisterPattern, upgradedRegister);
  fs.writeFileSync('server.js', serverJs, 'utf8');
  console.log('✓ Successfully upgraded POST /api/auth/register in server.js');
} else {
  console.log('! Could not match oldRegisterPattern');
}
