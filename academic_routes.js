/**
 * Torch Grab — Academic Management System REST API Router
 * Strict Server-Side RBAC, School Isolation, Parent-Child Authorization,
 * CSV Bulk Import, Binary PDF Streaming, and Integrated Notifications.
 */

'use strict';

const academicService = require('./academic_management_service');
const schoolPaymentService = require('./school_payment_service');
const pdfGenerator = require('./pdf_report_generator');
const platformConfig = require('./platform_config');
const emailService = require('./email_service');

function sendCsv(res, filename, csvString) {
  const safeName = String(filename || 'torch-grab-export.csv').replace(/[^a-zA-Z0-9._-]/g, '-');
  const buf = Buffer.from('\uFEFF' + String(csvString || ''), 'utf8'); // UTF-8 BOM for clean Excel open
  res.writeHead(200, {
    'Content-Type': 'text/csv; charset=utf-8',
    'Content-Disposition': `attachment; filename="${safeName}"`,
    'Content-Length': buf.length,
    'Cache-Control': 'no-store'
  });
  res.end(buf);
}

function sendPdf(res, filename, pdfBuffer) {
  const safeName = String(filename || 'torch-grab-report-card.pdf').replace(/[^a-zA-Z0-9._-]/g, '-');
  res.writeHead(200, {
    'Content-Type': 'application/pdf',
    'Content-Disposition': `attachment; filename="${safeName}"`,
    'Content-Length': pdfBuffer.length,
    'Cache-Control': 'no-store'
  });
  res.end(pdfBuffer);
}

function getBaseUrl(req) {
  return emailService.resolvePublicBaseUrl(req);
}

function getTeacherAuthorizedStudentIds(assessmentDb, schoolId, teacherUsername, teacherDbLoader = null) {
  const sqlDb = assessmentDb.getDb();
  const idSet = new Set();
  const userSet = new Set();

  // 1. Direct match from SQLite school_class_enrolments
  const rows = sqlDb.prepare(`
    SELECT DISTINCT student_user_id, LOWER(student_username) AS student_username
    FROM school_class_enrolments
    WHERE school_id = ? AND LOWER(teacher_username) = LOWER(?)
  `).all(schoolId, teacherUsername);
  for (const r of rows) {
    if (r.student_user_id) idSet.add(String(r.student_user_id));
    if (r.student_username) userSet.add(String(r.student_username).toLowerCase());
  }

  // 2. Also match via teacher_db class ownership (covers cases where teacher_username on enrolment row differs from teacherId)
  if (typeof teacherDbLoader === 'function') {
    try {
      const tdb = teacherDbLoader();
      const normTch = String(teacherUsername || '').toLowerCase();
      const ownedClassIds = [];
      for (const c of Object.values(tdb?.classes || {})) {
        if (!c || c.schoolId !== schoolId) continue;
        const tRec = c.teacherId ? tdb?.teachers?.[c.teacherId] : null;
        if (String(c.teacherUsername || tRec?.username || '').toLowerCase() === normTch) {
          ownedClassIds.push(c.id);
        }
      }
      if (ownedClassIds.length > 0) {
        const ph = ownedClassIds.map(() => '?').join(',');
        const extra = sqlDb.prepare(`
          SELECT DISTINCT student_user_id, LOWER(student_username) AS student_username
          FROM school_class_enrolments
          WHERE school_id = ? AND class_id IN (${ph})
        `).all(schoolId, ...ownedClassIds);
        for (const r of extra) {
          if (r.student_user_id) idSet.add(String(r.student_user_id));
          if (r.student_username) userSet.add(String(r.student_username).toLowerCase());
        }
      }
    } catch (_e) {}
  }

  return { idSet, userSet };
}

function getSchoolInfo(assessmentDb, schoolId) {
  try {
    const s = assessmentDb.getDb().prepare('SELECT * FROM schools WHERE id = ?').get(schoolId);
    if (!s) return { id: schoolId, name: 'Registered School' };
    return {
      id: s.id,
      name: s.name,
      county: s.county || '',
      schoolCategory: s.school_type || '',
      knecCode: s.knec_code || '',
      headteacherUserId: s.headteacher_user_id,
      headteacherUsername: s.headteacher_username,
      headteacherName: s.headteacher_name,
      headteacherEmail: s.headteacher_email
    };
  } catch (_e) {
    return { id: schoolId, name: 'Registered School' };
  }
}

function resolveUserRecord(db, username) {
  if (!db || !username) return null;
  const norm = String(username).trim().toLowerCase();
  if (db.users?.[username]) return db.users[username];
  return Object.values(db.users || {}).find(u => u && String(u.username || '').toLowerCase() === norm) || null;
}

function resolveAcademicAuth(req, db, deps) {
  const { getSessionUser, getSchoolIdForUser, assessmentDb, parentProgressService } = deps;
  const session = getSessionUser(req, db);
  if (!session) {
    return { ok: false, statusCode: 401, error: 'Authentication required. Please sign in to Torch Grab.' };
  }

  const role = String(session.role || session.user?.role || '').trim().toLowerCase();
  const username = String(session.username || session.user?.username || '').trim().toLowerCase();
  const userId = String(session.userId || session.user?.id || username).trim();
  const displayName = session.displayName || session.user?.displayName || username;

  // Independent Learners must stay completely separated from school academic records
  if (role === 'independent' || role === 'independent_learner') {
    return {
      ok: false,
      statusCode: 403,
      code: 'INDEPENDENT_LEARNER_RESTRICTED',
      error: 'School examination and report card management is reserved for school-affiliated accounts. Your Independent Learner dashboard remains separate.'
    };
  }

  const isHeadTeacher = ['school_admin', 'headteacher', 'admin', 'owner', 'platform_owner'].includes(role) || username === 'kingmo';
  const isTeacher = role === 'teacher';
  const isStudent = role === 'student';
  const isParent = role === 'parent';

  if (isHeadTeacher) {
    const schoolId = getSchoolIdForUser(session);
    if (!schoolId) {
      return { ok: false, statusCode: 403, error: 'No registered school found for this Head Teacher account.' };
    }
    return { ok: true, role: 'headteacher', isHeadTeacher: true, isTeacher: false, isStudent: false, isParent: false, schoolId, userId, username, displayName, session };
  }

  if (isTeacher) {
    const tAuth = assessmentDb.isTeacherApprovedForSchool({
      teacherUserId: userId,
      teacherUsername: username,
      teacherProfileId: session.teacherProfileId || session.user?.teacherProfileId || null
    });
    if (!tAuth || !tAuth.approved || !tAuth.schoolId) {
      return {
        ok: false,
        statusCode: 403,
        code: 'TEACHER_SCHOOL_APPROVAL_REQUIRED',
        error: 'Your teacher account must be connected and approved by your Head Teacher before accessing school examinations, marks, or student records.'
      };
    }
    return { ok: true, role: 'teacher', isHeadTeacher: false, isTeacher: true, isStudent: false, isParent: false, schoolId: tAuth.schoolId, userId, username, displayName, session };
  }

  if (isStudent) {
    return { ok: true, role: 'student', isHeadTeacher: false, isTeacher: false, isStudent: true, isParent: false, schoolId: null, userId, username, displayName, session };
  }

  if (isParent) {
    const linkedChildren = parentProgressService.getAuthorizedLinkedChildren(db, username) || [];
    return { ok: true, role: 'parent', isHeadTeacher: false, isTeacher: false, isStudent: false, isParent: true, schoolId: null, userId, username, displayName, linkedChildren, session };
  }

  return { ok: false, statusCode: 403, error: 'Your account role is not authorised for school academic management.' };
}

function parentMatchesStudent(auth, { studentUserId, studentUsername }) {
  if (!auth.isParent) return false;
  const sId = String(studentUserId || '').trim();
  const sUser = String(studentUsername || '').trim().toLowerCase();
  return (auth.linkedChildren || []).some(c => {
    const cu = String(c.learnerUsername || '').trim().toLowerCase();
    const cid = String(c.studentUser?.id || '').trim();
    const pid = String(c.studentProfileId || '').trim();
    return (sUser && cu === sUser) || (sId && (sId === cid || sId === pid || sId.toLowerCase() === cu));
  });
}

async function handleAcademicRoute(req, res, pathname, searchParams, deps) {
  const {
    loadDb, saveDb, parseBody, sendJson, getSessionUser, getSchoolIdForUser,
    assessmentDb, teacherData, notificationService, emailService, parentProgressService
  } = deps;

  const db = loadDb();
  const auth = resolveAcademicAuth(req, db, { getSessionUser, getSchoolIdForUser, assessmentDb, parentProgressService });
  if (!auth.ok) {
    return sendJson(res, auth.statusCode, { success: false, code: auth.code || undefined, error: auth.error });
  }

  // Enforce backend school subscription entitlement for restricted staff academic management
  if ((auth.isHeadTeacher || auth.isTeacher) && auth.schoolId && req.method !== 'GET') {
    const ent = schoolPaymentService.assertSchoolActiveEntitlement(auth.schoolId);
    if (!ent.allowed) {
      return sendJson(res, ent.statusCode, {
        success: false,
        code: ent.code,
        lifecycleStatus: ent.lifecycleStatus,
        redirectTo: ent.redirectTo,
        error: ent.error
      });
    }
  }

  const actor = { userId: auth.userId, username: auth.username, displayName: auth.displayName, role: auth.role };
  const tdbLoader = () => teacherData.loadTeacherDb();
  const baseUrl = getBaseUrl(req);

  // ---------------------------------------------------------------------------
  // 1. GET /api/academic/curriculum-options
  // ---------------------------------------------------------------------------
  if (req.method === 'GET' && pathname === '/api/academic/curriculum-options') {
    if (!auth.isHeadTeacher && !auth.isTeacher) {
      return sendJson(res, 403, { success: false, error: 'Staff authorisation required.' });
    }
    const grade = searchParams.get('grade') || 'Grade 7';
    const pathway = searchParams.get('pathway') || null;
    const structure = academicService.getCurriculumStructureForGrade(grade, pathway);
    let classes = academicService.resolveSchoolClasses(auth.schoolId, tdbLoader);
    if (auth.isTeacher) {
      classes = classes.filter(c => String(c.teacherUsername || '').toLowerCase() === auth.username);
    }
    const sqlDb = assessmentDb.getDb();
    const teachers = auth.isHeadTeacher
      ? sqlDb.prepare(`
          SELECT teacher_user_id AS userId, teacher_username AS username, teacher_name AS name, teacher_subject AS subject, teacher_grade AS grade
          FROM school_teacher_memberships
          WHERE school_id = ? AND status = 'approved'
          ORDER BY teacher_name ASC
        `).all(auth.schoolId)
      : [];

    return sendJson(res, 200, {
      success: true,
      currentAcademicYear: platformConfig.CURRENT_ACADEMIC_YEAR,
      currentTerm: platformConfig.getAcademicYearSettings().currentTerm,
      validTerms: academicService.VALID_TERMS,
      examTypes: academicService.EXAM_TYPES,
      curriculumStructure: structure,
      classes,
      teachers
    });
  }

  // ---------------------------------------------------------------------------
  // 2. GET & POST /api/academic/policy
  // ---------------------------------------------------------------------------
  if (pathname === '/api/academic/policy') {
    if (!auth.isHeadTeacher && !auth.isTeacher) {
      return sendJson(res, 403, { success: false, error: 'Only authorised school staff can view school grading policy.' });
    }
    if (req.method === 'GET') {
      const policy = academicService.getSchoolAcademicPolicy(auth.schoolId);
      return sendJson(res, 200, { success: true, policy });
    }
    if (req.method === 'POST') {
      if (!auth.isHeadTeacher) {
        return sendJson(res, 403, { success: false, error: 'Only the Head Teacher can modify school grading and weighting policies.' });
      }
      const body = await parseBody(req);
      const result = academicService.updateSchoolAcademicPolicy(auth.schoolId, body, auth.displayName);
      if (result.success) {
        assessmentDb.recordAuditEvent({
          eventType: 'academic.policy_updated',
          actorUsername: auth.username,
          actorRole: auth.role,
          resourceType: 'school_academic_policy',
          resourceId: auth.schoolId,
          details: { caWeight: result.policy.caWeight, examWeight: result.policy.examWeight, absentCountsAsZero: result.policy.absentCountsAsZero }
        });
      }
      return sendJson(res, result.success ? 200 : (result.statusCode || 400), result);
    }
  }

  // ---------------------------------------------------------------------------
  // 3. GET /api/academic/examinations/timetable/export (?format=csv|pdf)
  // ---------------------------------------------------------------------------
  if (req.method === 'GET' && pathname === '/api/academic/examinations/timetable/export') {
    if (!auth.isHeadTeacher && !auth.isTeacher) {
      return sendJson(res, 403, { success: false, error: 'Only authorised school staff can export examination timetables.' });
    }
    const filters = {
      academicYear: searchParams.get('academicYear') || undefined,
      academicTerm: searchParams.get('academicTerm') || undefined,
      grade: searchParams.get('grade') || undefined,
      classId: searchParams.get('classId') || undefined,
      subject: searchParams.get('subject') || undefined
    };
    const fmt = String(searchParams.get('format') || 'csv').toLowerCase();
    if (fmt === 'pdf') {
      const listed = academicService.listExaminations(auth.schoolId, filters, actor);
      const schoolInfo = getSchoolInfo(assessmentDb, auth.schoolId);
      const pdfBuf = pdfGenerator.generateTimetablePdfBuffer(listed.examinations || [], schoolInfo, filters);
      return sendPdf(res, `torch-grab-timetable-${filters.academicYear || platformConfig.CURRENT_ACADEMIC_YEAR}.pdf`, pdfBuf);
    }
    const csvRes = academicService.exportTimetableCsv(auth.schoolId, filters, actor);
    if (!csvRes.success) return sendJson(res, csvRes.statusCode || 400, csvRes);
    return sendCsv(res, csvRes.filename, csvRes.csv);
  }

  // ---------------------------------------------------------------------------
  // 4. GET & POST /api/academic/examinations
  // ---------------------------------------------------------------------------
  if (pathname === '/api/academic/examinations') {
    if (!auth.isHeadTeacher && !auth.isTeacher) {
      return sendJson(res, 403, { success: false, error: 'Only authorised school staff can access examination management.' });
    }
    if (req.method === 'GET') {
      const filters = {
        academicYear: searchParams.get('academicYear') || undefined,
        academicTerm: searchParams.get('academicTerm') || undefined,
        grade: searchParams.get('grade') || undefined,
        classId: searchParams.get('classId') || undefined,
        subject: searchParams.get('subject') || undefined,
        status: searchParams.get('status') || undefined,
        workflowStatus: searchParams.get('workflowStatus') || undefined,
        search: searchParams.get('search') || undefined
      };
      const result = academicService.listExaminations(auth.schoolId, filters, actor);
      return sendJson(res, 200, result);
    }
    if (req.method === 'POST') {
      const body = await parseBody(req);
      const result = academicService.createExamination(auth.schoolId, body, actor, tdbLoader);
      if (result.success) {
        const schoolInfo = getSchoolInfo(assessmentDb, auth.schoolId);
        // Audit + non-blocking in-app & email notifications
        for (const exam of (result.examinations || [])) {
          assessmentDb.recordAuditEvent({
            eventType: 'academic.exam_created',
            actorUsername: auth.username,
            actorRole: auth.role,
            resourceType: 'examination',
            resourceId: exam.id,
            details: { name: exam.name, classId: exam.classId, subject: exam.subject, maxMarks: exam.maxMarks, scheduleDate: exam.scheduleDate }
          });
          // Notify assigned teacher if Head Teacher created the exam for them
          if (exam.assignedTeacherUsername && exam.assignedTeacherUsername !== auth.username) {
            const tUser = resolveUserRecord(db, exam.assignedTeacherUsername);
            try {
              notificationService.createNotification({
                idempotencyKey: `exam_sched_tch:${exam.id}:${exam.assignedTeacherUsername}`,
                recipientUsername: exam.assignedTeacherUsername,
                recipientUserId: tUser?.id || null,
                recipientRole: 'teacher',
                recipientEmail: tUser?.email || null,
                category: 'academic',
                title: `Examination Scheduled: ${exam.name}`,
                message: `${exam.subject} (${exam.className}) scheduled for ${exam.scheduleDate}${exam.startTime ? ` ${exam.startTime}–${exam.endTime}` : ''}.`,
                actionUrl: '/teacher#examinations',
                relatedClassroomId: exam.classId,
                relatedEventId: exam.id,
                requestEmail: false
              });
              if (tUser?.email) {
                emailService.enqueueEmail(db, {
                  to: tUser.email,
                  template: 'exam_scheduled',
                  referenceKey: `exam_sched_email:${exam.id}:${tUser.username}`,
                  data: {
                    recipientName: tUser.displayName || tUser.username,
                    schoolName: schoolInfo.name,
                    examName: exam.name,
                    subject: exam.subject,
                    grade: exam.grade,
                    className: exam.className,
                    academicTerm: exam.academicTerm,
                    academicYear: exam.academicYear,
                    scheduleDate: exam.scheduleDate,
                    startTime: exam.startTime,
                    endTime: exam.endTime,
                    venue: exam.venue,
                    maxMarks: exam.maxMarks,
                    portalUrl: `${baseUrl}/teacher#examinations`,
                    baseUrl
                  }
                });
                saveDb(db);
              }
            } catch (_e) {}
          }
        }
      }
      return sendJson(res, result.success ? 201 : (result.statusCode || 400), result);
    }
  }

  // ---------------------------------------------------------------------------
  // 5. Examination sub-routes: /api/academic/examinations/:examId[/...]
  // ---------------------------------------------------------------------------
  const examMatch = pathname.match(/^\/api\/academic\/examinations\/([^/]+)(?:\/(.*))?$/);
  if (examMatch) {
    if (!auth.isHeadTeacher && !auth.isTeacher) {
      return sendJson(res, 403, { success: false, error: 'Only authorised school staff can manage examinations.' });
    }
    const examId = decodeURIComponent(examMatch[1]);
    const sub = examMatch[2] || '';

    // PUT /api/academic/examinations/:examId
    if (req.method === 'PUT' && !sub) {
      const body = await parseBody(req);
      const result = academicService.updateExamination(auth.schoolId, examId, body, actor);
      if (result.success) {
        assessmentDb.recordAuditEvent({
          eventType: 'academic.exam_updated',
          actorUsername: auth.username,
          actorRole: auth.role,
          resourceType: 'examination',
          resourceId: examId,
          details: { status: result.examination.status, scheduleDate: result.examination.scheduleDate }
        });
      }
      return sendJson(res, result.success ? 200 : (result.statusCode || 400), result);
    }

    // GET /api/academic/examinations/:examId/marks
    if (req.method === 'GET' && sub === 'marks') {
      const result = academicService.getExamMarksSheet(auth.schoolId, examId, actor, tdbLoader);
      return sendJson(res, result.success ? 200 : (result.statusCode || 400), result);
    }

    // POST /api/academic/examinations/:examId/marks
    if (req.method === 'POST' && sub === 'marks') {
      const body = await parseBody(req);
      const entries = Array.isArray(body.entries) ? body.entries : (Array.isArray(body.marks) ? body.marks : []);
      const result = academicService.saveExamMarksDraft(auth.schoolId, examId, entries, actor);
      return sendJson(res, result.success ? 200 : (result.statusCode || 400), result);
    }

    // POST /api/academic/examinations/:examId/marks/import-preview
    if (req.method === 'POST' && sub === 'marks/import-preview') {
      const body = await parseBody(req);
      const result = academicService.previewMarksCsvImport(auth.schoolId, examId, body.csvText || body.csv || '', actor, tdbLoader);
      return sendJson(res, result.success ? 200 : (result.statusCode || 400), result);
    }

    // POST /api/academic/examinations/:examId/marks/import-commit
    if (req.method === 'POST' && sub === 'marks/import-commit') {
      const body = await parseBody(req);
      const preview = academicService.previewMarksCsvImport(auth.schoolId, examId, body.csvText || body.csv || '', actor, tdbLoader);
      if (!preview.success) return sendJson(res, preview.statusCode || 400, preview);
      if (preview.validRows.length === 0) {
        return sendJson(res, 400, { success: false, error: 'No valid student rows found to import.', rejectedRows: preview.rejectedRows });
      }
      if (body.requireZeroErrors && preview.rejectedRows.length > 0) {
        return sendJson(res, 400, { success: false, error: `${preview.rejectedRows.length} CSV row(s) had validation errors.`, rejectedRows: preview.rejectedRows });
      }
      const saveRes = academicService.saveExamMarksDraft(auth.schoolId, examId, preview.validRows, actor);
      if (!saveRes.success) return sendJson(res, saveRes.statusCode || 400, saveRes);
      assessmentDb.recordAuditEvent({
        eventType: 'academic.marks_csv_imported',
        actorUsername: auth.username,
        actorRole: auth.role,
        resourceType: 'examination',
        resourceId: examId,
        details: { importedCount: preview.validRows.length, skippedRejectedCount: preview.rejectedRows.length }
      });
      return sendJson(res, 200, {
        ...saveRes,
        importedCount: preview.validRows.length,
        rejectedCount: preview.rejectedRows.length,
        rejectedRows: preview.rejectedRows
      });
    }

    // POST /api/academic/examinations/:examId/submit
    if (req.method === 'POST' && sub === 'submit') {
      const result = academicService.submitExamResults(auth.schoolId, examId, actor);
      if (result.success) {
        const schoolInfo = getSchoolInfo(assessmentDb, auth.schoolId);
        const ex = result.examination;
        assessmentDb.recordAuditEvent({
          eventType: 'academic.results_submitted',
          actorUsername: auth.username,
          actorRole: auth.role,
          resourceType: 'examination',
          resourceId: examId,
          details: { unmarkedCount: result.unmarkedCount }
        });
        // Notify Head Teacher in-app + email
        if (schoolInfo.headteacherUsername) {
          try {
            notificationService.createNotification({
              idempotencyKey: `exam_sub_ht:${examId}:${Date.now()}`,
              recipientUsername: schoolInfo.headteacherUsername,
              recipientUserId: schoolInfo.headteacherUserId || null,
              recipientRole: 'headteacher',
              recipientEmail: schoolInfo.headteacherEmail || null,
              category: 'academic',
              title: `Results Submitted for Approval: ${ex.name}`,
              message: `${auth.displayName} submitted ${ex.subject} (${ex.className}) marks for Head Teacher review.`,
              actionUrl: '/admin#examinations',
              relatedClassroomId: ex.classId,
              relatedEventId: examId,
              requestEmail: false
            });
            if (schoolInfo.headteacherEmail) {
              emailService.enqueueEmail(db, {
                to: schoolInfo.headteacherEmail,
                template: 'exam_results_submitted_headteacher',
                referenceKey: `exam_sub_email:${examId}:${Date.now()}`,
                data: {
                  headteacherName: schoolInfo.headteacherName || 'Head Teacher',
                  schoolName: schoolInfo.name,
                  teacherName: auth.displayName,
                  examName: ex.name,
                  subject: ex.subject,
                  className: ex.className,
                  grade: ex.grade,
                  academicTerm: ex.academicTerm,
                  academicYear: ex.academicYear,
                  portalUrl: `${baseUrl}/admin#examinations`,
                  baseUrl
                }
              });
              saveDb(db);
            }
          } catch (_e) {}
        }
      }
      return sendJson(res, result.success ? 200 : (result.statusCode || 400), result);
    }

    // POST /api/academic/examinations/:examId/review (Head Teacher ONLY: approve | return | publish)
    if (req.method === 'POST' && sub === 'review') {
      const body = await parseBody(req);
      const result = academicService.reviewExamResults(auth.schoolId, examId, body, actor);
      if (result.success) {
        const schoolInfo = getSchoolInfo(assessmentDb, auth.schoolId);
        const ex = result.examination;
        const dec = String(body.decision || '').toLowerCase();
        assessmentDb.recordAuditEvent({
          eventType: `academic.results_${dec}`,
          actorUsername: auth.username,
          actorRole: auth.role,
          resourceType: 'examination',
          resourceId: examId,
          details: { notes: body.notes || '' }
        });

        // Notify Teacher on return / approve / publish
        if (ex.assignedTeacherUsername) {
          const tUser = resolveUserRecord(db, ex.assignedTeacherUsername);
          try {
            const titleMap = {
              return: `Results Returned for Correction: ${ex.name}`,
              approve: `Results Approved: ${ex.name}`,
              publish: `Results Published: ${ex.name}`
            };
            const msgMap = {
              return: `Head Teacher returned ${ex.subject} (${ex.className}) marks for correction. Notes: ${body.notes || 'Please review.'}`,
              approve: `Head Teacher approved ${ex.subject} (${ex.className}) marks. Ready for publication.`,
              publish: `Head Teacher published ${ex.subject} (${ex.className}) results to students and linked parents.`
            };
            notificationService.createNotification({
              idempotencyKey: `exam_rev_tch:${examId}:${dec}:${Date.now()}`,
              recipientUsername: ex.assignedTeacherUsername,
              recipientUserId: tUser?.id || null,
              recipientRole: 'teacher',
              recipientEmail: tUser?.email || null,
              category: 'academic',
              title: titleMap[dec] || `Examination Update: ${ex.name}`,
              message: msgMap[dec] || '',
              actionUrl: '/teacher#examinations',
              relatedClassroomId: ex.classId,
              relatedEventId: examId,
              requestEmail: false
            });
            if (dec === 'return' && tUser?.email) {
              emailService.enqueueEmail(db, {
                to: tUser.email,
                template: 'exam_results_returned_teacher',
                referenceKey: `exam_ret_email:${examId}:${Date.now()}`,
                data: {
                  teacherName: tUser.displayName || tUser.username,
                  examName: ex.name,
                  subject: ex.subject,
                  className: ex.className,
                  reviewNotes: body.notes || 'Please review marks and resubmit.',
                  portalUrl: `${baseUrl}/teacher#examinations`,
                  baseUrl
                }
              });
            }
          } catch (_e) {}
        }

        // Notify Students & Linked Parents ONLY on official publication
        if (dec === 'publish' && Array.isArray(result.affectedStudents)) {
          for (const stu of result.affectedStudents) {
            const sUser = resolveUserRecord(db, stu.student_username);
            try {
              notificationService.createNotification({
                idempotencyKey: `exam_pub_stu:${examId}:${stu.student_username}`,
                recipientUsername: stu.student_username,
                recipientUserId: stu.student_user_id,
                recipientRole: 'student',
                recipientEmail: sUser?.email || null,
                category: 'academic',
                title: `Published Results: ${ex.name}`,
                message: `Your official ${ex.subject} (${ex.academicTerm} ${ex.academicYear}) results have been published.`,
                actionUrl: '/app',
                relatedClassroomId: ex.classId,
                relatedEventId: examId,
                requestEmail: false
              });
              if (sUser?.email) {
                emailService.enqueueEmail(db, {
                  to: sUser.email,
                  template: 'exam_results_published',
                  referenceKey: `exam_pub_email:${examId}:${stu.student_username}`,
                  data: {
                    recipientName: stu.student_name || stu.student_username,
                    schoolName: schoolInfo.name,
                    examName: ex.name,
                    subject: ex.subject,
                    academicTerm: ex.academicTerm,
                    academicYear: ex.academicYear,
                    publishedBy: auth.displayName,
                    portalUrl: `${baseUrl}/app`,
                    baseUrl
                  }
                });
              }
              notificationService.notifyLinkedParents(db, stu.student_username, {
                category: 'academic',
                title: `Published Examination Results: ${stu.student_name}`,
                message: `Official ${ex.subject} (${ex.name}) results for ${stu.student_name} have been published at ${schoolInfo.name}.`,
                actionUrl: '/parent#academic-results',
                relatedClassroomId: ex.classId,
                relatedEventId: `${examId}_${stu.student_username}`,
                requestEmail: false
              });
            } catch (_e) {}
          }
          try { saveDb(db); } catch (_e) {}
        }
      }
      return sendJson(res, result.success ? 200 : (result.statusCode || 400), result);
    }

    // POST /api/academic/examinations/:examId/results/:resultId/amend (Head Teacher ONLY)
    const amendMatch = sub.match(/^results\/([^/]+)\/amend$/);
    if (req.method === 'POST' && amendMatch) {
      const resultId = decodeURIComponent(amendMatch[1]);
      const body = await parseBody(req);
      const result = academicService.amendApprovedResult(auth.schoolId, examId, resultId, body, actor);
      if (result.success) {
        assessmentDb.recordAuditEvent({
          eventType: 'academic.result_amended',
          actorUsername: auth.username,
          actorRole: auth.role,
          resourceType: 'exam_result',
          resourceId: resultId,
          details: { examId, reason: body.reason, originalMarks: result.amendment?.original_marks, updatedMarks: result.amendment?.updated_marks }
        });
      }
      return sendJson(res, result.success ? 200 : (result.statusCode || 400), result);
    }

    // GET /api/academic/examinations/:examId/export (CSV)
    if (req.method === 'GET' && sub === 'export') {
      const csvRes = academicService.exportExamResultsCsv(auth.schoolId, examId, actor);
      if (!csvRes.success) return sendJson(res, csvRes.statusCode || 400, csvRes);
      return sendCsv(res, csvRes.filename, csvRes.csv);
    }
  }

  // ---------------------------------------------------------------------------
  // 6. REPORT CARDS: /api/academic/report-cards[...]
  // ---------------------------------------------------------------------------

  // GET /api/academic/report-cards/bulk-pdf (Head Teacher ONLY)
  if (req.method === 'GET' && pathname === '/api/academic/report-cards/bulk-pdf') {
    if (!auth.isHeadTeacher) {
      return sendJson(res, 403, { success: false, error: 'Only an authorised Head Teacher may download bulk class report cards.' });
    }
    const filters = {
      academicYear: searchParams.get('academicYear') || undefined,
      academicTerm: searchParams.get('academicTerm') || undefined,
      grade: searchParams.get('grade') || undefined,
      classId: searchParams.get('classId') || undefined,
      status: searchParams.get('status') || undefined
    };
    const listRes = academicService.listReportCards(auth.schoolId, filters);
    if (!listRes.reportCards || listRes.reportCards.length === 0) {
      return sendJson(res, 404, { success: false, error: 'No generated report cards matched the selected filters.' });
    }
    const schoolInfo = getSchoolInfo(assessmentDb, auth.schoolId);
    const pdfBuf = pdfGenerator.generateBulkReportCardsPdfBuffer(listRes.reportCards, schoolInfo);
    return sendPdf(res, `torch-grab-report-cards-${filters.academicTerm || 'term'}-${filters.academicYear || platformConfig.CURRENT_ACADEMIC_YEAR}.pdf`, pdfBuf);
  }

  // POST /api/academic/report-cards/generate (Head Teacher ONLY)
  if (req.method === 'POST' && pathname === '/api/academic/report-cards/generate') {
    if (!auth.isHeadTeacher) {
      return sendJson(res, 403, { success: false, error: 'Only an authorised Head Teacher may generate official report cards.' });
    }
    const body = await parseBody(req);
    let result;
    if (body.studentUserId && !body.bulk) {
      result = academicService.generateReportCardForStudent(auth.schoolId, body, actor, tdbLoader);
    } else {
      result = academicService.generateReportCardsBulk(auth.schoolId, body, actor, tdbLoader);
    }
    if (result.success) {
      assessmentDb.recordAuditEvent({
        eventType: 'academic.report_cards_generated',
        actorUsername: auth.username,
        actorRole: auth.role,
        resourceType: 'report_card',
        resourceId: body.studentUserId || body.classId || auth.schoolId,
        details: { generatedCount: result.generatedCount || 1, academicTerm: body.academicTerm, academicYear: body.academicYear }
      });
    }
    return sendJson(res, result.success ? 200 : (result.statusCode || 400), result);
  }

  // GET /api/academic/report-cards (Role-scoped!)
  if (req.method === 'GET' && pathname === '/api/academic/report-cards') {
    const sqlDb = assessmentDb.getDb();
    if (auth.isHeadTeacher) {
      const resList = academicService.listReportCards(auth.schoolId, {
        academicYear: searchParams.get('academicYear') || undefined,
        academicTerm: searchParams.get('academicTerm') || undefined,
        grade: searchParams.get('grade') || undefined,
        classId: searchParams.get('classId') || undefined,
        status: searchParams.get('status') || undefined,
        studentUserId: searchParams.get('studentUserId') || undefined
      });
      return sendJson(res, 200, resList);
    }

    if (auth.isTeacher) {
      const allowed = getTeacherAuthorizedStudentIds(assessmentDb, auth.schoolId, auth.username, tdbLoader);
      const resList = academicService.listReportCards(auth.schoolId, {
        academicYear: searchParams.get('academicYear') || undefined,
        academicTerm: searchParams.get('academicTerm') || undefined,
        grade: searchParams.get('grade') || undefined,
        classId: searchParams.get('classId') || undefined
      });
      const scoped = (resList.reportCards || []).filter(rc =>
        allowed.idSet.has(String(rc.studentUserId)) || allowed.userSet.has(String(rc.studentUsername || '').toLowerCase())
      );
      return sendJson(res, 200, { success: true, reportCards: scoped });
    }

    if (auth.isStudent) {
      const rows = sqlDb.prepare(`
        SELECT * FROM student_report_cards
        WHERE (student_user_id = ? OR LOWER(student_username) = LOWER(?))
          AND status = 'published'
        ORDER BY academic_year DESC, academic_term DESC
      `).all(auth.userId, auth.username);
      // Format via listReportCards style using school_id lookup or direct formatting
      const reportCards = rows.map(r => academicService.listReportCards(r.school_id, { studentUserId: r.student_user_id, status: 'published' }).reportCards.find(x => x.id === r.id)).filter(Boolean);
      return sendJson(res, 200, { success: true, reportCards });
    }

    if (auth.isParent) {
      const requestedStu = String(searchParams.get('studentUsername') || searchParams.get('studentId') || '').trim();
      let targetChildren = auth.linkedChildren || [];
      if (requestedStu) {
        targetChildren = targetChildren.filter(c =>
          String(c.learnerUsername || '').toLowerCase() === requestedStu.toLowerCase() ||
          String(c.studentUser?.id || '') === requestedStu ||
          String(c.studentProfileId || '') === requestedStu
        );
        if (targetChildren.length === 0) {
          return sendJson(res, 403, { success: false, error: 'You are not authorised to view report cards for this student.' });
        }
      }
      const reportCards = [];
      for (const child of targetChildren) {
        const rows = sqlDb.prepare(`
          SELECT id, school_id, student_user_id FROM student_report_cards
          WHERE (LOWER(student_username) = LOWER(?) OR student_user_id = ?)
            AND status = 'published'
          ORDER BY academic_year DESC, academic_term DESC
        `).all(child.learnerUsername, child.studentUser?.id || child.learnerUsername);
        for (const r of rows) {
          const formatted = academicService.listReportCards(r.school_id, { studentUserId: r.student_user_id, status: 'published' }).reportCards.find(x => x.id === r.id);
          if (formatted) reportCards.push(formatted);
        }
      }
      return sendJson(res, 200, { success: true, reportCards });
    }
  }

  // Sub-routes: /api/academic/report-cards/:rcId/(update|pdf)
  const rcMatch = pathname.match(/^\/api\/academic\/report-cards\/([^/]+)\/(update|pdf)$/);
  if (rcMatch) {
    const rcId = decodeURIComponent(rcMatch[1]);
    const subAction = rcMatch[2];
    const sqlDb = assessmentDb.getDb();
    const rcRow = sqlDb.prepare('SELECT * FROM student_report_cards WHERE id = ?').get(rcId);
    if (!rcRow) {
      return sendJson(res, 404, { success: false, error: 'Report card not found.' });
    }

    // Strict RBAC verification before reading or updating report card
    if (auth.isHeadTeacher) {
      if (rcRow.school_id !== auth.schoolId) {
        return sendJson(res, 404, { success: false, error: 'Report card not found in your school.' });
      }
    } else if (auth.isTeacher) {
      if (rcRow.school_id !== auth.schoolId) {
        return sendJson(res, 403, { success: false, error: 'You are not authorised to access report cards from another school.' });
      }
      const allowed = getTeacherAuthorizedStudentIds(assessmentDb, auth.schoolId, auth.username, tdbLoader);
      if (!allowed.idSet.has(String(rcRow.student_user_id)) && !allowed.userSet.has(String(rcRow.student_username || '').toLowerCase())) {
        return sendJson(res, 403, { success: false, error: 'You are only authorised to view report cards for students in your assigned classes.' });
      }
    } else if (auth.isStudent) {
      const isSelf = rcRow.student_user_id === auth.userId || String(rcRow.student_username || '').toLowerCase() === auth.username;
      if (!isSelf || rcRow.status !== 'published') {
        return sendJson(res, 403, { success: false, error: 'You may only access your own officially published report cards.' });
      }
    } else if (auth.isParent) {
      const isChild = parentMatchesStudent(auth, { studentUserId: rcRow.student_user_id, studentUsername: rcRow.student_username });
      if (!isChild || rcRow.status !== 'published') {
        return sendJson(res, 403, { success: false, error: 'You may only access officially published report cards for your linked children.' });
      }
    }

    if (req.method === 'GET' && subAction === 'pdf') {
      const formatted = academicService.listReportCards(rcRow.school_id, { studentUserId: rcRow.student_user_id }).reportCards.find(x => x.id === rcId);
      const schoolInfo = getSchoolInfo(assessmentDb, rcRow.school_id);
      const pdfBuf = pdfGenerator.generateReportCardPdfBuffer(formatted, schoolInfo);
      const fileSafeStu = String(formatted.studentName || 'student').toLowerCase().replace(/[^a-z0-9]+/g, '-');
      return sendPdf(res, `torch-grab-report-card-${fileSafeStu}-${formatted.academicTerm.replace(/\s+/g, '')}-${formatted.academicYear}.pdf`, pdfBuf);
    }

    if (req.method === 'POST' && subAction === 'update') {
      if (!auth.isHeadTeacher && !auth.isTeacher) {
        return sendJson(res, 403, { success: false, error: 'Students and parents have read-only access to published report cards.' });
      }
      const body = await parseBody(req);
      const result = academicService.updateAndTransitionReportCard(rcRow.school_id, rcId, body, actor);
      if (result.success) {
        const rc = result.reportCard;
        const act = String(body.action || 'comment').toLowerCase();
        assessmentDb.recordAuditEvent({
          eventType: `academic.report_card_${act}`,
          actorUsername: auth.username,
          actorRole: auth.role,
          resourceType: 'report_card',
          resourceId: rcId,
          details: { studentUsername: rc.studentUsername, status: rc.status }
        });

        // Notify student & linked parents on official report card publication!
        if (act === 'publish') {
          const sUser = resolveUserRecord(db, rc.studentUsername);
          try {
            notificationService.createNotification({
              idempotencyKey: `rc_pub_stu:${rc.id}`,
              recipientUsername: rc.studentUsername,
              recipientUserId: rc.studentUserId,
              recipientRole: 'student',
              recipientEmail: sUser?.email || null,
              category: 'academic',
              title: `Official Report Card Published (${rc.academicTerm} ${rc.academicYear})`,
              message: `Your Head Teacher-approved ${rc.academicTerm} ${rc.academicYear} report card is ready to view and download as PDF.`,
              actionUrl: '/app',
              relatedEventId: rc.id,
              requestEmail: false
            });
            if (sUser?.email) {
              emailService.enqueueEmail(db, {
                to: sUser.email,
                template: 'report_card_published',
                referenceKey: `rc_pub_email:${rc.id}:${rc.studentUsername}`,
                data: {
                  recipientName: rc.studentName,
                  studentName: rc.studentName,
                  schoolName: rc.schoolName,
                  grade: rc.grade,
                  className: rc.className,
                  academicTerm: rc.academicTerm,
                  academicYear: rc.academicYear,
                  approvedBy: rc.approvedByName || auth.displayName,
                  portalUrl: `${baseUrl}/app`,
                  baseUrl
                }
              });
            }
            notificationService.notifyLinkedParents(db, rc.studentUsername, {
              category: 'academic',
              title: `Report Card Published: ${rc.studentName} (${rc.academicTerm} ${rc.academicYear})`,
              message: `The official approved ${rc.academicTerm} ${rc.academicYear} report card for ${rc.studentName} is ready to view and download.`,
              actionUrl: '/parent#academic-results',
              relatedEventId: rc.id,
              requestEmail: false
            });
            saveDb(db);
          } catch (_e) {}
        }
      }
      return sendJson(res, result.success ? 200 : (result.statusCode || 400), result);
    }
  }

  // ---------------------------------------------------------------------------
  // 7. STUDENT ACADEMIC DIRECTORY & CENTRAL PROFILE: /api/academic/students[...]
  // ---------------------------------------------------------------------------
  if (req.method === 'GET' && pathname === '/api/academic/students') {
    if (!auth.isHeadTeacher && !auth.isTeacher) {
      return sendJson(res, 403, { success: false, error: 'Only authorised school staff can browse the school student directory.' });
    }
    const sqlDb = assessmentDb.getDb();
    const policy = academicService.getSchoolAcademicPolicy(auth.schoolId);
    const gradeFilter = searchParams.get('grade') || '';
    const classFilter = searchParams.get('classId') || '';
    const search = String(searchParams.get('search') || '').trim().toLowerCase();

    const members = sqlDb.prepare(`
      SELECT m.student_user_id, m.student_username, m.student_name, m.student_email, m.grade, m.status, m.enrolled_at
      FROM school_student_memberships m
      WHERE m.school_id = ?
      ORDER BY CASE WHEN m.status = 'active' THEN 0 ELSE 1 END, m.student_name ASC
    `).all(auth.schoolId);

    const allowedTeacher = auth.isTeacher ? getTeacherAuthorizedStudentIds(assessmentDb, auth.schoolId, auth.username, tdbLoader) : null;

    // Pre-fetch active class memberships & approved score averages in O(1) queries
    const enrolRows = sqlDb.prepare(`
      SELECT student_user_id, class_id, class_name, grade
      FROM school_class_enrolments
      WHERE school_id = ? AND status = 'active'
    `).all(auth.schoolId);
    const classByStu = new Map();
    for (const r of enrolRows) {
      if (!classByStu.has(r.student_user_id)) classByStu.set(r.student_user_id, []);
      classByStu.get(r.student_user_id).push({ classId: r.class_id, className: r.class_name, grade: r.grade });
    }

    const avgRows = sqlDb.prepare(`
      SELECT student_user_id, AVG(percentage) AS avg_pct, COUNT(*) AS exams_count
      FROM exam_results
      WHERE school_id = ? AND status IN ('approved', 'published') AND percentage IS NOT NULL
      GROUP BY student_user_id
    `).all(auth.schoolId);
    const avgByStu = new Map(avgRows.map(r => [r.student_user_id, { avg: Math.round(Number(r.avg_pct) * 100) / 100, count: Number(r.exams_count) }]));

    const rcCountRows = sqlDb.prepare(`
      SELECT student_user_id, COUNT(*) AS cnt FROM student_report_cards WHERE school_id = ? GROUP BY student_user_id
    `).all(auth.schoolId);
    const rcByStu = new Map(rcCountRows.map(r => [r.student_user_id, Number(r.cnt)]));

    const intvRows = sqlDb.prepare(`
      SELECT student_user_id, COUNT(*) AS cnt FROM student_support_interventions WHERE school_id = ? AND status IN ('open','in_progress') GROUP BY student_user_id
    `).all(auth.schoolId);
    const intvByStu = new Map(intvRows.map(r => [r.student_user_id, Number(r.cnt)]));

    const students = [];
    for (const m of members) {
      if (allowedTeacher && !allowedTeacher.idSet.has(String(m.student_user_id)) && !allowedTeacher.userSet.has(String(m.student_username || '').toLowerCase())) {
        continue;
      }
      const classes = classByStu.get(m.student_user_id) || [];
      if (gradeFilter && m.grade !== gradeFilter && !classes.some(c => c.grade === gradeFilter)) continue;
      if (classFilter && !classes.some(c => c.classId === classFilter)) continue;
      if (search && !`${m.student_name} ${m.student_username} ${m.student_email}`.toLowerCase().includes(search)) continue;

      const avgObj = avgByStu.get(m.student_user_id) || { avg: null, count: 0 };
      const band = academicService.resolvePerformanceBand(avgObj.avg, policy);
      students.push({
        studentUserId: m.student_user_id,
        studentUsername: m.student_username,
        studentName: m.student_name,
        email: m.student_email || '',
        grade: m.grade || classes[0]?.grade || 'Grade 7',
        enrolmentStatus: m.status,
        classes,
        approvedExamAverage: avgObj.avg,
        approvedExamCount: avgObj.count,
        performanceLevelCode: band.code,
        performanceLevelLabel: band.label,
        needsSupportFlag: avgObj.avg !== null && avgObj.avg < policy.supportLowScoreThreshold,
        reportCardsCount: rcByStu.get(m.student_user_id) || 0,
        openInterventionsCount: intvByStu.get(m.student_user_id) || 0
      });
    }

    return sendJson(res, 200, { success: true, students });
  }

  // GET /api/academic/students/:studentId/profile
  const stuProfMatch = pathname.match(/^\/api\/academic\/students\/([^/]+)\/profile$/);
  if (req.method === 'GET' && stuProfMatch) {
    let targetIdent = decodeURIComponent(stuProfMatch[1]);
    let publishedOnly = false;
    let scopedSchoolId = auth.schoolId;

    if (auth.isStudent) {
      if (targetIdent === 'me' || targetIdent.toLowerCase() === auth.username || targetIdent === auth.userId) {
        targetIdent = auth.userId;
      } else {
        return sendJson(res, 403, { success: false, error: 'Students can only view their own academic record.' });
      }
      publishedOnly = true;
      scopedSchoolId = null;
    } else if (auth.isParent) {
      const matchedChild = (auth.linkedChildren || []).find(c =>
        String(c.learnerUsername || '').toLowerCase() === targetIdent.toLowerCase() ||
        String(c.studentUser?.id || '') === targetIdent ||
        String(c.studentProfileId || '') === targetIdent
      );
      if (!matchedChild) {
        return sendJson(res, 403, { success: false, error: 'You are not authorised to view academic records for this student.' });
      }
      targetIdent = matchedChild.studentUser?.id || matchedChild.learnerUsername;
      publishedOnly = true;
      scopedSchoolId = null;
    } else if (auth.isTeacher) {
      const allowed = getTeacherAuthorizedStudentIds(assessmentDb, auth.schoolId, auth.username, tdbLoader);
      if (!allowed.idSet.has(targetIdent) && !allowed.userSet.has(targetIdent.toLowerCase())) {
        return sendJson(res, 403, { success: false, error: 'You are only authorised to view academic profiles for students enrolled in your classes.' });
      }
    }

    const result = academicService.getCentralStudentAcademicProfile(scopedSchoolId, targetIdent, {
      viewerRole: auth.role,
      publishedOnly,
      dbUsersLoader: () => db.users,
      teacherDbLoader: tdbLoader
    });
    if (!result.success && (auth.isStudent || auth.isParent)) {
      // Friendly empty school record state if student isn't enrolled in a school class yet
      return sendJson(res, 200, {
        success: true,
        enrolledInSchool: false,
        student: { fullName: auth.isStudent ? auth.displayName : targetIdent, username: targetIdent, classes: [] },
        analytics: { overallExamAverage: null, totalApprovedExams: 0, subjectAverages: [], homeworkSummary: { totalAssigned: 0, submitted: 0, completionRate: null }, termProgression: [] },
        examResults: [],
        reportCards: [],
        supportIndicators: [],
        interventions: []
      });
    }
    return sendJson(res, result.success ? 200 : (result.statusCode || 400), result);
  }

  // ---------------------------------------------------------------------------
  // 8. EARLY ACADEMIC SUPPORT INTERVENTIONS: POST /api/academic/interventions
  // ---------------------------------------------------------------------------
  if (req.method === 'POST' && pathname === '/api/academic/interventions') {
    if (!auth.isHeadTeacher && !auth.isTeacher) {
      return sendJson(res, 403, { success: false, error: 'Only authorised school staff may record academic support interventions.' });
    }
    const body = await parseBody(req);
    if (auth.isTeacher && body.studentUserId) {
      const allowed = getTeacherAuthorizedStudentIds(assessmentDb, auth.schoolId, auth.username, tdbLoader);
      if (!allowed.idSet.has(String(body.studentUserId)) && !allowed.userSet.has(String(body.studentUserId).toLowerCase())) {
        return sendJson(res, 403, { success: false, error: 'You can only record interventions for students in your assigned classes.' });
      }
    }
    const result = academicService.createOrUpdateIntervention(auth.schoolId, body, actor);
    if (result.success) {
      assessmentDb.recordAuditEvent({
        eventType: body.id ? 'academic.intervention_updated' : 'academic.intervention_created',
        actorUsername: auth.username,
        actorRole: auth.role,
        resourceType: 'support_intervention',
        resourceId: result.intervention.id,
        details: { studentUserId: result.intervention.student_user_id, status: result.intervention.status }
      });
    }
    return sendJson(res, result.success ? 200 : (result.statusCode || 400), result);
  }

  // ---------------------------------------------------------------------------
  // 9. SCHOOL ACADEMIC INSIGHTS & EXPORT: GET /api/academic/insights[/export]
  // ---------------------------------------------------------------------------
  if (req.method === 'GET' && pathname === '/api/academic/insights') {
    if (!auth.isHeadTeacher) {
      return sendJson(res, 403, { success: false, error: 'School-wide Academic Insights are restricted to the Head Teacher.' });
    }
    const filters = {
      academicYear: searchParams.get('academicYear') || undefined,
      academicTerm: searchParams.get('academicTerm') || undefined,
      grade: searchParams.get('grade') || undefined,
      classId: searchParams.get('classId') || undefined,
      subject: searchParams.get('subject') || undefined,
      examId: searchParams.get('examId') || undefined
    };
    const result = academicService.getSchoolAcademicInsights(auth.schoolId, filters);
    return sendJson(res, 200, result);
  }

  if (req.method === 'GET' && pathname === '/api/academic/insights/export') {
    if (!auth.isHeadTeacher) {
      return sendJson(res, 403, { success: false, error: 'School-wide academic exports are restricted to the Head Teacher.' });
    }
    const filters = {
      academicYear: searchParams.get('academicYear') || undefined,
      academicTerm: searchParams.get('academicTerm') || undefined,
      grade: searchParams.get('grade') || undefined,
      classId: searchParams.get('classId') || undefined,
      subject: searchParams.get('subject') || undefined
    };
    const ins = academicService.getSchoolAcademicInsights(auth.schoolId, filters);
    const esc = (v) => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`;
    const lines = [
      ['Dimension', 'Category', 'Average (%)', 'Performance Band', 'Approved Results', 'Unique Students', 'Meeting Threshold (%)'].map(esc).join(',')
    ];
    for (const g of ins.byGrade) lines.push(['By Grade', g.label, g.averagePercentage, `${g.performanceLevelCode} (${g.performanceLevelLabel})`, g.resultsCount, g.uniqueStudents, g.meetingThresholdPct].map(esc).join(','));
    for (const c of ins.byClass) lines.push(['By Class', c.label, c.averagePercentage, `${c.performanceLevelCode} (${c.performanceLevelLabel})`, c.resultsCount, c.uniqueStudents, c.meetingThresholdPct].map(esc).join(','));
    for (const s of ins.bySubject) lines.push(['By Subject', s.label, s.averagePercentage, `${s.performanceLevelCode} (${s.performanceLevelLabel})`, s.resultsCount, s.uniqueStudents, s.meetingThresholdPct].map(esc).join(','));
    for (const t of ins.byTerm) lines.push(['By Term', t.label, t.averagePercentage, `${t.performanceLevelCode} (${t.performanceLevelLabel})`, t.resultsCount, t.uniqueStudents, t.meetingThresholdPct].map(esc).join(','));
    return sendCsv(res, `torch-grab-school-academic-insights-${filters.academicYear || platformConfig.CURRENT_ACADEMIC_YEAR}.csv`, lines.join('\r\n'));
  }

  return sendJson(res, 404, { success: false, error: `Academic API route not found: ${req.method} ${pathname}` });
}

module.exports = {
  handleAcademicRoute
};
