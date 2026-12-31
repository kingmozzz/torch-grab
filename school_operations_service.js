/**
 * Torch Grab — School Operations Service
 * Implements:
 *  1. Unlimited School-Controlled Custom Stream Management (school_streams & school_stream_assignments)
 *  2. Reliable, Duplicate-Safe, Fast Single & Batch Student Enrolment + Editing
 *  3. School-Managed Teacher Invitation Onboarding (secure single-use expiring tokens, teacher-chosen passwords)
 */

'use strict';

const crypto = require('crypto');
const assessmentDb = require('./assessment_db');
const kenyanCurriculumConfig = require('./kenyan_curriculum_config');

let _opsSchemaReady = false;

function uid(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${crypto.randomBytes(4).toString('hex')}`;
}

function hashToken(rawToken) {
  return crypto.createHash('sha256').update(String(rawToken || '')).digest('hex');
}

function initSchoolOperationsSchema() {
  const db = assessmentDb.getDb();
  if (_opsSchemaReady) return db;

  db.exec(`
    CREATE TABLE IF NOT EXISTS school_streams (
      id TEXT PRIMARY KEY,
      school_id TEXT NOT NULL,
      grade TEXT NOT NULL,
      name TEXT NOT NULL,
      code TEXT NOT NULL DEFAULT '',
      pathway TEXT,
      capacity INTEGER,
      class_teacher_user_id TEXT,
      class_teacher_username TEXT,
      class_teacher_name TEXT,
      status TEXT NOT NULL DEFAULT 'active',
      created_by TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_school_streams_lookup
      ON school_streams(school_id, grade, status);

    CREATE TABLE IF NOT EXISTS school_stream_assignments (
      id TEXT PRIMARY KEY,
      school_id TEXT NOT NULL,
      stream_id TEXT NOT NULL,
      student_user_id TEXT NOT NULL,
      student_username TEXT NOT NULL,
      student_name TEXT NOT NULL,
      grade TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'active',
      assigned_by TEXT,
      assigned_at TEXT NOT NULL,
      ended_at TEXT,
      transfer_reason TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_ssa_stream
      ON school_stream_assignments(school_id, stream_id, status);

    CREATE INDEX IF NOT EXISTS idx_ssa_student
      ON school_stream_assignments(school_id, student_user_id, status);

    CREATE TABLE IF NOT EXISTS school_teacher_invitations (
      id TEXT PRIMARY KEY,
      school_id TEXT NOT NULL,
      school_name TEXT NOT NULL,
      token_hash TEXT NOT NULL UNIQUE,
      token_preview TEXT NOT NULL,
      first_name TEXT NOT NULL,
      last_name TEXT NOT NULL,
      email TEXT NOT NULL,
      subject TEXT NOT NULL,
      grade TEXT NOT NULL,
      stream_id TEXT,
      stream_name TEXT,
      tsc_number TEXT,
      role TEXT NOT NULL DEFAULT 'teacher',
      status TEXT NOT NULL DEFAULT 'pending',
      invited_by_user_id TEXT,
      invited_by_name TEXT,
      expires_at TEXT NOT NULL,
      accepted_at TEXT,
      accepted_user_id TEXT,
      accepted_username TEXT,
      revoked_at TEXT,
      revoked_by TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_sti_school
      ON school_teacher_invitations(school_id, status, created_at DESC);

    CREATE INDEX IF NOT EXISTS idx_sti_email
      ON school_teacher_invitations(LOWER(email), status);
  `);

  _opsSchemaReady = true;
  return db;
}

// =============================================================================
// 1. UNLIMITED SCHOOL-CONTROLLED STREAM MANAGEMENT
// =============================================================================

function formatStreamRow(row, stats = {}) {
  return {
    id: row.id,
    schoolId: row.school_id,
    grade: row.grade,
    name: row.name,
    displayName: `${row.grade} ${row.name}`.trim(),
    code: row.code || '',
    pathway: row.pathway || null,
    capacity: row.capacity !== null && row.capacity !== undefined ? Number(row.capacity) : null,
    classTeacherUserId: row.class_teacher_user_id || null,
    classTeacherUsername: row.class_teacher_username || null,
    classTeacherName: row.class_teacher_name || '',
    status: row.status,
    studentCount: Number(stats.studentCount || 0),
    classCount: Number(stats.classCount || 0),
    createdBy: row.created_by || '',
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

function listSchoolStreams(schoolId, { grade = '', includeArchived = false, search = '' } = {}, teacherDbLoader = null) {
  const db = initSchoolOperationsSchema();
  const sId = String(schoolId || '').trim();
  if (!sId) return { success: false, statusCode: 400, error: 'School context is required.' };

  const where = ['school_id = ?'];
  const params = [sId];
  if (!includeArchived) where.push("status = 'active'");
  if (grade) {
    const normG = kenyanCurriculumConfig.normalizeGradeLabel(grade) || String(grade).trim();
    where.push('grade = ?');
    params.push(normG);
  }
  if (search) {
    const q = `%${String(search).trim().toLowerCase()}%`;
    where.push('(LOWER(name) LIKE ? OR LOWER(grade) LIKE ? OR LOWER(code) LIKE ? OR LOWER(COALESCE(class_teacher_name,\'\')) LIKE ?)');
    params.push(q, q, q, q);
  }

  const rows = db.prepare(`
    SELECT * FROM school_streams
    WHERE ${where.join(' AND ')}
    ORDER BY CAST(REPLACE(grade, 'Grade ', '') AS INTEGER) ASC, LOWER(name) ASC
  `).all(...params);

  // Live student count per stream (O(1) grouped query)
  const stuCounts = db.prepare(`
    SELECT stream_id, COUNT(DISTINCT student_user_id) AS cnt
    FROM school_stream_assignments
    WHERE school_id = ? AND status = 'active'
    GROUP BY stream_id
  `).all(sId);
  const stuCountMap = new Map(stuCounts.map(r => [r.stream_id, Number(r.cnt)]));

  // Count linked classes in teacher_db if available
  const clsCountMap = new Map();
  if (typeof teacherDbLoader === 'function') {
    try {
      const tdb = teacherDbLoader();
      for (const c of Object.values(tdb?.classes || {})) {
        if (!c || c.schoolId !== sId || c.status === 'archived') continue;
        if (c.streamId) {
          clsCountMap.set(c.streamId, (clsCountMap.get(c.streamId) || 0) + 1);
        }
      }
    } catch (_e) {}
  }

  const streams = rows.map(r => formatStreamRow(r, {
    studentCount: stuCountMap.get(r.id) || 0,
    classCount: clsCountMap.get(r.id) || 0
  }));

  // Grade summary counts
  const byGrade = {};
  for (const st of streams) {
    if (!byGrade[st.grade]) byGrade[st.grade] = { grade: st.grade, streamCount: 0, studentCount: 0 };
    byGrade[st.grade].streamCount++;
    byGrade[st.grade].studentCount += st.studentCount;
  }

  return {
    success: true,
    streams,
    totalStreams: streams.length,
    byGrade: Object.values(byGrade)
  };
}

function resolveSchoolTeacherForAssignment(schoolId, teacherIdentifier) {
  if (!teacherIdentifier) return { found: false, teacher: null };
  const db = assessmentDb.getDb();
  const ident = String(teacherIdentifier).trim();
  const row = db.prepare(`
    SELECT teacher_user_id, teacher_username, teacher_profile_id, teacher_name, status
    FROM school_teacher_memberships
    WHERE school_id = ?
      AND status = 'approved'
      AND (teacher_user_id = ? OR LOWER(teacher_username) = LOWER(?) OR teacher_profile_id = ?)
    LIMIT 1
  `).get(schoolId, ident, ident, ident);
  if (!row) return { found: false, teacher: null };
  return {
    found: true,
    teacher: {
      userId: row.teacher_user_id,
      username: row.teacher_username,
      profileId: row.teacher_profile_id,
      name: row.teacher_name
    }
  };
}

function createSchoolStream(schoolId, payload = {}, actor = {}) {
  const db = initSchoolOperationsSchema();
  const sId = String(schoolId || '').trim();
  if (!sId) return { success: false, statusCode: 400, error: 'School context is required.' };

  const rawGrade = String(payload.grade || '').trim();
  const gradeMeta = kenyanCurriculumConfig.getGradeMeta(rawGrade);
  if (!rawGrade || !gradeMeta) {
    return { success: false, statusCode: 400, error: 'Select a valid Kenyan CBC grade (Grade 1 to Grade 12).' };
  }
  const grade = gradeMeta.label;
  const pathway = gradeMeta.requiresPathway ? (String(payload.pathway || '').trim() || null) : null;

  // Support creating one custom stream OR multiple custom stream names in a single call (ZERO stream-count cap!)
  const rawNames = Array.isArray(payload.names)
    ? payload.names
    : String(payload.name || '').split(',').map(s => s.trim()).filter(Boolean);

  const cleanNames = [];
  const seenLocal = new Set();
  for (const n of rawNames) {
    const trimmed = String(n || '').trim().replace(/\s+/g, ' ');
    if (!trimmed) continue;
    if (trimmed.length > 60) {
      return { success: false, statusCode: 400, error: `Stream name "${trimmed.slice(0, 30)}..." must be 60 characters or fewer.` };
    }
    const key = trimmed.toLowerCase();
    if (!seenLocal.has(key)) {
      seenLocal.add(key);
      cleanNames.push(trimmed);
    }
  }
  if (cleanNames.length === 0) {
    return { success: false, statusCode: 400, error: 'Enter at least one custom stream name (e.g. East, West, Blue, Alpha).' };
  }

  let capacity = null;
  if (payload.capacity !== undefined && payload.capacity !== null && String(payload.capacity).trim() !== '') {
    const capNum = Number(payload.capacity);
    if (!Number.isInteger(capNum) || capNum < 1 || capNum > 500) {
      return { success: false, statusCode: 400, error: 'Optional stream target capacity must be a whole number between 1 and 500.' };
    }
    capacity = capNum;
  }

  let assignedTeacher = null;
  if (payload.classTeacherId || payload.classTeacherUsername) {
    const tCheck = resolveSchoolTeacherForAssignment(sId, payload.classTeacherId || payload.classTeacherUsername);
    if (!tCheck.found) {
      return { success: false, statusCode: 400, error: 'Selected teacher is not an approved member of your school.' };
    }
    assignedTeacher = tCheck.teacher;
  }

  const existingRows = db.prepare(`
    SELECT LOWER(name) AS lname FROM school_streams
    WHERE school_id = ? AND grade = ? AND status = 'active'
  `).all(sId, grade);
  const existingSet = new Set(existingRows.map(r => r.lname));

  const duplicates = cleanNames.filter(n => existingSet.has(n.toLowerCase()));
  if (duplicates.length === cleanNames.length) {
    return {
      success: false,
      statusCode: 409,
      code: 'STREAM_ALREADY_EXISTS',
      error: `Stream(s) "${duplicates.join(', ')}" already exist under ${grade}. Choose a different stream name.`
    };
  }

  const toInsert = cleanNames.filter(n => !existingSet.has(n.toLowerCase()));
  const nowIso = new Date().toISOString();
  const createdBy = actor.displayName || actor.username || 'Head Teacher';

  const created = assessmentDb.runTransaction((tx) => {
    const ins = tx.prepare(`
      INSERT INTO school_streams (
        id, school_id, grade, name, code, pathway, capacity,
        class_teacher_user_id, class_teacher_username, class_teacher_name,
        status, created_by, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', ?, ?, ?)
    `);
    const list = [];
    for (const nm of toInsert) {
      const id = uid('stm');
      const shortGrade = grade.replace(/[^0-9]/g, '');
      const autoCode = (toInsert.length === 1 && payload.code)
        ? String(payload.code).trim().slice(0, 20)
        : `${shortGrade}-${nm.replace(/[^a-zA-Z0-9]/g, '').slice(0, 6).toUpperCase()}`;
      ins.run(
        id, sId, grade, nm, autoCode, pathway, capacity,
        assignedTeacher?.userId || null, assignedTeacher?.username || null, assignedTeacher?.name || '',
        createdBy, nowIso, nowIso
      );
      const row = tx.prepare('SELECT * FROM school_streams WHERE id = ?').get(id);
      list.push(formatStreamRow(row, { studentCount: 0, classCount: 0 }));
    }
    return list;
  });

  return {
    success: true,
    createdCount: created.length,
    skippedDuplicates: duplicates,
    stream: created[0],
    streams: created
  };
}

function updateSchoolStream(schoolId, streamId, updates = {}, actor = {}, teacherDbLoader = null, teacherDbSaver = null) {
  const db = initSchoolOperationsSchema();
  const sId = String(schoolId || '').trim();
  const existing = db.prepare('SELECT * FROM school_streams WHERE id = ? AND school_id = ?').get(streamId, sId);
  if (!existing) return { success: false, statusCode: 404, error: 'Stream not found in your school.' };

  const nextName = updates.name !== undefined ? String(updates.name).trim().replace(/\s+/g, ' ') : existing.name;
  if (!nextName || nextName.length > 60) {
    return { success: false, statusCode: 400, error: 'Stream name must be between 1 and 60 characters.' };
  }

  const dup = db.prepare(`
    SELECT id FROM school_streams
    WHERE school_id = ? AND grade = ? AND LOWER(name) = LOWER(?) AND status = 'active' AND id != ?
  `).get(sId, existing.grade, nextName, streamId);
  if (dup) {
    return { success: false, statusCode: 409, error: `Another active stream named "${nextName}" already exists in ${existing.grade}.` };
  }

  let nextCapacity = existing.capacity;
  if (updates.capacity !== undefined) {
    if (updates.capacity === null || String(updates.capacity).trim() === '') {
      nextCapacity = null;
    } else {
      const n = Number(updates.capacity);
      if (!Number.isInteger(n) || n < 1 || n > 500) {
        return { success: false, statusCode: 400, error: 'Stream capacity must be between 1 and 500.' };
      }
      nextCapacity = n;
    }
  }

  let tUserId = existing.class_teacher_user_id;
  let tUsername = existing.class_teacher_username;
  let tName = existing.class_teacher_name;
  if (updates.classTeacherId !== undefined || updates.classTeacherUsername !== undefined) {
    const rawT = String(updates.classTeacherId ?? updates.classTeacherUsername ?? '').trim();
    if (!rawT) {
      tUserId = null; tUsername = null; tName = '';
    } else {
      const tCheck = resolveSchoolTeacherForAssignment(sId, rawT);
      if (!tCheck.found) {
        return { success: false, statusCode: 400, error: 'Selected teacher is not an approved member of your school.' };
      }
      tUserId = tCheck.teacher.userId;
      tUsername = tCheck.teacher.username;
      tName = tCheck.teacher.name;
    }
  }

  const nextCode = updates.code !== undefined ? String(updates.code).trim().slice(0, 20) : existing.code;
  const nextPathway = updates.pathway !== undefined ? (String(updates.pathway || '').trim() || null) : existing.pathway;
  const nowIso = new Date().toISOString();

  db.prepare(`
    UPDATE school_streams
    SET name = ?, code = ?, pathway = ?, capacity = ?,
        class_teacher_user_id = ?, class_teacher_username = ?, class_teacher_name = ?,
        updated_at = ?
    WHERE id = ? AND school_id = ?
  `).run(nextName, nextCode, nextPathway, nextCapacity, tUserId, tUsername, tName, nowIso, streamId, sId);

  // Sync updated stream label to any linked classes in teacher_db
  if (typeof teacherDbLoader === 'function' && typeof teacherDbSaver === 'function' && nextName !== existing.name) {
    try {
      const tdb = teacherDbLoader();
      let changed = false;
      for (const c of Object.values(tdb?.classes || {})) {
        if (c && c.schoolId === sId && c.streamId === streamId) {
          c.stream = nextName;
          changed = true;
        }
      }
      if (changed) teacherDbSaver(tdb);
    } catch (_e) {}
  }

  const fresh = db.prepare('SELECT * FROM school_streams WHERE id = ?').get(streamId);
  const stuCnt = db.prepare(`SELECT COUNT(DISTINCT student_user_id) AS cnt FROM school_stream_assignments WHERE school_id = ? AND stream_id = ? AND status = 'active'`).get(sId, streamId).cnt;
  return { success: true, stream: formatStreamRow(fresh, { studentCount: stuCnt }) };
}

function deleteSchoolStream(schoolId, streamId, { forceArchive = false } = {}) {
  const db = initSchoolOperationsSchema();
  const sId = String(schoolId || '').trim();
  const existing = db.prepare('SELECT * FROM school_streams WHERE id = ? AND school_id = ?').get(streamId, sId);
  if (!existing) return { success: false, statusCode: 404, error: 'Stream not found in your school.' };

  const activeStudents = db.prepare(`
    SELECT COUNT(DISTINCT student_user_id) AS cnt
    FROM school_stream_assignments
    WHERE school_id = ? AND stream_id = ? AND status = 'active'
  `).get(sId, streamId).cnt;

  if (activeStudents > 0 && !forceArchive) {
    return {
      success: false,
      statusCode: 409,
      code: 'STREAM_HAS_ACTIVE_STUDENTS',
      error: `Cannot delete stream "${existing.grade} ${existing.name}" while ${activeStudents} student(s) are assigned to it. Transfer those students to another stream first.`
    };
  }

  const nowIso = new Date().toISOString();
  if (activeStudents === 0) {
    db.prepare('DELETE FROM school_streams WHERE id = ? AND school_id = ?').run(streamId, sId);
  } else {
    db.prepare(`UPDATE school_streams SET status = 'archived', updated_at = ? WHERE id = ? AND school_id = ?`).run(nowIso, streamId, sId);
  }
  return { success: true, deletedStreamId: streamId, archived: activeStudents > 0 };
}

function assignOrTransferStudentStream(schoolId, { studentUserId, studentUsername, studentName, targetStreamId, reason = 'Stream Assignment' } = {}, actor = {}, teacherDbLoader = null, teacherDbSaver = null) {
  const db = initSchoolOperationsSchema();
  const sId = String(schoolId || '').trim();
  const stream = db.prepare(`SELECT * FROM school_streams WHERE id = ? AND school_id = ? AND status = 'active'`).get(targetStreamId, sId);
  if (!stream) return { success: false, statusCode: 404, error: 'Target stream not found or inactive in your school.' };

  const ident = String(studentUserId || studentUsername || '').trim();
  if (!ident) return { success: false, statusCode: 400, error: 'Student identifier is required.' };

  const stuMem = db.prepare(`
    SELECT * FROM school_student_memberships
    WHERE school_id = ? AND (student_user_id = ? OR LOWER(student_username) = LOWER(?) OR id = ?) AND status = 'active'
    LIMIT 1
  `).get(sId, ident, ident, ident);
  if (!stuMem) {
    return { success: false, statusCode: 404, error: 'Active enrolled student not found in your school.' };
  }

  const nowIso = new Date().toISOString();
  const actorName = actor.displayName || actor.username || 'Head Teacher';

  assessmentDb.runTransaction((tx) => {
    // End any previous active stream assignment in this school (preserves history!)
    tx.prepare(`
      UPDATE school_stream_assignments
      SET status = 'transferred', ended_at = ?, transfer_reason = ?
      WHERE school_id = ? AND student_user_id = ? AND status = 'active'
    `).run(nowIso, String(reason || 'Stream Transfer').trim(), sId, stuMem.student_user_id);

    tx.prepare(`
      INSERT INTO school_stream_assignments (
        id, school_id, stream_id, student_user_id, student_username, student_name, grade,
        status, assigned_by, assigned_at, transfer_reason
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 'active', ?, ?, ?)
    `).run(
      uid('ssa'), sId, stream.id, stuMem.student_user_id, stuMem.student_username,
      studentName || stuMem.student_name, stream.grade, actorName, nowIso, String(reason || 'Stream Assignment').trim()
    );

    // Keep student's grade synced to stream grade
    tx.prepare(`
      UPDATE school_student_memberships
      SET grade = ?, updated_at = ?
      WHERE school_id = ? AND student_user_id = ? AND status = 'active'
    `).run(stream.grade, nowIso, sId, stuMem.student_user_id);
  });

  // Mirror stream label to teacher_db if student record exists there
  if (typeof teacherDbLoader === 'function' && typeof teacherDbSaver === 'function') {
    try {
      const tdb = teacherDbLoader();
      const sRec = tdb?.students?.[stuMem.student_user_id] ||
        Object.values(tdb?.students || {}).find(s => s && String(s.username || '').toLowerCase() === String(stuMem.student_username || '').toLowerCase());
      if (sRec) {
        sRec.streamId = stream.id;
        sRec.stream = `${stream.grade} ${stream.name}`;
        sRec.grade = stream.grade;
        teacherDbSaver(tdb);
      }
    } catch (_e) {}
  }

  return {
    success: true,
    studentUserId: stuMem.student_user_id,
    studentName: stuMem.student_name,
    stream: formatStreamRow(stream),
    assignedAt: nowIso
  };
}

function getStreamDetails(schoolId, streamId, teacherDbLoader = null) {
  const db = initSchoolOperationsSchema();
  const sId = String(schoolId || '').trim();
  const stream = db.prepare('SELECT * FROM school_streams WHERE id = ? AND school_id = ?').get(streamId, sId);
  if (!stream) return { success: false, statusCode: 404, error: 'Stream not found in your school.' };

  const students = db.prepare(`
    SELECT a.student_user_id AS studentUserId, a.student_username AS studentUsername,
           a.student_name AS studentName, a.grade, a.assigned_at AS assignedAt,
           COALESCE(m.student_email, '') AS email
    FROM school_stream_assignments a
    LEFT JOIN school_student_memberships m
      ON m.school_id = a.school_id AND m.student_user_id = a.student_user_id AND m.status = 'active'
    WHERE a.school_id = ? AND a.stream_id = ? AND a.status = 'active'
    ORDER BY a.student_name ASC
  `).all(sId, streamId);

  let classes = [];
  if (typeof teacherDbLoader === 'function') {
    try {
      const tdb = teacherDbLoader();
      classes = Object.values(tdb?.classes || {}).filter(c =>
        c && c.schoolId === sId && c.status !== 'archived' &&
        (c.streamId === streamId || (c.grade === stream.grade && String(c.stream || '').toLowerCase() === stream.name.toLowerCase()))
      );
    } catch (_e) {}
  }

  // Real approved exam average for students currently in this stream
  let streamAcademicAverage = null;
  if (students.length > 0) {
    try {
      const ids = students.map(s => s.studentUserId);
      const ph = ids.map(() => '?').join(',');
      const row = db.prepare(`
        SELECT AVG(percentage) AS avg_pct
        FROM exam_results
        WHERE school_id = ? AND student_user_id IN (${ph})
          AND status IN ('approved', 'published') AND percentage IS NOT NULL
      `).get(sId, ...ids);
      if (row && row.avg_pct !== null && row.avg_pct !== undefined) {
        streamAcademicAverage = Math.round(Number(row.avg_pct) * 100) / 100;
      }
    } catch (_e) {}
  }

  return {
    success: true,
    stream: formatStreamRow(stream, { studentCount: students.length, classCount: classes.length }),
    students,
    classes,
    streamAcademicAverage
  };
}

// =============================================================================
// 2. RELIABLE, DUPLICATE-SAFE, FAST STUDENT ENROLMENT & EDITING (ZERO FREEZES)
// =============================================================================

function enrolStudentFast(schoolId, payload = {}, actor = {}, { teacherData } = {}) {
  const db = initSchoolOperationsSchema();
  const sId = String(schoolId || '').trim();
  if (!sId) return { success: false, statusCode: 400, error: 'School context is required.' };

  const firstName = String(payload.firstName || '').trim();
  const lastName = String(payload.lastName || '').trim();
  if (firstName.length < 1 || lastName.length < 1) {
    return { success: false, statusCode: 400, code: 'VALIDATION_ERROR', error: 'Student first name and last name are both required.' };
  }
  const fullName = `${firstName} ${lastName}`.replace(/\s+/g, ' ').trim();
  const email = String(payload.email || '').trim().toLowerCase();
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return { success: false, statusCode: 400, code: 'VALIDATION_ERROR', error: 'Please provide a valid student email address (or leave blank).' };
  }

  const tdb = teacherData.loadTeacherDb();
  const classId = String(payload.classId || '').trim();
  const streamId = String(payload.streamId || '').trim();

  // Strictly validate class belongs to THIS school (never fall back to Greenwood!)
  let targetClass = null;
  if (classId) {
    targetClass = tdb.classes?.[classId] || null;
    if (!targetClass || (targetClass.schoolId && targetClass.schoolId !== sId)) {
      return { success: false, statusCode: 404, code: 'INVALID_CLASS', error: 'Selected class does not belong to your school. Create or select a valid class for your school.' };
    }
  }

  // Strictly validate stream belongs to THIS school
  let targetStream = null;
  if (streamId) {
    targetStream = db.prepare(`SELECT * FROM school_streams WHERE id = ? AND school_id = ? AND status = 'active'`).get(streamId, sId);
    if (!targetStream) {
      return { success: false, statusCode: 404, code: 'INVALID_STREAM', error: 'Selected stream does not belong to your school.' };
    }
  } else if (targetClass && targetClass.streamId) {
    targetStream = db.prepare(`SELECT * FROM school_streams WHERE id = ? AND school_id = ? AND status = 'active'`).get(targetClass.streamId, sId);
  }

  const rawGrade = String(payload.grade || targetStream?.grade || targetClass?.grade || '').trim();
  const gradeMeta = kenyanCurriculumConfig.getGradeMeta(rawGrade);
  if (!rawGrade || !gradeMeta) {
    return { success: false, statusCode: 400, code: 'VALIDATION_ERROR', error: 'Select a valid CBC grade (Grade 1–12), class, or stream for the learner.' };
  }
  const grade = gradeMeta.label;
  const adm = String(payload.admissionNumber || '').trim() || `TG/${new Date().getFullYear()}/${String(Math.floor(1000 + Math.random() * 9000))}`;

  // Duplicate prevention inside this school (admission number, email, or exact full name + grade)
  const existingMem = db.prepare(`
    SELECT student_user_id, student_name, student_email, grade
    FROM school_student_memberships
    WHERE school_id = ? AND status = 'active'
      AND (
        (LOWER(student_name) = LOWER(?) AND grade = ?)
        OR (? != '' AND LOWER(student_email) = LOWER(?))
      )
    LIMIT 1
  `).get(sId, fullName, grade, email, email);

  if (existingMem && !payload.allowDuplicateName) {
    return {
      success: false,
      statusCode: 409,
      code: 'DUPLICATE_STUDENT',
      error: `An active learner matching "${existingMem.student_name}" (${existingMem.grade}) is already enrolled in your school.`
    };
  }

  const dupAdm = Object.values(tdb.students || {}).find(s =>
    s && s.schoolId === sId && s.admissionNumber && s.admissionNumber.toLowerCase() === adm.toLowerCase()
  );
  if (dupAdm) {
    return {
      success: false,
      statusCode: 409,
      code: 'DUPLICATE_ADMISSION_NUMBER',
      error: `Admission number "${adm}" is already assigned to ${dupAdm.displayName || dupAdm.name} in your school.`
    };
  }

  const studentUserId = payload.studentUserId || ('TG-ST-' + Date.now().toString(36).toUpperCase() + crypto.randomBytes(2).toString('hex').toUpperCase());
  const username = String(payload.username || studentUserId).trim().toLowerCase().replace(/[^a-z0-9._-]/g, '');

  const resolvedClassId = targetClass ? targetClass.id : (targetStream ? `stream-${targetStream.id}` : `grade-${grade.toLowerCase().replace(/\s+/g, '')}`);
  const resolvedClassName = targetClass
    ? targetClass.name
    : (targetStream ? `${targetStream.grade} ${targetStream.name}` : grade);

  // Atomic capacity-checked SQLite enrolment
  const enrolRes = assessmentDb.enrolStudentInSchoolClassAtomic({
    schoolId: sId,
    classId: resolvedClassId,
    className: resolvedClassName,
    subject: targetClass?.subject || 'General CBC',
    grade,
    teacherUserId: targetClass?.teacherId || targetStream?.class_teacher_user_id || null,
    teacherUsername: targetClass?.teacherUsername || targetStream?.class_teacher_username || null,
    studentUserId,
    studentUsername: username,
    studentName: fullName,
    studentEmail: email,
    bypassTeacherApprovalCheck: true
  });
  if (!enrolRes.success) return enrolRes;

  // Record explicit stream assignment if stream provided
  const nowIso = new Date().toISOString();
  if (targetStream) {
    db.prepare(`
      INSERT INTO school_stream_assignments (
        id, school_id, stream_id, student_user_id, student_username, student_name, grade,
        status, assigned_by, assigned_at, transfer_reason
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 'active', ?, ?, 'Initial Enrolment')
    `).run(uid('ssa'), sId, targetStream.id, studentUserId, username, fullName, grade, actor.displayName || actor.username || 'Head Teacher', nowIso);
  }

  const streamLabel = targetStream ? `${targetStream.grade} ${targetStream.name}` : resolvedClassName;
  const student = {
    id: studentUserId,
    userId: studentUserId,
    systemProfileId: 'student-' + studentUserId,
    username,
    email: email || null,
    schoolId: sId,
    firstName,
    lastName,
    name: fullName,
    displayName: fullName,
    gender: String(payload.gender || 'Not specified').trim(),
    classId: targetClass ? targetClass.id : null,
    enrolledClasses: targetClass ? [targetClass.id] : [],
    streamId: targetStream ? targetStream.id : null,
    grade,
    stream: streamLabel,
    admissionNumber: adm,
    attendanceRate: null,
    homeworkCompletionRate: 0,
    averageScore: null,
    overallCompetency: 'Not yet assessed',
    enrolledSubjects: targetClass?.subject ? [targetClass.subject] : [],
    parentContact: String(payload.parentContact || '').trim() || 'Not provided',
    supportStatus: 'Good Standing',
    enrolledAt: nowIso
  };

  if (!tdb.students) tdb.students = {};
  tdb.students[studentUserId] = student;

  if (targetClass && tdb.classes[targetClass.id]) {
    if (!Array.isArray(tdb.classes[targetClass.id].studentIds)) tdb.classes[targetClass.id].studentIds = [];
    if (!tdb.classes[targetClass.id].studentIds.includes(studentUserId)) {
      tdb.classes[targetClass.id].studentIds.push(studentUserId);
      tdb.classes[targetClass.id].studentCount = tdb.classes[targetClass.id].studentIds.length;
    }
  }

  if (!tdb.auditLog) tdb.auditLog = [];
  tdb.auditLog.unshift({
    id: 'audit-' + Date.now(),
    schoolId: sId,
    timestamp: nowIso,
    actor: actor.displayName || actor.username || 'Head Teacher',
    actorRole: 'school_admin',
    action: 'STUDENT_ENROLLED',
    target: `${fullName} (${adm})`,
    details: `Enrolled learner into ${streamLabel}.`
  });

  teacherData.saveTeacherDb(tdb);
  return { success: true, student, capacity: enrolRes.capacity };
}

function bulkEnrolStudentsFast(schoolId, studentsList = [], actor = {}, { teacherData } = {}) {
  const db = initSchoolOperationsSchema();
  const sId = String(schoolId || '').trim();
  if (!sId) return { success: false, statusCode: 400, error: 'School context is required.' };
  if (!Array.isArray(studentsList) || studentsList.length === 0) {
    return { success: false, statusCode: 400, error: 'Provide at least one student row to import.' };
  }
  if (studentsList.length > 500) {
    return { success: false, statusCode: 400, error: 'Maximum 500 students per batch import. Split larger rosters into batches of 500.' };
  }

  const tdb = teacherData.loadTeacherDb();
  if (!tdb.students) tdb.students = {};

  // Build O(1) lookup indexes once!
  const existingAdmSet = new Set(
    Object.values(tdb.students)
      .filter(s => s && s.schoolId === sId && s.admissionNumber)
      .map(s => s.admissionNumber.toLowerCase())
  );
  const existingMemRows = db.prepare(`SELECT LOWER(student_name) AS nm, grade, LOWER(COALESCE(student_email,'')) AS em FROM school_student_memberships WHERE school_id = ? AND status = 'active'`).all(sId);
  const existingNameGradeSet = new Set(existingMemRows.map(r => `${r.nm}|${r.grade}`));
  const existingEmailSet = new Set(existingMemRows.map(r => r.em).filter(Boolean));

  const streamsRows = db.prepare(`SELECT * FROM school_streams WHERE school_id = ? AND status = 'active'`).all(sId);
  const streamById = new Map(streamsRows.map(r => [r.id, r]));
  const streamByGradeName = new Map(streamsRows.map(r => [`${r.grade.toLowerCase()}|${r.name.toLowerCase()}`, r]));

  let imported = 0;
  let duplicates = 0;
  let capacityBlocked = 0;
  const invalidRows = [];
  const enrolledStudents = [];
  const nowIso = new Date().toISOString();
  const actorName = actor.displayName || actor.username || 'Head Teacher';

  for (let i = 0; i < studentsList.length; i++) {
    const item = studentsList[i] || {};
    const rowNum = i + 1;
    const firstName = String(item.firstName || '').trim();
    const lastName = String(item.lastName || '').trim();
    if (!firstName || !lastName) {
      invalidRows.push({ row: rowNum, reason: 'Missing first name or last name.' });
      continue;
    }
    const fullName = `${firstName} ${lastName}`.replace(/\s+/g, ' ').trim();
    const email = String(item.email || '').trim().toLowerCase();
    const adm = String(item.admissionNumber || '').trim() || `TG/${new Date().getFullYear()}/${String(1000 + i + Math.floor(Math.random() * 8000))}`;

    const clsObj = item.classId && tdb.classes?.[item.classId] && tdb.classes[item.classId].schoolId === sId ? tdb.classes[item.classId] : null;
    let stObj = item.streamId ? streamById.get(item.streamId) : null;
    const normGrade = kenyanCurriculumConfig.normalizeGradeLabel(item.grade || stObj?.grade || clsObj?.grade || 'Grade 7') || 'Grade 7';
    if (!stObj && item.streamName) {
      stObj = streamByGradeName.get(`${normGrade.toLowerCase()}|${String(item.streamName).trim().toLowerCase()}`) || null;
    }

    if (existingAdmSet.has(adm.toLowerCase()) || existingNameGradeSet.has(`${fullName.toLowerCase()}|${normGrade}`) || (email && existingEmailSet.has(email))) {
      duplicates++;
      continue;
    }

    const stuId = 'TG-ST-' + Date.now().toString(36).toUpperCase() + crypto.randomBytes(2).toString('hex').toUpperCase();
    const uname = stuId.toLowerCase();
    const resolvedClassId = clsObj ? clsObj.id : (stObj ? `stream-${stObj.id}` : `grade-${normGrade.toLowerCase().replace(/\s+/g, '')}`);
    const resolvedClassName = clsObj ? clsObj.name : (stObj ? `${stObj.grade} ${stObj.name}` : normGrade);

    const enrolRes = assessmentDb.enrolStudentInSchoolClassAtomic({
      schoolId: sId,
      classId: resolvedClassId,
      className: resolvedClassName,
      subject: clsObj?.subject || 'General CBC',
      grade: normGrade,
      teacherUserId: clsObj?.teacherId || stObj?.class_teacher_user_id || null,
      teacherUsername: clsObj?.teacherUsername || stObj?.class_teacher_username || null,
      studentUserId: stuId,
      studentUsername: uname,
      studentName: fullName,
      studentEmail: email,
      bypassTeacherApprovalCheck: true
    });

    if (!enrolRes.success) {
      if (enrolRes.code === 'SCHOOL_CAPACITY_REACHED') capacityBlocked++;
      else invalidRows.push({ row: rowNum, reason: enrolRes.error });
      continue;
    }

    if (stObj) {
      db.prepare(`
        INSERT INTO school_stream_assignments (
          id, school_id, stream_id, student_user_id, student_username, student_name, grade,
          status, assigned_by, assigned_at, transfer_reason
        ) VALUES (?, ?, ?, ?, ?, ?, ?, 'active', ?, ?, 'Bulk Import')
      `).run(uid('ssa'), sId, stObj.id, stuId, uname, fullName, normGrade, actorName, nowIso);
    }

    const stuObj = {
      id: stuId,
      userId: stuId,
      username: uname,
      email: email || null,
      schoolId: sId,
      firstName,
      lastName,
      name: fullName,
      displayName: fullName,
      gender: String(item.gender || 'Not specified').trim(),
      classId: clsObj ? clsObj.id : null,
      enrolledClasses: clsObj ? [clsObj.id] : [],
      streamId: stObj ? stObj.id : null,
      grade: normGrade,
      stream: stObj ? `${stObj.grade} ${stObj.name}` : resolvedClassName,
      admissionNumber: adm,
      parentContact: String(item.parentContact || '').trim() || 'Not provided',
      supportStatus: 'Good Standing',
      enrolledAt: nowIso
    };
    tdb.students[stuId] = stuObj;
    if (clsObj && tdb.classes[clsObj.id]) {
      if (!Array.isArray(tdb.classes[clsObj.id].studentIds)) tdb.classes[clsObj.id].studentIds = [];
      tdb.classes[clsObj.id].studentIds.push(stuId);
      tdb.classes[clsObj.id].studentCount = tdb.classes[clsObj.id].studentIds.length;
    }

    existingAdmSet.add(adm.toLowerCase());
    existingNameGradeSet.add(`${fullName.toLowerCase()}|${normGrade}`);
    if (email) existingEmailSet.add(email);
    enrolledStudents.push(stuObj);
    imported++;
  }

  // Single fast disk write after processing entire batch!
  if (imported > 0) {
    if (!tdb.auditLog) tdb.auditLog = [];
    tdb.auditLog.unshift({
      id: 'audit-' + Date.now(),
      schoolId: sId,
      timestamp: nowIso,
      actor: actorName,
      actorRole: 'school_admin',
      action: 'BULK_STUDENTS_ENROLLED',
      target: `${imported} learner(s)`,
      details: `Batch enrolled ${imported} learners (${duplicates} duplicate skipped, ${capacityBlocked} blocked by capacity).`
    });
    teacherData.saveTeacherDb(tdb);
  }

  return {
    success: true,
    imported,
    duplicates,
    capacityBlocked,
    invalidRows,
    students: enrolledStudents
  };
}

function updateEnrolledStudent(schoolId, studentIdent, updates = {}, actor = {}, { teacherData } = {}) {
  const db = initSchoolOperationsSchema();
  const sId = String(schoolId || '').trim();
  const ident = String(studentIdent || '').trim();
  const stuMem = db.prepare(`
    SELECT * FROM school_student_memberships
    WHERE school_id = ? AND (student_user_id = ? OR LOWER(student_username) = LOWER(?) OR id = ?)
    ORDER BY CASE WHEN status = 'active' THEN 0 ELSE 1 END LIMIT 1
  `).get(sId, ident, ident, ident);
  if (!stuMem) return { success: false, statusCode: 404, error: 'Student record not found in your school.' };

  const tdb = teacherData.loadTeacherDb();
  const legacyRec = tdb.students?.[stuMem.student_user_id] ||
    Object.values(tdb.students || {}).find(s => s && s.schoolId === sId && String(s.username || '').toLowerCase() === String(stuMem.student_username || '').toLowerCase()) || null;

  const nextFirst = updates.firstName !== undefined ? String(updates.firstName).trim() : (legacyRec?.firstName || stuMem.student_name.split(' ')[0] || '');
  const nextLast = updates.lastName !== undefined ? String(updates.lastName).trim() : (legacyRec?.lastName || stuMem.student_name.split(' ').slice(1).join(' ') || '');
  const nextFullName = (updates.fullName || `${nextFirst} ${nextLast}`).replace(/\s+/g, ' ').trim() || stuMem.student_name;
  const nextEmail = updates.email !== undefined ? String(updates.email).trim().toLowerCase() : (stuMem.student_email || '');
  if (nextEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(nextEmail)) {
    return { success: false, statusCode: 400, error: 'Invalid email address format.' };
  }

  let nextGrade = stuMem.grade || 'Grade 7';
  if (updates.grade) {
    const gm = kenyanCurriculumConfig.getGradeMeta(updates.grade);
    if (!gm) return { success: false, statusCode: 400, error: 'Unsupported CBC grade.' };
    nextGrade = gm.label;
  }

  const nowIso = new Date().toISOString();
  db.prepare(`
    UPDATE school_student_memberships
    SET student_name = ?, student_email = ?, grade = ?, updated_at = ?
    WHERE school_id = ? AND student_user_id = ?
  `).run(nextFullName, nextEmail, nextGrade, nowIso, sId, stuMem.student_user_id);

  if (legacyRec) {
    legacyRec.firstName = nextFirst;
    legacyRec.lastName = nextLast;
    legacyRec.name = nextFullName;
    legacyRec.displayName = nextFullName;
    legacyRec.email = nextEmail || null;
    legacyRec.grade = nextGrade;
    if (updates.gender !== undefined) legacyRec.gender = String(updates.gender).trim();
    if (updates.parentContact !== undefined) legacyRec.parentContact = String(updates.parentContact).trim();
    if (updates.admissionNumber !== undefined && String(updates.admissionNumber).trim()) {
      legacyRec.admissionNumber = String(updates.admissionNumber).trim();
    }
    teacherData.saveTeacherDb(tdb);
  }

  if (updates.streamId) {
    const tr = assignOrTransferStudentStream(sId, {
      studentUserId: stuMem.student_user_id,
      studentName: nextFullName,
      targetStreamId: updates.streamId,
      reason: 'Updated via Student Directory'
    }, actor, () => teacherData.loadTeacherDb(), (d) => teacherData.saveTeacherDb(d));
    if (!tr.success) return tr;
  }

  const updatedMem = db.prepare('SELECT * FROM school_student_memberships WHERE id = ?').get(stuMem.id);
  return {
    success: true,
    student: {
      studentUserId: updatedMem.student_user_id,
      username: updatedMem.student_username,
      fullName: updatedMem.student_name,
      email: updatedMem.student_email,
      grade: updatedMem.grade,
      gender: legacyRec?.gender || 'Not specified',
      parentContact: legacyRec?.parentContact || '',
      admissionNumber: legacyRec?.admissionNumber || updatedMem.student_username
    }
  };
}

// =============================================================================
// 3. SCHOOL-MANAGED TEACHER INVITATION ONBOARDING (SECURE SINGLE-USE TOKENS)
// =============================================================================

function createTeacherInvitation(schoolId, payload = {}, actor = {}, { baseUrl = null } = {}) {
  const db = initSchoolOperationsSchema();
  const sId = String(schoolId || '').trim();
  const school = db.prepare('SELECT * FROM schools WHERE id = ?').get(sId);
  if (!school) return { success: false, statusCode: 404, error: 'School record not found.' };

  const firstName = String(payload.firstName || '').trim();
  const lastName = String(payload.lastName || '').trim();
  const email = String(payload.email || '').trim().toLowerCase();
  const subject = String(payload.subject || payload.department || '').trim();
  const rawGrade = String(payload.grade || 'Grade 7').trim();
  const gradeMeta = kenyanCurriculumConfig.getGradeMeta(rawGrade);
  const grade = gradeMeta ? gradeMeta.label : 'Grade 7';
  const tscNumber = String(payload.tscNumber || '').trim().slice(0, 40);

  if (!firstName || !lastName) {
    return { success: false, statusCode: 400, error: 'Teacher first name and last name are required.' };
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return { success: false, statusCode: 400, error: 'A valid teacher work or school email address is required.' };
  }
  if (!subject) {
    return { success: false, statusCode: 400, error: 'Primary teaching subject / learning area is required.' };
  }

  let streamId = null;
  let streamName = '';
  if (payload.streamId) {
    const stm = db.prepare(`SELECT * FROM school_streams WHERE id = ? AND school_id = ? AND status = 'active'`).get(payload.streamId, sId);
    if (!stm) return { success: false, statusCode: 400, error: 'Selected stream does not belong to your school.' };
    streamId = stm.id;
    streamName = `${stm.grade} ${stm.name}`;
  }

  // Check if teacher is already approved at this school
  const alreadyMember = db.prepare(`
    SELECT id FROM school_teacher_memberships
    WHERE school_id = ? AND LOWER(teacher_email) = LOWER(?) AND status = 'approved'
  `).get(sId, email);
  if (alreadyMember) {
    return { success: false, statusCode: 409, error: `A teacher with email ${email} is already an approved member of your school.` };
  }

  const expiryDays = Math.min(30, Math.max(1, Number(payload.expiryDays || 7) || 7));
  const nowIso = new Date().toISOString();
  const expiresAt = new Date(Date.now() + expiryDays * 24 * 3600 * 1000).toISOString();

  // Revoke any older pending invitation for the same school + email so only the newest link is valid!
  db.prepare(`
    UPDATE school_teacher_invitations
    SET status = 'revoked', revoked_at = ?, revoked_by = ?, updated_at = ?
    WHERE school_id = ? AND LOWER(email) = LOWER(?) AND status = 'pending'
  `).run(nowIso, actor.displayName || actor.username || 'Head Teacher', nowIso, sId, email);

  const rawToken = crypto.randomBytes(32).toString('base64url');
  const tokenHash = hashToken(rawToken);
  const inviteId = uid('tinv');
  const resolvedBase = baseUrl || (() => {
    try { return require('./email_service').getDefaultBaseUrl(); } catch (_e) { return 'https://torchgrab.com'; }
  })();
  const cleanBase = String(resolvedBase).replace(/\/+$/, '');
  const inviteUrl = `${cleanBase}/accept-invite?token=${encodeURIComponent(rawToken)}`;

  db.prepare(`
    INSERT INTO school_teacher_invitations (
      id, school_id, school_name, token_hash, token_preview,
      first_name, last_name, email, subject, grade, stream_id, stream_name, tsc_number,
      role, status, invited_by_user_id, invited_by_name, expires_at, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'teacher', 'pending', ?, ?, ?, ?, ?)
  `).run(
    inviteId, sId, school.name, tokenHash, rawToken.slice(0, 8),
    firstName, lastName, email, subject, grade, streamId, streamName, tscNumber,
    actor.userId || null, actor.displayName || actor.username || 'Head Teacher',
    expiresAt, nowIso, nowIso
  );

  const row = db.prepare('SELECT * FROM school_teacher_invitations WHERE id = ?').get(inviteId);
  return {
    success: true,
    invitation: formatInvitationRow(row),
    inviteUrl,
    rawToken // Returned ONCE on creation so Head Teacher can copy & share securely!
  };
}

function formatInvitationRow(r) {
  const isExpired = r.status === 'pending' && new Date(r.expires_at).getTime() <= Date.now();
  return {
    id: r.id,
    schoolId: r.school_id,
    schoolName: r.school_name,
    tokenPreview: r.token_preview,
    firstName: r.first_name,
    lastName: r.last_name,
    fullName: `${r.first_name} ${r.last_name}`.trim(),
    email: r.email,
    subject: r.subject,
    grade: r.grade,
    streamId: r.stream_id || null,
    streamName: r.stream_name || '',
    tscNumber: r.tsc_number || '',
    role: 'teacher',
    status: isExpired ? 'expired' : r.status,
    invitedByName: r.invited_by_name || 'Head Teacher',
    expiresAt: r.expires_at,
    acceptedAt: r.accepted_at || null,
    acceptedUsername: r.accepted_username || null,
    revokedAt: r.revoked_at || null,
    createdAt: r.created_at
  };
}

function listTeacherInvitations(schoolId, { status = '' } = {}) {
  const db = initSchoolOperationsSchema();
  const sId = String(schoolId || '').trim();
  const nowIso = new Date().toISOString();
  // Mark expired pending rows cleanly
  db.prepare(`
    UPDATE school_teacher_invitations
    SET status = 'expired', updated_at = ?
    WHERE school_id = ? AND status = 'pending' AND expires_at <= ?
  `).run(nowIso, sId, nowIso);

  const where = ['school_id = ?'];
  const params = [sId];
  if (status) { where.push('status = ?'); params.push(String(status).toLowerCase()); }

  const rows = db.prepare(`
    SELECT * FROM school_teacher_invitations
    WHERE ${where.join(' AND ')}
    ORDER BY created_at DESC LIMIT 200
  `).all(...params);
  return { success: true, invitations: rows.map(formatInvitationRow) };
}

function revokeTeacherInvitation(schoolId, inviteId, actor = {}) {
  const db = initSchoolOperationsSchema();
  const sId = String(schoolId || '').trim();
  const row = db.prepare('SELECT * FROM school_teacher_invitations WHERE id = ? AND school_id = ?').get(inviteId, sId);
  if (!row) return { success: false, statusCode: 404, error: 'Teacher invitation not found in your school.' };
  if (row.status !== 'pending') {
    return { success: false, statusCode: 409, error: `Invitation is already "${row.status}" and cannot be revoked.` };
  }
  const nowIso = new Date().toISOString();
  db.prepare(`
    UPDATE school_teacher_invitations
    SET status = 'revoked', revoked_at = ?, revoked_by = ?, updated_at = ?
    WHERE id = ? AND school_id = ?
  `).run(nowIso, actor.displayName || actor.username || 'Head Teacher', nowIso, inviteId, sId);
  return { success: true, revokedId: inviteId };
}

function validateTeacherInvitationToken(rawToken) {
  const db = initSchoolOperationsSchema();
  const clean = String(rawToken || '').trim();
  if (!clean || clean.length < 16) {
    return { success: false, statusCode: 400, code: 'INVALID_INVITATION_TOKEN', error: 'Invalid invitation link. Ask your Head Teacher to send a fresh invitation.' };
  }
  const row = db.prepare('SELECT * FROM school_teacher_invitations WHERE token_hash = ?').get(hashToken(clean));
  if (!row) {
    return { success: false, statusCode: 404, code: 'INVITATION_NOT_FOUND', error: 'This invitation link is invalid or does not exist.' };
  }
  if (row.status === 'accepted') {
    return { success: false, statusCode: 410, code: 'INVITATION_ALREADY_USED', error: 'This invitation link has already been used. Please sign in with your teacher username and password.' };
  }
  if (row.status === 'revoked') {
    return { success: false, statusCode: 410, code: 'INVITATION_REVOKED', error: 'This invitation has been revoked by your school administrator. Request a new invitation link.' };
  }
  if (row.status === 'expired' || new Date(row.expires_at).getTime() <= Date.now()) {
    const nowIso = new Date().toISOString();
    db.prepare(`UPDATE school_teacher_invitations SET status = 'expired', updated_at = ? WHERE id = ?`).run(nowIso, row.id);
    return { success: false, statusCode: 410, code: 'INVITATION_EXPIRED', error: 'This invitation link has expired. Ask your Head Teacher to generate a replacement invitation.' };
  }

  return {
    success: true,
    invitation: {
      id: row.id,
      schoolId: row.school_id,
      schoolName: row.school_name,
      firstName: row.first_name,
      lastName: row.last_name,
      email: row.email,
      subject: row.subject,
      grade: row.grade,
      streamName: row.stream_name || '',
      invitedByName: row.invited_by_name || 'Head Teacher',
      expiresAt: row.expires_at,
      role: 'teacher'
    }
  };
}

function acceptTeacherInvitation(rawToken, { username, password, firstName, lastName } = {}, { loadDb, saveDb, hashPassword, teacherData } = {}) {
  const db = initSchoolOperationsSchema();
  const check = validateTeacherInvitationToken(rawToken);
  if (!check.success) return check;

  const cleanPass = String(password || '');
  if (cleanPass.length < 8 || !/[A-Za-z]/.test(cleanPass) || !/[0-9]/.test(cleanPass)) {
    return { success: false, statusCode: 400, error: 'Password must be at least 8 characters and include both letters and numbers.' };
  }

  const invRow = db.prepare('SELECT * FROM school_teacher_invitations WHERE token_hash = ?').get(hashToken(rawToken));
  const fName = String(firstName || invRow.first_name || '').trim();
  const lName = String(lastName || invRow.last_name || '').trim();
  const displayName = `${fName} ${lName}`.trim();

  const desiredUsername = String(username || invRow.email.split('@')[0] || `${fName}.${lName}`)
    .trim().toLowerCase().replace(/[^a-z0-9_.-]/g, '').slice(0, 40);
  if (desiredUsername.length < 3) {
    return { success: false, statusCode: 400, error: 'Username must be at least 3 characters (letters, numbers, dots, underscores, or dashes).' };
  }

  const appDb = loadDb();
  if (!appDb.users) appDb.users = {};
  const takenUser = Object.values(appDb.users).some(u => u && String(u.username || '').toLowerCase() === desiredUsername);
  if (takenUser) {
    return { success: false, statusCode: 409, code: 'USERNAME_TAKEN', error: `Username "${desiredUsername}" is already taken. Choose another username.` };
  }

  const nowIso = new Date().toISOString();
  const userId = `user-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
  const teacherProfileId = `teacher-${desiredUsername}`;

  // Atomically claim the single-use invitation token FIRST to prevent race-condition double acceptance!
  const claim = db.prepare(`
    UPDATE school_teacher_invitations
    SET status = 'accepted', accepted_at = ?, accepted_user_id = ?, accepted_username = ?, updated_at = ?
    WHERE id = ? AND status = 'pending'
  `).run(nowIso, userId, desiredUsername, nowIso, invRow.id);

  if (claim.changes !== 1) {
    return { success: false, statusCode: 410, code: 'INVITATION_ALREADY_USED', error: 'This invitation has already been redeemed.' };
  }

  // Create verified Teacher user account — strictly pinned to role: 'teacher' (NEVER elevates to headteacher/admin!)
  const hashed = hashPassword(cleanPass);
  const newUser = {
    id: userId,
    username: desiredUsername,
    email: invRow.email,
    emailVerified: true,
    emailVerifiedAt: nowIso,
    passwordHash: hashed.hash,
    passwordSalt: hashed.salt,
    role: 'teacher',
    firstName: fName,
    lastName: lName,
    displayName,
    department: invRow.subject,
    primarySubject: invRow.subject,
    grade: invRow.grade,
    primaryGrade: invRow.grade,
    tscNumber: invRow.tsc_number || '',
    schoolId: invRow.school_id,
    school: invRow.school_name,
    schoolName: invRow.school_name,
    teacherProfileId,
    onboardedViaInvitationId: invRow.id,
    createdAt: nowIso,
    updatedAt: nowIso
  };
  appDb.users[desiredUsername] = newUser;
  saveDb(appDb);

  // Register official approved teacher-school membership in SQLite immediately!
  const memId = uid('stm-tch');
  db.prepare(`
    INSERT INTO school_teacher_memberships (
      id, school_id, teacher_user_id, teacher_username, teacher_profile_id,
      teacher_name, teacher_email, teacher_subject, teacher_grade,
      status, connection_code_used, requested_at, reviewed_at, reviewed_by_user_id, review_note, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'approved', ?, ?, ?, ?, 'Onboarded via Head Teacher invitation link', ?)
  `).run(
    memId, invRow.school_id, userId, desiredUsername, teacherProfileId,
    displayName, invRow.email, invRow.subject, invRow.grade,
    `INVITE:${invRow.token_preview}`, nowIso, nowIso, invRow.invited_by_user_id || null, nowIso
  );

  // Sync teacher_db profile & optional stream class-teacher assignment
  try {
    const tdb = teacherData.loadTeacherDb();
    if (!tdb.teachers) tdb.teachers = {};
    tdb.teachers[teacherProfileId] = {
      id: teacherProfileId,
      userId,
      username: desiredUsername,
      firstName: fName,
      lastName: lName,
      displayName,
      email: invRow.email,
      department: invRow.subject,
      primarySubject: invRow.subject,
      grade: invRow.grade,
      tscNumber: invRow.tsc_number || '',
      role: 'teacher',
      schoolId: invRow.school_id,
      schoolName: invRow.school_name,
      assignedClassIds: [],
      status: 'active',
      createdAt: nowIso
    };
    teacherData.saveTeacherDb(tdb);
  } catch (_e) {}

  if (invRow.stream_id) {
    db.prepare(`
      UPDATE school_streams
      SET class_teacher_user_id = COALESCE(class_teacher_user_id, ?),
          class_teacher_username = COALESCE(class_teacher_username, ?),
          class_teacher_name = CASE WHEN COALESCE(class_teacher_name, '') = '' THEN ? ELSE class_teacher_name END,
          updated_at = ?
      WHERE id = ? AND school_id = ?
    `).run(userId, desiredUsername, displayName, nowIso, invRow.stream_id, invRow.school_id);
  }

  return {
    success: true,
    user: newUser,
    schoolId: invRow.school_id,
    schoolName: invRow.school_name,
    invitationId: invRow.id
  };
}

module.exports = {
  initSchoolOperationsSchema,
  listSchoolStreams,
  createSchoolStream,
  updateSchoolStream,
  deleteSchoolStream,
  assignOrTransferStudentStream,
  getStreamDetails,
  enrolStudentFast,
  bulkEnrolStudentsFast,
  updateEnrolledStudent,
  createTeacherInvitation,
  listTeacherInvitations,
  revokeTeacherInvitation,
  validateTeacherInvitationToken,
  acceptTeacherInvitation
};
