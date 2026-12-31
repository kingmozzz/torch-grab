# Myro Education Platform — Data Protection Impact Assessment (DPIA)

**Document Reference:** MYRO-DPIA-2026-V1  
**Project Assessed:** Myro Interactive Education Platform & School Pilot Launch  
**Assessment Date:** November 2026  
**Statutory Framework:** Section 31, Kenya Data Protection Act 2019; ODPC Guidance Note on DPIA  
**Assessor:** Data Protection Officer & Security Engineering Lead

---

## 1. Project Overview & Context

- **Platform Purpose:** Myro provides a digital learning platform aligned to Kenya's Competency-Based Curriculum (CBC) for Junior Secondary School learners (Grades 7, 8, 9). Features include diagnostic assessments, teacher-assigned homework, mistake revision notebook, spaced repetition flashcards, and verified parent oversight.
- **Why a DPIA is Required:** Under Section 31 of the DPA 2019, a DPIA is mandatory prior to processing where the processing is likely to result in high risk to data subjects. This applies directly to Myro because:
  1. The platform processes personal data of vulnerable data subjects (**children under 18 years of age**);
  2. The platform performs systematic assessment and evaluation of student academic competencies;
  3. The platform operates multi-tenant institutional databases across participating schools.

---

## 2. Assessment of Processing Operations

| Criterion | Evaluation / Findings |
| :--- | :--- |
| **Nature of Data** | Student names, admission numbers, school/class affiliation, quiz performance scores, active study time logs, teacher feedback, and parent contact details. No biometric, genetic, or special-category medical data is processed. |
| **Scope of Processing** | Primary launch targeting 5 to 10 pilot schools in Nairobi and surrounding counties, alongside direct independent learners (approx. 500 to 2,500 active students). |
| **Context of Processing** | Educational collaboration between schools, teachers, learners, and parents. Processing takes place in a closed, authenticated multi-tenant web application. |
| **Purpose of Processing** | Assisting students in mastering CBC competencies, enabling teachers to mark homework efficiently, and empowering parents with factual academic oversight. |

---

## 3. Necessity and Proportionality Review

- **Lawful Basis:** Contractual necessity (School DPA) and statutory parental consent (Section 33).
- **Data Minimisation:** Only essential fields are required; surnames and telephone numbers are optional for students.
- **Accuracy Safeguards:** Strict anti-tampering XP ledgers and verified active-timer heartbeats ensure recorded statistics reflect authentic pupil effort.
- **No Inappropriate Profiling:** Platform algorithms provide immediate pedagogical explanations; they do not create commercial credit scores or psychological profiles.

---

## 4. Privacy Risk Identification & Mitigation Matrix

| # | Identified Privacy Risk | Inherent Risk Level | Technical & Organisational Mitigations (TOMs) | Residual Risk |
| :--- | :--- | :--- | :--- | :--- |
| **1** | **Cross-Tenant Data Leakage:** A teacher or student from School A accidentally accesses records from School B. | **HIGH** | Strict API-level `schoolId` validation on every query. Automated isolation test suites run before every release. | **LOW** |
| **2** | **Unauthorized Parent Access:** An unauthorized adult links to a minor's profile without parental authority. | **HIGH** | Linking requires pupil-generated, single-use, time-expiring connection codes. Immediate link revocation capability. | **LOW** |
| **3** | **Credential Stuffing / Brute-Force Login:** Attackers attempt automated password guessing. | **MEDIUM** | Progressive backoff rate-limiting, PBKDF2 100k iteration hashing with unique salt, and administrative alert flags. | **LOW** |
| **4** | **Data Loss During Server Restart:** Student study time or assignment submissions lost on local/cloud restart. | **HIGH** | Atomic file-system serialization, append-only transaction ledgers, and automated timestamped database backups. | **LOW** |
| **5** | **Post-Pilot Lingering Data:** Pupil records remaining indefinitely on servers after school contract conclusion. | **MEDIUM** | Strict Data Retention Policy enforcing 30-day export window followed by certified cryptographic purge. | **LOW** |

---

## 5. Stakeholder Consultation

- **School Heads & Teachers:** Consulted regarding ease of roster export, grading visibility, and classroom privacy.
- **Parents:** Surveyed regarding transparency of student study tracking and consent preferences.
- **ODPC Guidelines:** Assessed against official ODPC guidance notes on Children's Data and School Record Management.

---

## 6. DPIA Sign-Off and Recommendation

**Conclusion:** The technical and organisational measures implemented within the Myro Education Platform sufficiently mitigate the identified risks to an acceptable low level. The platform meets the statutory requirements of the Kenya Data Protection Act 2019.

```
ASSESSMENT SIGN-OFF:

Data Protection Officer:  _________________________  Date: ___________
Chief Technology Officer: _________________________  Date: ___________
School Board Representative (upon pilot execution): _________________________ Date: ___________
```
