// capture_teacher_classroom_screenshots.js
// Visual verification capture for Teacher Portal, Classrooms, Class Codes & Homework System

const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const browserPath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const CDP_PORT = 9298;
const USER_DATA_DIR = path.join(process.env.TEMP || 'C:\\Temp', 'edge_teacher_verify_' + Date.now());
const ARTIFACT_DIR = 'C:/Users/Mo/.gemini/antigravity/brain/c65f3439-8822-4099-a4a0-a646ba762c08';

async function run() {
  console.log('Launching Edge headless for Teacher & Classroom visual verification...');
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

    async function takeScreenshot(filename) {
      const res = await send('Page.captureScreenshot', { format: 'png' });
      const targetPath = path.join(ARTIFACT_DIR, filename);
      fs.writeFileSync(targetPath, Buffer.from(res.data, 'base64'));
      console.log(`[SCREENSHOT CAPTURED] ${filename}`);
    }

    // =========================================================================
    // 1. FRESH TEACHER REGISTRATION & EMPTY OVERVIEW STATE
    // =========================================================================
    console.log('\n--- 1. Registering Fresh Teacher for Visual Proof ---');
    const freshTeacherUser = 'teacher_verify_' + Date.now();
    const freshTeacherEmail = `teacher_${Date.now()}@greenwood.co.ke`;

    // Direct API register
    const regRes = await fetch('http://localhost:3030/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        firstName: 'Kennedy',
        lastName: 'Ochieng',
        username: freshTeacherUser,
        email: freshTeacherEmail,
        password: 'Password123!',
        role: 'teacher',
        schoolName: 'Greenwood Academy Nairobi'
      })
    });
    const regData = await regRes.json();
    const freshToken = regData.token;

    console.log('Navigating to http://localhost:3030/teacher ...');
    await send('Page.navigate', { url: 'http://localhost:3030/teacher' });
    await new Promise(r => setTimeout(r, 800));

    // Inject session token and reload
    await evaluate(`
      localStorage.setItem('myro_session_token', '${freshToken}');
      document.cookie = 'myro_session=${freshToken}; path=/; max-age=86400';
    `);
    await send('Page.navigate', { url: 'http://localhost:3030/teacher' });
    await new Promise(r => setTimeout(r, 1200));

    console.log('Capturing: teacher_01_fresh_overview_empty_state.png...');
    await takeScreenshot('teacher_01_fresh_overview_empty_state.png');

    // =========================================================================
    // 2. CREATE CLASS CBC MODAL WITH SENIOR SCHOOL PATHWAYS
    // =========================================================================
    console.log('\n--- 2. Opening Create Class CBC Modal ---');
    await evaluate(`
      openCreateClassModal();
      const gradeSelect = document.getElementById('modal-class-grade');
      if (gradeSelect) {
        gradeSelect.value = 'Grade 10';
        handleModalGradeChange();
      }
      const nameInput = document.getElementById('modal-class-name');
      if (nameInput) nameInput.value = 'Grade 10 STEM Stream A';
      const subjInput = document.getElementById('modal-class-subject');
      if (subjInput) subjInput.value = 'Pure Mathematics & Integrated Science';
    `);
    await new Promise(r => setTimeout(r, 600));

    console.log('Capturing: teacher_02_create_class_cbc_modal.png...');
    await takeScreenshot('teacher_02_create_class_cbc_modal.png');

    // Close modal and actually create a class via API for this teacher
    await evaluate(`closeCreateClassModal();`);
    const createClassRes = await fetch('http://localhost:3030/api/teacher/classes', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${freshToken}`
      },
      body: JSON.stringify({
        grade: 'Grade 8',
        name: 'Grade 8 North Stream',
        stream: 'North Stream',
        subject: 'Integrated Science',
        subjectKey: 'science_8',
        pathway: ''
      })
    });
    const createdClassData = await createClassRes.json();
    const createdClassId = createdClassData.class ? createdClassData.class.id : null;

    // Get active joining code
    const codesRes = await fetch('http://localhost:3030/api/teacher/invitations', {
      headers: { 'Authorization': `Bearer ${freshToken}` }
    });
    const codesData = await codesRes.json();
    const joinCode = codesData.invitations && codesData.invitations[0] ? codesData.invitations[0].code : 'MYRO-8N-VERIFY';

    // Register a student and join this class
    const studentUser = 'student_verify_' + Date.now();
    const studentRegRes = await fetch('http://localhost:3030/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        firstName: 'David',
        lastName: 'Kiprono',
        username: studentUser,
        email: `${studentUser}@student.greenwood.co.ke`,
        password: 'Password123!',
        role: 'student'
      })
    });
    const studentRegData = await studentRegRes.json();
    const studentToken = studentRegData.token;

    // Student redeems join code
    await fetch('http://localhost:3030/api/student/classes/join', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${studentToken}`
      },
      body: JSON.stringify({ code: joinCode })
    });

    // =========================================================================
    // 3. CLASS ROSTER & ACTIVE JOINING CODES TABLE
    // =========================================================================
    console.log('\n--- 3. Navigating to Classes & Joining Codes Table ---');
    await evaluate(`
      navigateTo('classes');
    `);
    await new Promise(r => setTimeout(r, 1200));

    console.log('Capturing: teacher_03_class_roster_joining_codes.png...');
    await takeScreenshot('teacher_03_class_roster_joining_codes.png');

    // =========================================================================
    // 4. ASSIGNMENT BUILDER WITH 5 QUESTION TYPES
    // =========================================================================
    console.log('\n--- 4. Navigating to Assignment Builder ---');
    await evaluate(`
      navigateTo('assignment-builder');
      goToBuilderStep(4);
    `);
    await new Promise(r => setTimeout(r, 1000));

    console.log('Capturing: teacher_04_assignment_builder_question_types.png...');
    await takeScreenshot('teacher_04_assignment_builder_question_types.png');

    // Create and publish the assignment via API
    const asgCreateRes = await fetch('http://localhost:3030/api/teacher/assignments', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${freshToken}`
      },
      body: JSON.stringify({
        title: 'CBC Integrated Science Mid-Term Practical Challenge',
        classId: createdClassId,
        curriculumStrand: 'Living Things and Environmental Interactions',
        learningObjective: 'Demonstrate comprehension of cellular biology and conservation.',
        dueDate: new Date(Date.now() + 7 * 86400000).toISOString(),
        dueFormatted: 'Next Monday at 4:00 PM (EAT)',
        totalMarks: 25,
        publishImmediately: true,
        questions: [
          {
            id: 'q1',
            type: 'multiple-choice',
            prompt: 'Which organelle is known as the powerhouse of the cell?',
            marks: 5,
            options: ['Ribosome', 'Mitochondria', 'Nucleus', 'Endoplasmic Reticulum'],
            correctIndex: 1,
            correctAnswer: 'Mitochondria'
          },
          {
            id: 'q2',
            type: 'true-false',
            prompt: 'Metals are generally good conductors of electricity.',
            marks: 5,
            options: ['True', 'False'],
            correctAnswer: 'true'
          },
          {
            id: 'q3',
            type: 'numerical',
            prompt: 'Calculate the density of a mineral block with mass 120g and volume 40cm³ (g/cm³).',
            marks: 5,
            correctAnswer: '3.0'
          },
          {
            id: 'q4',
            type: 'written-response',
            prompt: 'Describe how soil conservation practices prevent gulley erosion on Kenyan hilly terrains.',
            marks: 10,
            correctAnswer: 'Terracing, cover cropping, contour farming, and check dams.'
          }
        ]
      })
    });
    const asgCreated = await asgCreateRes.json();
    const assignmentId = asgCreated.assignment ? asgCreated.assignment.id : null;

    // Student submits homework
    await fetch('http://localhost:3030/api/assignments/submit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${studentToken}`
      },
      body: JSON.stringify({
        assignmentId,
        answers: {
          0: 1,
          1: 'true',
          2: '3.0',
          3: 'Farmers build stone check dams, dig terraces along hill contours, and plant napier grass strips.'
        }
      })
    });

    // =========================================================================
    // 5. STUDENT HOMEWORK PORTAL VIEW
    // =========================================================================
    console.log('\n--- 5. Switching to Enrolled Student Homework Portal ---');
    await send('Page.navigate', { url: 'http://localhost:3030/app' });
    await new Promise(r => setTimeout(r, 800));

    await evaluate(`
      localStorage.setItem('myro_session_token', '${studentToken}');
      document.cookie = 'myro_session=${studentToken}; path=/; max-age=86400';
    `);
    await send('Page.navigate', { url: 'http://localhost:3030/app' });
    await new Promise(r => setTimeout(r, 1200));

    await evaluate(`
      if (typeof navigateTo === 'function') navigateTo('assignments');
    `);
    await new Promise(r => setTimeout(r, 1000));

    console.log('Capturing: teacher_05_student_homework_view.png...');
    await takeScreenshot('teacher_05_student_homework_view.png');

    // =========================================================================
    // 6. TEACHER SUBMISSION GRADING & RUBRIC PANEL
    // =========================================================================
    console.log('\n--- 6. Teacher Marking Panel & Feedback Verification ---');
    await send('Page.navigate', { url: 'http://localhost:3030/teacher' });
    await new Promise(r => setTimeout(r, 800));

    await evaluate(`
      localStorage.setItem('myro_session_token', '${freshToken}');
      document.cookie = 'myro_session=${freshToken}; path=/; max-age=86400';
    `);
    await send('Page.navigate', { url: 'http://localhost:3030/teacher' });
    await new Promise(r => setTimeout(r, 1200));

    // Navigate to assignments and open submissions modal
    await evaluate(`
      (async function() {
        await navigateTo('assignments');
        await openSubmissionsModal('${assignmentId}');
        setTimeout(() => {
          openGradingPanel('${assignmentId}', 'student-${studentUser}', 'David Kiprono', 9, 'Outstanding explanation of contour farming, check dams, and napier grass strips. Full marks awarded.');
        }, 300);
      })()
    `);
    await new Promise(r => setTimeout(r, 1500));

    console.log('Capturing: teacher_06_submission_grading_panel.png...');
    await takeScreenshot('teacher_06_submission_grading_panel.png');

    console.log('\n=============================================================');
    console.log('ALL 6 TEACHER & CLASSROOM VERIFICATION SCREENSHOTS CAPTURED!');
    console.log('=============================================================\n');

  } catch (err) {
    console.error('Visual capture error:', err);
  } finally {
    browserProc.kill();
    try { fs.rmSync(USER_DATA_DIR, { recursive: true, force: true }); } catch (e) {}
  }
}

run();
