const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const browserPath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const CDP_PORT = 9298;
const USER_DATA_DIR = path.join(process.env.TEMP || 'C:\\Temp', 'edge_master_audit_' + Date.now());
const ARTIFACT_DIR = 'C:/Users/Mo/.gemini/antigravity/brain/c65f3439-8822-4099-a4a0-a646ba762c08/evidence';

if (!fs.existsSync(ARTIFACT_DIR)) {
  fs.mkdirSync(ARTIFACT_DIR, { recursive: true });
}

async function run() {
  console.log('Launching headless browser for master multi-role visual evidence...');
  const browserProc = spawn(browserPath, [
    '--headless=new',
    `--remote-debugging-port=${CDP_PORT}`,
    `--user-data-dir=${USER_DATA_DIR}`,
    '--no-sandbox',
    '--disable-gpu',
    '--window-size=1440,920',
    'about:blank'
  ]);

  try {
    let wsUrl = null;
    for (let i = 0; i < 30; i++) {
      try {
        const res = await fetch(`http://127.0.0.1:${CDP_PORT}/json`);
        if (res.ok) {
          const tabs = await res.json();
          const tab = tabs.find(t => t.type === 'page' && t.webSocketDebuggerUrl);
          if (tab) { wsUrl = tab.webSocketDebuggerUrl; break; }
        }
      } catch (e) {}
      await new Promise(r => setTimeout(r, 200));
    }

    if (!wsUrl) throw new Error('Could not connect to Edge via CDP');
    const ws = new WebSocket(wsUrl);

    let msgId = 1;
    const pending = new Map();
    ws.onmessage = e => {
      const d = JSON.parse(e.data);
      if (d.id && pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id); }
    };
    function send(method, params = {}) {
      return new Promise((resolve, reject) => {
        const id = msgId++;
        pending.set(id, r => r.error ? reject(r.error) : resolve(r.result));
        ws.send(JSON.stringify({ id, method, params }));
      });
    }

    await new Promise(r => ws.onopen = r);
    await send('Page.enable');
    await send('Runtime.enable');

    async function evaluate(expression) {
      const res = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
      return res.result ? res.result.value : null;
    }

    // -------------------------------------------------------------
    // Evidence 1: Headteacher Isolated Directory
    // -------------------------------------------------------------
    console.log('Capturing Evidence 1: Headteacher Isolated Directory ...');
    await send('Page.navigate', { url: 'http://localhost:3030/admin-login' });
    await new Promise(r => setTimeout(r, 800));

    // Register & Login fresh Headteacher
    const htName = 'ht_vis_' + Date.now();
    await evaluate(`
      (async function() {
        const reg = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            role: 'school_admin',
            username: '${htName}',
            password: 'Password123!',
            email: '${htName}@audit.edu',
            displayName: 'Headteacher Kamau',
            schoolName: 'Rift Valley Pilot School'
          })
        });
        const d = await reg.json();
        localStorage.setItem('myro_session_token', d.token);
        localStorage.setItem('myro_admin_token', d.token);
        localStorage.setItem('myro_user', JSON.stringify(d.user));
        document.cookie = 'myro_admin_session=' + d.token + '; path=/;';
        window.location.href = '/admin#teachers';
      })()
    `);
    await new Promise(r => setTimeout(r, 2000));
    const shot1 = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(ARTIFACT_DIR, 'evidence_01_headteacher_isolated_directory.png'), Buffer.from(shot1.data, 'base64'));
    console.log('Saved evidence_01_headteacher_isolated_directory.png');

    // -------------------------------------------------------------
    // Evidence 2: Teacher Portal Quizzes View
    // -------------------------------------------------------------
    console.log('Capturing Evidence 2: Teacher Quizzes View ...');
    await evaluate(`fetch('/api/auth/logout', { method: 'POST' })`);
    localStorageClear: await evaluate(`localStorage.clear(); sessionStorage.clear();`);
    await send('Page.navigate', { url: 'http://localhost:3030/teacher-login' });
    await new Promise(r => setTimeout(r, 800));

    const tcName = 'tc_vis_' + Date.now();
    await evaluate(`
      (async function() {
        const reg = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            role: 'teacher',
            username: '${tcName}',
            password: 'Password123!',
            email: '${tcName}@audit.edu',
            displayName: 'Teacher Faith Mutua',
            schoolName: 'Rift Valley Pilot School'
          })
        });
        const d = await reg.json();
        localStorage.setItem('myro_session_token', d.token);
        localStorage.setItem('myro_teacher_token', d.token);
        localStorage.setItem('myro_user', JSON.stringify(d.user));
        document.cookie = 'myro_teacher_session=' + d.token + '; path=/;';

        // Create class & published quiz
        const clRes = await fetch('/api/teacher/classes/create', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + d.token },
          body: JSON.stringify({ name: 'Grade 8 Science Alpha', grade: 'Grade 8', stream: 'Alpha', subject: 'Integrated Science', maxStudents: 35 })
        });
        const cData = await clRes.json();
        window.__inviteCode = cData.class.invitationCode;

        await fetch('/api/teacher/quizzes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + d.token },
          body: JSON.stringify({
            title: 'Grade 8 Science: Cell Biology & Lab Safety',
            subject: 'Integrated Science',
            grade: 'Grade 8',
            classId: cData.class.id,
            recipientType: 'class',
            recipientIds: [cData.class.id],
            timeLimitMinutes: 30,
            status: 'published',
            questions: [
              { id: 'q1', type: 'multiple-choice', prompt: 'Which organelle is the powerhouse of eukaryotic cells?', options: ['Mitochondria', 'Ribosome', 'Nucleus', 'Golgi'], correctAnswer: 'Mitochondria', correctIndex: 0, marks: 5 },
              { id: 'q2', type: 'long-written', prompt: 'Describe 3 safety precautions when heating liquids in a test tube.', marks: 10, rubric: 'Point opening away, use holder, gentle heat.' }
            ]
          })
        });

        window.location.href = '/teacher#quizzes';
      })()
    `);
    await new Promise(r => setTimeout(r, 2500));
    const shot2 = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(ARTIFACT_DIR, 'evidence_02_teacher_quizzes_workspace.png'), Buffer.from(shot2.data, 'base64'));
    console.log('Saved evidence_02_teacher_quizzes_workspace.png');

    const inviteCode = await evaluate(`window.__inviteCode`);

    // -------------------------------------------------------------
    // Evidence 3: Student Portal Quizzes View
    // -------------------------------------------------------------
    console.log('Capturing Evidence 3: Student Quizzes View (Active Available Quiz) ...');
    await evaluate(`fetch('/api/auth/logout', { method: 'POST' })`);
    await evaluate(`localStorage.clear(); sessionStorage.clear();`);
    await send('Page.navigate', { url: 'http://localhost:3030/login' });
    await new Promise(r => setTimeout(r, 800));

    const stName = 'st_vis_' + Date.now();
    await evaluate(`
      (async function() {
        const reg = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            role: 'student',
            username: '${stName}',
            password: 'Password123!',
            email: '${stName}@audit.edu',
            displayName: 'Wanjiku Kamau',
            schoolName: 'Rift Valley Pilot School'
          })
        });
        const d = await reg.json();
        localStorage.setItem('myro_session_token', d.token);
        localStorage.setItem('myro_student_token', d.token);
        localStorage.setItem('myro_user', JSON.stringify(d.user));
        document.cookie = 'myro_student_session=' + d.token + '; path=/;';

        // Join class
        await fetch('/api/invitations/redeem', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + d.token },
          body: JSON.stringify({ code: '${inviteCode}' })
        });

        window.location.href = '/app#quizzes';
      })()
    `);
    await new Promise(r => setTimeout(r, 2500));
    const shot3 = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(ARTIFACT_DIR, 'evidence_03_student_quizzes_available.png'), Buffer.from(shot3.data, 'base64'));
    console.log('Saved evidence_03_student_quizzes_available.png');

    // -------------------------------------------------------------
    // Evidence 4: Parent Portal Live Sync
    // -------------------------------------------------------------
    console.log('Capturing Evidence 4: Parent Portal Live Sync ...');
    await evaluate(`fetch('/api/auth/logout', { method: 'POST' })`);
    await evaluate(`localStorage.clear(); sessionStorage.clear();`);

    const indName = 'ind_vis_' + Date.now();
    const parName = 'par_vis_' + Date.now();
    await evaluate(`
      (async function() {
        // Register Independent Learner
        const indReg = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            role: 'independent',
            username: '${indName}',
            password: 'Password123!',
            email: '${indName}@audit.edu',
            displayName: 'Amina Mohamed',
            schoolName: 'Independent Homeschool'
          })
        });
        const indD = await indReg.json();

        // Log 65 XP and 15 mins study time
        await fetch('/api/independent/study-session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + indD.token },
          body: JSON.stringify({ minutes: 15, mode: 'practice', subject: 'maths', xpEarned: 65 })
        });

        // Generate parent linking code
        const codeRes = await fetch('/api/independent/parent/invite', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + indD.token }
        });
        const codeData = await codeRes.json();
        const pCode = codeData.code || codeData.linkingCode;

        // Register Parent
        const parReg = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            role: 'parent',
            username: '${parName}',
            password: 'Password123!',
            email: '${parName}@audit.edu',
            displayName: 'Fatuma Mohamed'
          })
        });
        const parD = await parReg.json();
        localStorage.setItem('myro_session_token', parD.token);
        localStorage.setItem('myro_parent_token', parD.token);
        localStorage.setItem('myro_user', JSON.stringify(parD.user));
        document.cookie = 'myro_parent_session=' + parD.token + '; path=/;';

        // Redeem link
        await fetch('/api/parent/link/redeem', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + parD.token },
          body: JSON.stringify({ code: pCode })
        });

        window.location.href = '/parent#overview';
      })()
    `);
    await new Promise(r => setTimeout(r, 2500));
    const shot4 = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(ARTIFACT_DIR, 'evidence_04_parent_live_sync_progress.png'), Buffer.from(shot4.data, 'base64'));
    console.log('Saved evidence_04_parent_live_sync_progress.png');

    // -------------------------------------------------------------
    // Evidence 5: Independent Learner Portal
    // -------------------------------------------------------------
    console.log('Capturing Evidence 5: Independent Learner Portal ...');
    await evaluate(`fetch('/api/auth/logout', { method: 'POST' })`);
    await evaluate(`localStorage.clear(); sessionStorage.clear();`);
    await send('Page.navigate', { url: 'http://localhost:3030/independent-login' });
    await new Promise(r => setTimeout(r, 800));

    await evaluate(`
      (async function() {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: '${indName}', password: 'Password123!', portal: 'independent' })
        });
        const d = await res.json();
        localStorage.setItem('myro_session_token', d.token);
        localStorage.setItem('myro_independent_token', d.token);
        localStorage.setItem('myro_user', JSON.stringify(d.user));
        document.cookie = 'myro_independent_session=' + d.token + '; path=/;';
        window.location.href = '/independent#home';
      })()
    `);
    await new Promise(r => setTimeout(r, 2500));
    const shot5 = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(ARTIFACT_DIR, 'evidence_05_independent_learner_portal.png'), Buffer.from(shot5.data, 'base64'));
    console.log('Saved evidence_05_independent_learner_portal.png');

    ws.close();
    console.log('All 5 visual evidence screenshots captured successfully!');
  } finally {
    try { browserProc.kill(); } catch (e) {}
    try { fs.rmSync(USER_DATA_DIR, { recursive: true, force: true }); } catch (e) {}
  }
}

run().catch(err => {
  console.error('Evidence capture failed:', err);
  process.exit(1);
});
