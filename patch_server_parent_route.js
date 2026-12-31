const fs = require('fs');

let serverCode = fs.readFileSync('server.js', 'utf8');

// 1. Add linkedStudentUsername to getSessionUser
const oldGetSession = `    teacherProfileId: session.teacherProfileId
  };`;
const newGetSession = `    teacherProfileId: session.teacherProfileId,
    linkedStudentUsername: session.linkedStudentUsername || (session.user && session.user.linkedStudentUsername) || null
  };`;

if (serverCode.includes(oldGetSession)) {
  serverCode = serverCode.replace(oldGetSession, newGetSession);
  console.log('✓ Updated getSessionUser with linkedStudentUsername');
} else {
  console.log('! oldGetSession not found');
}

// 2. Add parent redirect in /api/auth/login
const oldRedirect = `    let redirectUrl = '/app';
    if (user.role === 'school_admin') {
      redirectUrl = '/admin';
    } else if (user.role === 'teacher') {
      redirectUrl = '/teacher';
    }`;

const newRedirect = `    let redirectUrl = '/app';
    if (user.role === 'school_admin') {
      redirectUrl = '/admin';
    } else if (user.role === 'teacher') {
      redirectUrl = '/teacher';
    } else if (user.role === 'parent') {
      redirectUrl = '/parent';
    }`;

if (serverCode.includes(oldRedirect)) {
  serverCode = serverCode.replace(oldRedirect, newRedirect);
  console.log('✓ Updated login redirectUrl for parent');
} else {
  console.log('! oldRedirect not found');
}

// 3. Add Environment P: Dedicated Parent Dashboard route
const anchorBeforeStudent = `  // Environment B: Student Learning Platform (/app and /app/*)`;
const parentRouteCode = `  // Environment P: Dedicated Parent Dashboard (/parent and /parent/*)
  if (pathname === '/parent' || pathname.startsWith('/parent/') || pathname === '/parent.html') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);

    // If unauthenticated, redirect to login
    if (!sessionData) {
      res.writeHead(302, { 'Location': '/login?portal=parent' });
      res.end();
      return;
    }

    const parentFilePath = path.join(PUBLIC_DIR, 'parent.html');
    fs.readFile(parentFilePath, (err, content) => {
      if (err) {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Error loading parent portal');
        return;
      }
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(content);
    });
    return;
  }

  `;

if (serverCode.includes(anchorBeforeStudent) && !serverCode.includes("pathname === '/parent'")) {
  serverCode = serverCode.replace(anchorBeforeStudent, parentRouteCode + anchorBeforeStudent);
  console.log('✓ Added /parent route handler in server.js');
} else {
  console.log('! /parent route already exists or anchor not found');
}

fs.writeFileSync('server.js', serverCode, 'utf8');
console.log('Finished updating server.js');
