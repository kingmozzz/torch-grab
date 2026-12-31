# Myro Education Platform — Data Retention and Deletion Policy

**Document Reference:** MYRO-GOV-DRP-2026-V1  
**Status:** Draft for Review (School Pilot Governance)  
**Applicable Law:** Kenya Data Protection Act 2019 (Section 39 — Storage Limitation)  
**Effective Date:** November 2026

---

## 1. Purpose & Core Principle

Section 39 of the Kenya Data Protection Act 2019 requires that personal data shall not be kept in a form which permits identification of data subjects for longer than is necessary for the purposes for which the personal data was collected or processed.

This Policy defines the authoritative retention periods for all categories of personal data processed by the Myro Education Platform, establishes procedures for permanent and irreversible cryptographic deletion, and outlines school exit protocols upon conclusion of educational pilot programmes.

---

## 2. Authorized Data Retention Schedule

| Data Category | Specific Records Included | Active Operational Retention | Post-Contract / Inactive Grace Period | Permanent Disposal Action |
| :--- | :--- | :--- | :--- | :--- |
| **School Student Records** | Names, admission numbers, grades, streams, school affiliations. | Duration of institutional school contract or pilot programme. | 30 calendar days following formal pilot termination. | Complete cryptographic purge from production database and active indices. |
| **Academic Submissions & Marks** | Quiz responses, assignment uploads, teacher feedback, marks, rubrics. | Duration of academic year plus 6 months for school grade verification. | 30 calendar days following formal contract termination. | Irreversible deletion or irreversible anonymization for statistical benchmarking. |
| **Independent Learner Accounts** | Profiles, study history, question attempts, mistake notebook entries. | Duration of active paid or free subscription. | 12 months from subscription lapse (to allow returning students to resume). | Automated notification to parent, followed by account and profile deletion. |
| **Parent Account Records** | Names, email addresses, password hashes, parent-child links. | Duration of linked child's enrollment or subscription. | 30 days after revocation or child account deletion. | Purge parent user record and session tokens. |
| **Educator & Staff Accounts** | Teacher names, school emails, connection codes, department roles. | Duration of teacher employment at participating school. | 60 days following notification of staff departure. | Deactivation of educator credentials; unlink assigned class rosters. |
| **Security & Audit Logs** | Authentication attempts, IP addresses, password changes, security events. | 12 rolling months (for security diagnostics and intrusion analysis). | Max 24 months where required for statutory legal compliance. | Automated cyclic log truncation. |
| **Financial & Transaction Logs** | M-Pesa transaction reference IDs, subscription start/end timestamps. | 7 years (pursuant to Kenya Tax Procedures Act 2015 statutory obligation). | Retained in segregated financial archive; no pupil learning data attached. | Archived securely offline with restricted financial officer access. |

---

## 3. Post-Pilot School Exit & Deletion Procedure

When a school completes or exits a Myro School Pilot:
1. **Notice of Pilot Conclusion:** The school issues written notice or the scheduled pilot agreement term elapses.
2. **Immediate Read-Only Mode:** Institutional administrative and teacher accounts remain accessible in read-only mode for the **30-day export grace period**.
3. **Institutional Data Export:** The Headteacher or designated School ICT Administrator accesses the School Management Console and downloads complete student rosters, homework submission histories, attendance records, and competency summaries in structured format (CSV/JSON/PDF).
4. **Purge Initiation:** Following the 30-day window, or immediately upon written request from the Headteacher, Myro initiates the automated institutional purge workflow.
5. **Certified Destruction:** 
   - All student profile entries referencing the school's `schoolId` are permanently deleted from `db.json` and `teacher_db.json`.
   - All assigned class rosters, draft quizzes, published assessments, and student submissions for that tenant are scrubbed.
   - Server session tokens and authorization cookies for all associated accounts are invalidated.
6. **Issuance of Destruction Certificate:** Myro issues a formal written **Certificate of Data Destruction (Form MYRO-CERT-DEL)** signed by the Chief Technology Officer and delivered to the School Board of Management.

---

## 4. Immediate User-Initiated Erasure (Right to be Forgotten)

Pursuant to Section 40 of the DPA 2019, any parent or authorized student may request immediate erasure:
- Direct requests must be submitted to `privacy@myro.education`.
- Identity verification is performed via parent email confirmation or multi-factor token.
- Erasure is processed within **fourteen (14) calendar days**, with written confirmation returned to the requester.
- Deletion of an independent learner's account permanently purges all XP, streaks, badges, and learning history with zero recovery possibility.
