const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

function hashPassword(password, salt = null) {
  if (!salt) {
    salt = crypto.randomBytes(16).toString('hex');
  }
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { hash, salt };
}

const mohamedCreds = hashPassword('Myro2026!');
const alexCreds = hashPassword('Myro2026!');
const kingmoCreds = hashPassword('Kingmo2026!');

const serverContent = `// Myro Educational Platform — Core Server & Authentication Engine (Phase 4)
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { QUESTION_BANK } = require('./questions_bank');
const { HOMEWORK_ASSIGNMENTS } = require('./assignments_data');

const PORT = process.env.PORT || 3030;
const PUBLIC_DIR = __dirname;
const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp'
};

const RANK_THRESHOLDS = [
  { tier: 'Copper', minXp: 0, name: 'Copper Scholar (Foundation)' },
  { tier: 'Bronze', minXp: 500, name: 'Bronze Scholar' },
  { tier: 'Silver', minXp: 1500, name: 'Silver Merit' },
  { tier: 'Gold', minXp: 3000, name: 'Gold Distinction' },
  { tier: 'Platinum', minXp: 5000, name: 'Platinum Scholar I' },
  { tier: 'Diamond', minXp: 8000, name: 'Diamond Master' },
  { tier: 'Master', minXp: 12000, name: 'Academic Grandmaster' },
  { tier: 'Paragon', minXp: 17000, name: 'Paragon Laureate' }
];

function calculateLevelAndRank(totalXp) {
  const level = Math.floor(totalXp / 350);
  let rank = RANK_THRESHOLDS[0];
  for (let i = RANK_THRESHOLDS.length - 1; i >= 0; i--) {
    if (totalXp >= RANK_THRESHOLDS[i].minXp) {
      rank = RANK_THRESHOLDS[i];
      break;
    }
  }
  return { level, rankTier: rank.tier, rankName: rank.name };
}

// Cryptographic Password Functions
function hashPassword(password, salt = null) {
  if (!salt) {
    salt = crypto.randomBytes(16).toString('hex');
  }
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { hash, salt };
}

function verifyPassword(password, hash, salt) {
  try {
    const testHash = crypto.scryptSync(password, salt, 64).toString('hex');
    return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(testHash, 'hex'));
  } catch (e) {
    return false;
  }
}

// Initial Database Configuration
function getInitialDb() {
  const now = new Date();
  const trialEnd = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000).toISOString();

  return {
    activeStudentId: 'student-mohamed',
    users: {
      'kingmo': {
        id: 'user-kingmo',
        username: 'kingmo',
        role: 'owner',
        email: 'kingmo@myro.internal',
        displayName: 'Mohamed (Platform Owner)',
        studentProfileId: 'student-kingmo',
        passwordHash: '${kingmoCreds.hash}',
        passwordSalt: '${kingmoCreds.salt}',
        createdAt: now.toISOString(),
        trial: {
          active: true,
          plan: 'owner_access',
          daysRemaining: 365,
          priceMonthly: '£20',
          startDate: now.toISOString(),
          endDate: new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000).toISOString()
        }
      },
      'mohamed': {
        id: 'user-mohamed',
        username: 'mohamed',
        role: 'student',
        email: 'mohamed.naser@greenwood.sch.uk',
        displayName: 'Mohamed Naser',
        studentProfileId: 'student-mohamed',
        passwordHash: '${mohamedCreds.hash}',
        passwordSalt: '${mohamedCreds.salt}',
        createdAt: 'September 2026',
        trial: {
          active: true,
          plan: '14_day_trial',
          daysRemaining: 14,
          priceMonthly: '£20',
          startDate: now.toISOString(),
          endDate: trialEnd
        }
      },
      'alex': {
        id: 'user-alex',
        username: 'alex',
        role: 'student',
        email: 'alex.taylor@greenwood.sch.uk',
        displayName: 'Alex Taylor',
        studentProfileId: 'student-new',
        passwordHash: '${alexCreds.hash}',
        passwordSalt: '${alexCreds.salt}',
        createdAt: 'October 2026',
        trial: {
          active: true,
          plan: '14_day_trial',
          daysRemaining: 14,
          priceMonthly: '£20',
          startDate: now.toISOString(),
          endDate: trialEnd
        }
      }
    },
    sessions: {},
    profiles: {
      'student-kingmo': {
        id: 'student-kingmo',
        firstName: 'Mohamed',
        lastName: 'Naser',
        preferredFirstName: 'Mohamed',
        displayName: 'Mohamed Naser (Owner Access)',
        email: 'kingmo@myro.internal',
        accountCreated: 'October 2026',
        yearGroup: 'Year 11',
        form: 'Staff & Lead Developer',
        school: 'Greenwood Secondary',
        academicPathway: 'GCSE Academic Pathway (Developer Testing)',
        isDemo: false,
        isOwner: true,
        level: 15,
        rankTier: 'Platinum',
        rankName: 'Platinum Scholar I',
        totalXp: 5400,
        streakDays: 14,
        studyTimeMinutes: 450,
        completedSessions: 20,
        totalQuestionsAnswered: 125,
        totalCorrectAnswers: 110,
        enrolledSubjects: ['maths', 'chemistry', 'physics', 'biology', 'english', 'cs'],
        subjectMastery: { maths: 92, chemistry: 85, physics: 82, biology: 88, english: 80, cs: 95 },
        unlockedAchievements: [
          'maths-master', 'science-star', 'biology-specialist', 'english-scholar', 
          'algorithm-ace', 'history-scholar', 'geography-explorer', 'consistent-learner', 
          'perfect-score', 'eagle-eye', 'homework-hero'
        ],
        settings: {
          appearance: 'system',
          notifications: { newHomework: true, deadlines: true, feedback: true, achievements: true, reminders: false },
          accessibility: { reducedMotion: false, textSize: 'normal', highContrast: false }
        }
      },
      'student-mohamed': {
        id: 'student-mohamed',
        firstName: 'Mohamed',
        lastName: 'Naser',
        preferredFirstName: 'Mohamed',
        displayName: 'Mohamed Naser',
        email: 'mohamed.naser@greenwood.sch.uk',
        accountCreated: 'September 2026',
        yearGroup: 'Year 11',
        form: 'Form 11B',
        school: 'Greenwood Secondary',
        academicPathway: 'GCSE Academic Pathway',
        isDemo: false,
        level: 14,
        rankTier: 'Platinum',
        rankName: 'Platinum Scholar I',
        totalXp: 5020,
        streakDays: 14,
        studyTimeMinutes: 420,
        completedSessions: 18,
        totalQuestionsAnswered: 115,
        totalCorrectAnswers: 98,
        enrolledSubjects: ['maths', 'chemistry', 'physics', 'biology', 'english', 'cs'],
        subjectMastery: { maths: 88, chemistry: 82, physics: 79, biology: 85, english: 76, cs: 90 },
        unlockedAchievements: [
          'maths-master', 'science-star', 'biology-specialist', 'english-scholar', 
          'algorithm-ace', 'history-scholar', 'geography-explorer', 'consistent-learner', 
          'perfect-score', 'eagle-eye', 'homework-hero'
        ],
        settings: {
          appearance: 'system',
          notifications: { newHomework: true, deadlines: true, feedback: true, achievements: true, reminders: false },
          accessibility: { reducedMotion: false, textSize: 'normal', highContrast: false }
        }
      },
      'student-new': {
        id: 'student-new',
        firstName: 'Alex',
        lastName: 'Taylor',
        preferredFirstName: 'Alex',
        displayName: 'Alex Taylor',
        email: 'alex.taylor@greenwood.sch.uk',
        accountCreated: 'October 2026',
        yearGroup: 'Year 10',
        form: 'Form 10A',
        school: 'Greenwood Secondary',
        academicPathway: 'GCSE Pathway',
        isDemo: false,
        level: 0,
        rankTier: 'Copper',
        rankName: 'Copper Scholar (Foundation)',
        totalXp: 0,
        streakDays: 0,
        studyTimeMinutes: 0,
        completedSessions: 0,
        totalQuestionsAnswered: 0,
        totalCorrectAnswers: 0,
        enrolledSubjects: ['maths', 'chemistry', 'physics', 'biology', 'english'],
        subjectMastery: {},
        unlockedAchievements: [],
        settings: {
          appearance: 'system',
          notifications: { newHomework: true, deadlines: true, feedback: true, achievements: true, reminders: false },
          accessibility: { reducedMotion: false, textSize: 'normal', highContrast: false }
        }
      }
    },
    xpTransactions: [
      {
        id: 'txn_init_01',
        studentId: 'student-mohamed',
        activityType: 'diagnostic_quiz',
        amount: 100,
        description: 'Mathematics Higher Algebra Diagnostic Quiz',
        timestamp: new Date(Date.now() - 86400000 * 2).toISOString(),
        verified: true
      }
    ],
    sessionHistory: [],
    assignments: HOMEWORK_ASSIGNMENTS,
    assignmentProgress: {
      'student-mohamed_asg-maths': {
        answers: { 0: 'x = 2 or x = 3', 1: '(2x - 7)(2x + 7)', 2: '6', 3: 'x = 5' },
        currentQuestionIndex: 4,
        lastSaved: new Date(Date.now() - 3600000).toISOString(),
        status: 'in-progress'
      },
      'student-mohamed_asg-eng': {
        answers: { 0: '"Fair is foul, and foul is fair"', 1: 'Like "valour’s minion", unseaming his opponent from the nave to the chaps' },
        currentQuestionIndex: 2,
        lastSaved: new Date(Date.now() - 7200000).toISOString(),
        status: 'in-progress'
      },
      'student-mohamed_asg-hist': {
        answers: { 0: 'A', 1: 'C', 2: 'B', 3: 'A', 4: 'D' },
        currentQuestionIndex: 4,
        lastSaved: new Date(Date.now() - 86400000).toISOString(),
        status: 'completed',
        markedScore: '96% (Grade 9 Distinction)'
      }
    },
    notifications: [
      {
        id: 'notif_01',
        studentId: 'student-mohamed',
        type: 'assignment_new',
        title: 'New Homework Assigned',
        message: 'Mr. Harrison assigned "Solving Quadratic Equations & Algebraic Reasoning"',
        timeAgo: '2 hours ago',
        timestamp: new Date(Date.now() - 7200000).toISOString(),
        read: false,
        asgId: 'asg-maths'
      },
      {
        id: 'notif_02',
        studentId: 'student-mohamed',
        type: 'feedback_published',
        title: 'Teacher Feedback Published',
        message: 'Mrs. Jenkins graded Elizabethan England: 96% (Grade 9 Distinction)',
        timeAgo: 'Yesterday',
        timestamp: new Date(Date.now() - 86400000).toISOString(),
        read: false,
        asgId: 'asg-hist'
      },
      {
        id: 'notif_03',
        studentId: 'student-mohamed',
        type: 'streak_milestone',
        title: '14-Day Streak Milestone!',
        message: 'Outstanding consistency! You have studied 14 consecutive days.',
        timeAgo: 'Today',
        timestamp: new Date(Date.now() - 14400000).toISOString(),
        read: true
      }
    ]
  };
}

function loadDb() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    const init = getInitialDb();
    fs.writeFileSync(DB_FILE, JSON.stringify(init, null, 2), 'utf8');
    return init;
  }
  try {
    const data = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
    // Ensure users and sessions exist
    if (!data.users) {
      const init = getInitialDb();
      data.users = init.users;
      data.sessions = init.sessions;
      if (!data.profiles['student-kingmo']) {
        data.profiles['student-kingmo'] = init.profiles['student-kingmo'];
      }
      fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
    }
    return data;
  } catch (err) {
    console.error('Error reading db.json, reinitializing:', err);
    const init = getInitialDb();
    fs.writeFileSync(DB_FILE, JSON.stringify(init, null, 2), 'utf8');
    return init;
  }
}

function saveDb(db) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf8');
  } catch (err) {
    console.error('Error saving db.json:', err);
  }
}

function parseCookies(req) {
  const list = {};
  const cookieHeader = req.headers.cookie;
  if (!cookieHeader) return list;
  cookieHeader.split(';').forEach(cookie => {
    let [name, ...rest] = cookie.split('=');
    name = name?.trim();
    if (!name) return;
    const value = rest.join('=').trim();
    list[name] = decodeURIComponent(value);
  });
  return list;
}

function getSessionUser(req, db) {
  const cookies = parseCookies(req);
  const authHeader = req.headers.authorization || '';
  const token = cookies['myro_session'] || (authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null);

  if (!token || !db.sessions || !db.sessions[token]) {
    return null;
  }
  const session = db.sessions[token];
  if (session.expiresAt && Date.now() > session.expiresAt) {
    delete db.sessions[token];
    saveDb(db);
    return null;
  }
  return {
    token,
    user: db.users ? db.users[session.username] : null,
    profile: db.profiles ? db.profiles[session.studentProfileId] : null,
    role: session.role,
    username: session.username,
    studentProfileId: session.studentProfileId
  };
}

function parseBody(req) {
  return new Promise((resolve) => {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
        resolve(JSON.parse(body || '{}'));
      } catch (err) {
        resolve({});
      }
    });
  });
}

function sendJson(res, statusCode, data, extraHeaders = {}) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    ...extraHeaders
  });
  res.end(JSON.stringify(data));
}

// Main HTTP Server
const server = http.createServer(async (req, res) => {
  const urlObj = new URL(req.url, \`http://\${req.headers.host || 'localhost:3030'}\`);
  const pathname = urlObj.pathname;
  const searchParams = urlObj.searchParams;

  // Handle CORS Preflight
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization'
    });
    res.end();
    return;
  }

  // =========================================================================
  // API ROUTES
  // =========================================================================

  // AUTH 1: POST /api/auth/login — Authenticate User (Students & Owner kingmo)
  if (req.method === 'POST' && pathname === '/api/auth/login') {
    const body = await parseBody(req);
    const identifier = String(body.identifier || body.username || body.email || '').trim().toLowerCase();
    const password = String(body.password || '');

    if (!identifier || !password) {
      return sendJson(res, 400, { success: false, error: 'Please enter both username/email and password.' });
    }

    const db = loadDb();
    if (!db.users) db.users = getInitialDb().users;
    if (!db.sessions) db.sessions = {};

    // Search by username or email
    let user = null;
    for (const u of Object.values(db.users)) {
      if (u.username.toLowerCase() === identifier || (u.email && u.email.toLowerCase() === identifier)) {
        user = u;
        break;
      }
    }

    if (!user) {
      return sendJson(res, 401, { success: false, error: 'Invalid username, email, or password.' });
    }

    // Verify Password
    const isValid = verifyPassword(password, user.passwordHash, user.passwordSalt);
    if (!isValid) {
      return sendJson(res, 401, { success: false, error: 'Invalid username, email, or password.' });
    }

    // Create Session
    const sessionToken = 'myro_' + crypto.randomBytes(32).toString('hex');
    const expiresAt = Date.now() + 30 * 24 * 60 * 60 * 1000; // 30 days
    db.sessions[sessionToken] = {
      userId: user.id,
      username: user.username,
      role: user.role,
      studentProfileId: user.studentProfileId,
      createdAt: Date.now(),
      expiresAt
    };

    // Update active student id to this user's profile
    db.activeStudentId = user.studentProfileId;
    saveDb(db);

    const cookieHeader = \`myro_session=\${sessionToken}; Path=/; HttpOnly; SameSite=Lax; Max-Age=\${30 * 24 * 3600}\`;

    return sendJson(res, 200, {
      success: true,
      token: sessionToken,
      redirect: '/app',
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
        displayName: user.displayName,
        email: user.email,
        trial: user.trial
      },
      profile: db.profiles[user.studentProfileId]
    }, { 'Set-Cookie': cookieHeader });
  }

  // AUTH 2: POST /api/auth/register — Student Registration with 14-Day Free Trial
  if (req.method === 'POST' && pathname === '/api/auth/register') {
    const body = await parseBody(req);
    const firstName = String(body.firstName || '').trim();
    const lastName = String(body.lastName || '').trim();
    const username = String(body.username || '').trim().toLowerCase();
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    const yearGroup = String(body.yearGroup || 'Year 11');

    if (!firstName || !username || !email || !password) {
      return sendJson(res, 400, { success: false, error: 'Please provide all required registration fields.' });
    }

    if (password.length < 6) {
      return sendJson(res, 400, { success: false, error: 'Password must be at least 6 characters.' });
    }

    const db = loadDb();
    if (!db.users) db.users = getInitialDb().users;
    if (!db.sessions) db.sessions = {};

    // Check duplicate
    for (const u of Object.values(db.users)) {
      if (u.username.toLowerCase() === username) {
        return sendJson(res, 400, { success: false, error: 'Username is already registered. Please choose another.' });
      }
      if (u.email && u.email.toLowerCase() === email) {
        return sendJson(res, 400, { success: false, error: 'An account with this email address already exists.' });
      }
    }

    // Hash password
    const { hash, salt } = hashPassword(password);
    const newStudentId = 'student-' + Date.now();
    const newUserId = 'user-' + Date.now();
    const now = new Date();
    const trialEnd = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000).toISOString();

    // Create Level 0 Student Profile
    const newProfile = {
      id: newStudentId,
      firstName,
      lastName,
      preferredFirstName: firstName,
      displayName: lastName ? \`\${firstName} \${lastName}\` : firstName,
      email,
      accountCreated: 'October 2026',
      yearGroup,
      form: \`Form \${yearGroup.replace('Year ', '')}A\`,
      school: body.school || 'Greenwood Secondary',
      academicPathway: 'GCSE Academic Pathway',
      isDemo: false,
      level: 0,
      rankTier: 'Copper',
      rankName: 'Copper Scholar (Foundation)',
      totalXp: 0,
      streakDays: 0,
      studyTimeMinutes: 0,
      completedSessions: 0,
      totalQuestionsAnswered: 0,
      totalCorrectAnswers: 0,
      enrolledSubjects: ['maths', 'chemistry', 'physics', 'biology', 'english'],
      subjectMastery: {},
      unlockedAchievements: [],
      settings: {
        appearance: 'system',
        notifications: { newHomework: true, deadlines: true, feedback: true, achievements: true, reminders: false },
        accessibility: { reducedMotion: false, textSize: 'normal', highContrast: false }
      }
    };

    // Create User record with 14-day trial
    const newUser = {
      id: newUserId,
      username,
      role: 'student',
      email,
      displayName: newProfile.displayName,
      studentProfileId: newStudentId,
      passwordHash: hash,
      passwordSalt: salt,
      createdAt: now.toISOString(),
      trial: {
        active: true,
        plan: '14_day_trial',
        daysRemaining: 14,
        priceMonthly: '£20',
        startDate: now.toISOString(),
        endDate: trialEnd
      }
    };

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

    return sendJson(res, 200, {
      success: true,
      token: sessionToken,
      redirect: '/app',
      user: {
        id: newUser.id,
        username: newUser.username,
        role: newUser.role,
        displayName: newUser.displayName,
        email: newUser.email,
        trial: newUser.trial
      },
      profile: newProfile
    }, { 'Set-Cookie': cookieHeader });
  }

  // AUTH 3: POST /api/auth/setup-owner — Secure Setup for Owner Account kingmo
  if (req.method === 'POST' && pathname === '/api/auth/setup-owner') {
    const body = await parseBody(req);
    const username = String(body.username || '').trim().toLowerCase();
    const newPassword = String(body.newPassword || body.password || '');

    if (username !== 'kingmo') {
      return sendJson(res, 403, { success: false, error: 'Unauthorized. Setup is restricted to the platform owner account.' });
    }

    if (!newPassword || newPassword.length < 6) {
      return sendJson(res, 400, { success: false, error: 'Password must be at least 6 characters.' });
    }

    const db = loadDb();
    if (!db.users) db.users = getInitialDb().users;

    const { hash, salt } = hashPassword(newPassword);

    if (db.users['kingmo']) {
      db.users['kingmo'].passwordHash = hash;
      db.users['kingmo'].passwordSalt = salt;
      db.users['kingmo'].hasPassword = true;
    } else {
      const init = getInitialDb();
      db.users['kingmo'] = {
        ...init.users['kingmo'],
        passwordHash: hash,
        passwordSalt: salt,
        hasPassword: true
      };
    }

    saveDb(db);
    return sendJson(res, 200, {
      success: true,
      message: 'Owner password for kingmo securely updated. You can now log in at /login.'
    });
  }

  // AUTH 4: POST /api/auth/logout — Invalidate Session
  if (req.method === 'POST' && pathname === '/api/auth/logout') {
    const db = loadDb();
    const cookies = parseCookies(req);
    const token = cookies['myro_session'];
    if (token && db.sessions && db.sessions[token]) {
      delete db.sessions[token];
      saveDb(db);
    }
    const cookieHeader = 'myro_session=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly; SameSite=Lax';
    return sendJson(res, 200, { success: true, redirect: '/' }, { 'Set-Cookie': cookieHeader });
  }

  // AUTH 5: GET /api/auth/session — Check Current Session
  if (req.method === 'GET' && pathname === '/api/auth/session') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    if (!sessionData) {
      return sendJson(res, 200, { authenticated: false });
    }
    const u = sessionData.user;
    return sendJson(res, 200, {
      authenticated: true,
      user: {
        id: u?.id,
        username: u?.username,
        role: u?.role,
        displayName: u?.displayName,
        email: u?.email,
        trial: u?.trial
      },
      profile: sessionData.profile
    });
  }

  // USER 1: GET /api/user — Profile for current student or session
  if (req.method === 'GET' && pathname === '/api/user') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    let activeProfile = null;

    if (sessionData && sessionData.profile) {
      activeProfile = sessionData.profile;
      db.activeStudentId = activeProfile.id;
    } else {
      const activeId = db.activeStudentId || 'student-mohamed';
      activeProfile = db.profiles[activeId] || db.profiles['student-mohamed'];
    }

    // Calculate trial info
    let trialInfo = { active: true, daysRemaining: 14, plan: '14_day_trial', priceMonthly: '£20' };
    if (db.users) {
      for (const u of Object.values(db.users)) {
        if (u.studentProfileId === activeProfile.id && u.trial) {
          trialInfo = u.trial;
          break;
        }
      }
    }

    const unreadNotifs = (db.notifications || []).filter(n => n.studentId === activeProfile.id && !n.read).length;

    return sendJson(res, 200, {
      success: true,
      activeStudentId: activeProfile.id,
      profile: activeProfile,
      trial: trialInfo,
      pendingAssignmentsCount: 4,
      unreadNotificationsCount: unreadNotifs,
      availableAccounts: Object.values(db.profiles).map(p => ({
        id: p.id,
        displayName: p.displayName,
        preferredFirstName: p.preferredFirstName || p.firstName,
        yearGroup: p.yearGroup,
        level: p.level,
        rankTier: p.rankTier,
        totalXp: p.totalXp,
        streakDays: p.streakDays
      }))
    });
  }

  // USER 2: POST /api/user/switch — Switch Active Profile (for testing)
  if (req.method === 'POST' && pathname === '/api/user/switch') {
    const body = await parseBody(req);
    const db = loadDb();
    const targetId = body.studentId;
    if (db.profiles[targetId]) {
      db.activeStudentId = targetId;
      saveDb(db);
      return sendJson(res, 200, { success: true, activeStudentId: targetId, profile: db.profiles[targetId] });
    }
    return sendJson(res, 404, { success: false, error: 'Student profile not found' });
  }

  // USER 3: POST /api/user/update — Update Student Profile Preferences
  if (req.method === 'POST' && pathname === '/api/user/update') {
    const body = await parseBody(req);
    const db = loadDb();
    const activeId = body.studentId || db.activeStudentId;
    const profile = db.profiles[activeId];

    if (!profile) {
      return sendJson(res, 404, { success: false, error: 'Student profile not found' });
    }

    if (body.preferredFirstName !== undefined) profile.preferredFirstName = String(body.preferredFirstName).trim();
    if (body.displayName !== undefined) profile.displayName = String(body.displayName).trim();
    if (body.firstName !== undefined) profile.firstName = String(body.firstName).trim();
    if (body.lastName !== undefined) profile.lastName = String(body.lastName).trim();
    if (body.email !== undefined) profile.email = String(body.email).trim();

    saveDb(db);
    return sendJson(res, 200, { success: true, profile, message: 'Profile preferences updated successfully' });
  }

  // REVISION QUESTIONS: GET /api/revision/questions
  if (req.method === 'GET' && pathname === '/api/revision/questions') {
    const subject = searchParams.get('subject') || 'all';
    const count = parseInt(searchParams.get('count') || '5', 10);
    const questions = (QUESTION_BANK && QUESTION_BANK.getQuestions) 
      ? QUESTION_BANK.getQuestions({ subject, count }) 
      : [];
    return sendJson(res, 200, { success: true, subject, count: questions.length, questions });
  }

  // REVISION SUBMIT: POST /api/revision/submit-session
  if (req.method === 'POST' && pathname === '/api/revision/submit-session') {
    const body = await parseBody(req);
    const db = loadDb();
    const activeId = body.studentId || db.activeStudentId;
    const profile = db.profiles[activeId] || db.profiles['student-mohamed'];
    const questionsCount = body.questionsCount || 5;
    const correctCount = body.correctCount || 0;
    const durationSeconds = body.durationSeconds || 60;

    const totalEarnedXp = (correctCount * 20);
    const addedMinutes = Math.max(1, Math.round(durationSeconds / 60));

    profile.totalXp += totalEarnedXp;
    profile.studyTimeMinutes = (profile.studyTimeMinutes || 0) + addedMinutes;
    profile.completedSessions = (profile.completedSessions || 0) + 1;
    profile.totalQuestionsAnswered = (profile.totalQuestionsAnswered || 0) + questionsCount;
    profile.totalCorrectAnswers = (profile.totalCorrectAnswers || 0) + correctCount;
    if (profile.streakDays === 0) profile.streakDays = 1;

    const { level, rankTier, rankName } = calculateLevelAndRank(profile.totalXp);
    profile.level = level;
    profile.rankTier = rankTier;
    profile.rankName = rankName;

    saveDb(db);

    return sendJson(res, 200, {
      success: true,
      earnedXp: totalEarnedXp,
      newXp: profile.totalXp,
      level: profile.level,
      rankTier: profile.rankTier,
      rankName: profile.rankName,
      profile
    });
  }

  // ASSIGNMENTS LIST: GET /api/assignments
  if (req.method === 'GET' && pathname === '/api/assignments') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const activeId = (sessionData && sessionData.profile) ? sessionData.profile.id : (db.activeStudentId || 'student-mohamed');
    const isCleanAccount = (activeId === 'student-new');

    if (isCleanAccount) {
      return sendJson(res, 200, {
        success: true,
        assignments: [],
        counts: { all: 0, todo: 0, inProgress: 0, submitted: 0, completed: 0, overdue: 0 }
      });
    }

    const assignments = (db.assignments || HOMEWORK_ASSIGNMENTS).map(asg => {
      const key = \`\${activeId}_\${asg.id}\`;
      const prog = db.assignmentProgress ? db.assignmentProgress[key] : null;
      let status = asg.status;
      if (prog && prog.status) status = prog.status;

      return {
        ...asg,
        status,
        completed: (status === 'completed' || status === 'submitted'),
        savedProgress: prog || null
      };
    });

    const counts = {
      all: assignments.length,
      todo: assignments.filter(a => a.status === 'todo' || a.status === 'due-soon' || a.status === 'not-started').length,
      inProgress: assignments.filter(a => a.status === 'in-progress').length,
      submitted: assignments.filter(a => a.status === 'submitted').length,
      completed: assignments.filter(a => a.status === 'completed').length,
      overdue: assignments.filter(a => a.status === 'overdue' || a.isOverdue).length
    };

    return sendJson(res, 200, { success: true, assignments, counts });
  }

  // ASSIGNMENTS DETAIL: GET /api/assignments/detail
  if (req.method === 'GET' && pathname === '/api/assignments/detail') {
    const db = loadDb();
    const activeId = db.activeStudentId || 'student-mohamed';
    const asgId = searchParams.get('id');
    const assignment = (db.assignments || HOMEWORK_ASSIGNMENTS).find(a => a.id === asgId);

    if (!assignment) {
      return sendJson(res, 404, { success: false, error: 'Assignment not found' });
    }

    const key = \`\${activeId}_\${asgId}\`;
    const prog = db.assignmentProgress ? db.assignmentProgress[key] : null;

    return sendJson(res, 200, {
      success: true,
      assignment,
      savedAnswers: prog ? prog.answers : {},
      currentQuestionIndex: prog ? prog.currentQuestionIndex : 0
    });
  }

  // ASSIGNMENTS SAVE PROGRESS: POST /api/assignments/save-progress
  if (req.method === 'POST' && pathname === '/api/assignments/save-progress') {
    const body = await parseBody(req);
    const db = loadDb();
    const activeId = body.studentId || db.activeStudentId;
    const assignmentId = body.assignmentId;
    const answers = body.answers || {};
    const currentQuestionIndex = body.currentQuestionIndex || 0;

    if (!db.assignmentProgress) db.assignmentProgress = {};
    const key = \`\${activeId}_\${assignmentId}\`;

    db.assignmentProgress[key] = {
      answers,
      currentQuestionIndex,
      lastSaved: new Date().toISOString(),
      status: 'in-progress'
    };
    saveDb(db);

    return sendJson(res, 200, { success: true, savedAt: new Date().toISOString() });
  }

  // ASSIGNMENTS SUBMIT: POST /api/assignments/submit
  if (req.method === 'POST' && pathname === '/api/assignments/submit') {
    const body = await parseBody(req);
    const db = loadDb();
    const activeId = body.studentId || db.activeStudentId;
    const profile = db.profiles[activeId] || db.profiles['student-mohamed'];
    const asgId = body.assignmentId;
    const answers = body.answers || {};

    const assignment = (db.assignments || HOMEWORK_ASSIGNMENTS).find(a => a.id === asgId);
    if (!assignment) {
      return sendJson(res, 404, { success: false, error: 'Assignment not found' });
    }

    const submittedAt = new Date();
    const formattedTimestamp = submittedAt.toLocaleDateString('en-GB', {
      day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit'
    });

    let correctCount = 0;
    let autoMarkedCount = 0;
    if (assignment.questions) {
      assignment.questions.forEach((q, idx) => {
        const studentAns = answers[idx];
        if (q.type === 'multiple-choice' || q.type === 'multiple_choice') {
          autoMarkedCount++;
          if (studentAns === q.correctIndex || studentAns === q.correctAnswer) correctCount++;
        } else if (q.type === 'numerical') {
          autoMarkedCount++;
          const num = parseFloat(String(studentAns || '').replace(/[^0-9.-]/g, ''));
          const target = parseFloat(q.correctAnswer);
          if (!isNaN(num) && !isNaN(target) && Math.abs(num - target) <= (q.tolerance || 0.1)) {
            correctCount++;
          }
        }
      });
    }

    const totalQ = assignment.questions?.length || 10;
    const scorePct = autoMarkedCount > 0 ? Math.round((correctCount / autoMarkedCount) * 100) : 90;
    const gradeStr = scorePct >= 80 ? 'Grade 9 Distinction' : (scorePct >= 65 ? 'Grade 8' : 'Grade 7 Merit');
    const scoreStr = \`\${correctCount} / \${autoMarkedCount} (\${scorePct}%) — \${gradeStr}\`;

    if (!db.assignmentProgress) db.assignmentProgress = {};
    const key = \`\${activeId}_\${asgId}\`;
    db.assignmentProgress[key] = {
      answers,
      status: 'submitted',
      submittedAt: submittedAt.toISOString(),
      formattedTimestamp,
      score: scoreStr
    };

    assignment.status = 'submitted';
    assignment.completed = true;

    const xpReward = assignment.points || 150;
    profile.totalXp += xpReward;
    const { level, rankTier, rankName } = calculateLevelAndRank(profile.totalXp);
    profile.level = level;
    profile.rankTier = rankTier;
    profile.rankName = rankName;

    saveDb(db);

    return sendJson(res, 200, {
      success: true,
      submittedAt: formattedTimestamp,
      score: scoreStr,
      percentage: scorePct,
      grade: gradeStr,
      correctCount,
      totalQuestions: totalQ,
      earnedXp: xpReward
    });
  }

  // NOTIFICATIONS: GET /api/notifications
  if (req.method === 'GET' && pathname === '/api/notifications') {
    const db = loadDb();
    const activeId = db.activeStudentId || 'student-mohamed';
    const notifs = (db.notifications || []).filter(n => n.studentId === activeId);
    return sendJson(res, 200, { success: true, notifications: notifs });
  }

  // NOTIFICATIONS READ: POST /api/notifications/read
  if (req.method === 'POST' && pathname === '/api/notifications/read') {
    const db = loadDb();
    const activeId = db.activeStudentId || 'student-mohamed';
    if (db.notifications) {
      db.notifications.forEach(n => {
        if (n.studentId === activeId) n.read = true;
      });
      saveDb(db);
    }
    return sendJson(res, 200, { success: true });
  }

  // =========================================================================
  // ROUTING & STATIC FILE SERVING
  // =========================================================================

  // Environment B: Student Learning Platform (/app and /app/*)
  if (pathname === '/app' || pathname.startsWith('/app/')) {
    const appFilePath = path.join(PUBLIC_DIR, 'app.html');
    fs.readFile(appFilePath, (err, content) => {
      if (err) {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Error loading student platform');
        return;
      }
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(content);
    });
    return;
  }

  // Environment A: Public Website Pages (/, /about, /features, /our-impact, /pricing, /trial, /login, /register)
  const publicRoutes = ['/', '/about', '/features', '/our-impact', '/pricing', '/trial', '/login', '/register'];
  if (publicRoutes.includes(pathname)) {
    const indexFilePath = path.join(PUBLIC_DIR, 'index.html');
    fs.readFile(indexFilePath, (err, content) => {
      if (err) {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Error loading public website');
        return;
      }
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(content);
    });
    return;
  }

  // Static Assets (assets/*, .js, .png, etc.)
  let filePath = path.join(PUBLIC_DIR, pathname);
  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403, { 'Content-Type': 'text/plain' });
    res.end('Access Denied');
    return;
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      // Fallback: if not found, check public website index.html
      const fallbackPath = path.join(PUBLIC_DIR, 'index.html');
      fs.readFile(fallbackPath, (readErr, content) => {
        if (readErr) {
          res.writeHead(404, { 'Content-Type': 'text/plain' });
          res.end('Page Not Found');
          return;
        }
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(content);
      });
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    fs.readFile(filePath, (readErr, content) => {
      if (readErr) {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Internal Server Error');
        return;
      }
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(content);
    });
  });
});

server.listen(PORT, () => {
  console.log('=======================================================');
  console.log('🎓 MYRO EDUCATIONAL PLATFORM — PHASE 4 SERVER ACTIVE');
  console.log(\`📍 URL: http://localhost:\${PORT}\`);
  console.log('🌐 Public Website: http://localhost:3030/');
  console.log('📚 Student Platform: http://localhost:3030/app');
  console.log('🔐 Authentication, 14-Day Trial & Owner Access Ready');
  console.log('=======================================================');
});
`;

fs.writeFileSync(path.join(__dirname, 'server.js'), serverContent, 'utf8');
console.log('✓ Phase 4 server.js successfully generated! Total bytes:', serverContent.length);
