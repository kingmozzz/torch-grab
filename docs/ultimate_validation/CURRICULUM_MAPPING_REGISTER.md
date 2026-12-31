# MYRO EDUCATION PLATFORM — KENYAN CBC CURRICULUM MAPPING EVIDENCE REGISTER (GRADES 1–12)

**Audit Date:** 2026-12-01  
**Authoritative Reference Sources Checked:**
- Kenya Institute of Curriculum Development (KICD): [https://kicd.ac.ke](https://kicd.ac.ke) (Regular Curriculum Designs — Lower Primary, Upper Primary, Junior School, Senior School Pathways)
- Kenya National Examinations Council (KNEC): [https://knec.ac.ke](https://knec.ac.ke) (KPSEA / KJSEA Competency-Based Assessment & Performance Levels Framework)

> **Integrity Statement:** This register records only what was directly verified against live Myro code (`curriculum_data.js`, `curriculum_lesson_content.js`, `kicd_quiz_bank.js`, `intelligent_question_engine.js`) and official KICD/KNEC public framework descriptions. Any sub-strand, elective, or specialist subject not yet reviewed line-by-line against official KICD PDF Curriculum Design handbooks by a licensed Kenyan CBC educator is explicitly marked **`NEEDS KICD SPECIALIST REVIEW`** rather than falsely claimed as 100% certified.

---

## 1. Stage-by-Stage Coverage & Verification Summary

| CBC Stage | Grades | Official KICD Core Learning Areas / Pathways | Myro Live Coverage (`curriculum_data.js` + `kicd_quiz_bank.js`) | Verification Status | Notes & Gaps Marked for Review |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Lower Primary** | Grades 1, 2, 3 | Mathematical Activities, English Language Activities, Kiswahili Language Activities (or KSL), Environmental Activities, Hygiene & Nutrition (rationalized into Environmental), Religious Education (CRE/IRE/HRE), Creative Activities | **6 learning areas/grade** (`294` G1, `223` G2, `206` G3 bank Qs + interactive children's lessons & templates) | **ALIGNED (CORE) — SPECIALIST REVIEW RECOMMENDED** | Core 6 rationalized KICD areas covered with interactive primary activities. Indigenous Languages & Kenya Sign Language (KSL) not yet implemented — flagged for phase expansion. |
| **Upper Primary** | Grades 4, 5, 6 | Mathematics, English, Kiswahili / KSL, Science & Technology, Agriculture & Nutrition, Social Studies, Creative Arts, Religious Education (KPSEA at Grade 6) | **8 learning areas/grade** (`267` G4, `267` G5, `46` G6 bank Qs + `31` G6 verified-bank lessons + adaptive templates) | **ALIGNED (CORE) — EXPAND G6 STATIC BANK** | All 8 rationalized Upper Primary areas present + KPSEA prep. Grade 6 static bank (`46` Qs) is smaller than G4/G5 (`267` each) — supplemented by adaptive templates, recommend expanding Grade 6 static bank before large-scale KPSEA prep. |
| **Junior School** | Grades 7, 8, 9 | Mathematics, English, Kiswahili / KSL, Integrated Science, Pre-Technical Studies, Agriculture & Nutrition, Social Studies, Creative Arts & Sports, Religious Education (KJSEA at Grade 9) | **9 learning areas/grade** (`33` G7, `23` G8, `32` G9 bank Qs + `54` verified-bank lessons/grade + adaptive templates) | **ALIGNED (CORE) — EXPAND STATIC BANKS & IRE/HRE** | All 9 rationalized KICD Junior School areas present + KJSEA prep. Religious Education is currently weighted toward CRE; dedicated IRE and HRE question banks marked `NEEDS KICD SPECIALIST REVIEW`. |
| **Senior School — Grade 10** | Grade 10 | Core + 3 Pathways: **STEM**, **Social Sciences**, **Arts & Sports Science** | **12 pathway areas** (`5` STEM, `4` Social Sciences, `3` Arts & Sports; `55` bank Qs; all lessons bank-backed) | **PARTIAL / NEEDS SPECIALIST REVIEW** | Core Grade 10 English/Kiswahili/CSL should be exposed alongside pathway subjects in Grade 10 (currently Grade 11–12 explicitly include Core English, Kiswahili, Math & CSL alongside pathways, while Grade 10 lists pathway subjects directly). |
| **Senior School — Grade 11** | Grade 11 | Core (English, Kiswahili, Core Math, CSL) + **STEM**, **Social Sciences**, **Arts & Sports Science** | **8 STEM, 6 Social Sciences, 5 Arts & Sports areas** (`65` bank Qs; `29` verified-bank lessons; `intelligent_question_engine` UNBLOCKED in DEF-002 fix) | **UNBLOCKED & CORE-ALIGNED — NEEDS KICD PDF LINE-BY-LINE REVIEW** | Previously hard-blocked in `intelligent_question_engine.js` (DEF-002 — now fixed). Technical/vocational electives (Aviation, Wood, Metal, Power Mechanics, Foreign Languages) not yet authored. |
| **Senior School — Grade 12** | Grade 12 | Core (English, Kiswahili, Core Math, CSL) + **STEM**, **Social Sciences**, **Arts & Sports Science** | **8 STEM, 6 Social Sciences, 5 Arts & Sports areas** (`54` bank Qs; `18` verified-bank lessons; `intelligent_question_engine` UNBLOCKED in DEF-002 fix) | **UNBLOCKED & CORE-ALIGNED — NEEDS KICD PDF LINE-BY-LINE REVIEW** | Previously hard-blocked in `intelligent_question_engine.js` (DEF-002 — now fixed). Grade 12 national exit examination blueprint subject to ongoing KICD/KNEC finalization for the pioneer Senior School cohort. |

---

## 2. Automated Content Integrity Audit Results (Post-Fix)

Executed directly against `kicd_quiz_bank.buildUnifiedStaticPool()` and `curriculum_lesson_content.buildStructuredLesson()` across Grades 1–12:

- **Total Unified Static Bank Questions Audited:** `1,576`
- **Duplicate Prompts Within Same Grade:** `0`
- **MCQs With Invalid / Missing Answer Key:** `0`
- **Placeholder / Malformed Tokens (`undefined`, `NaN`, `TODO`, `Lorem`):** `0`
- **Explicit Arithmetic Check Errors:** `0`
- **Total Structured Lessons Across Grades 1–12:** `392` (`138` Grades 1–5 interactive children's lessons + `254` Grades 6–12 structured lessons)
- **Grade 6–12 Lessons Backed by Verified Bank / Curated Conceptual Checks:** `254 / 254` (`100%`)
- **Tautological "Select the Learning Outcome Sentence" Lessons Remaining:** `0` (repaired from `251` prior to DEF-003 fix)
- **Stage / Cross-Subject Leakage in Lesson Knowledge Checks & Worked Examples:** `0`

---

## 3. KNEC Performance Level Mapping Note (Policy Decision Required)

Official KNEC KPSEA/KJSEA reporting (`knec.ac.ke`) defines **4 main categories subdivided into an 8-point achievement scale**:
- `EE1` (90–100%, 8 pts), `EE2` (75–89%, 7 pts)
- `ME1` (58–74%, 6 pts), `ME2` (41–57%, 5 pts)
- `AE1` (31–40%, 4 pts), `AE2` (21–30%, 3 pts)
- `BE1` (11–20%, 2 pts), `BE2` (0–10%, 1 pt)

Myro's classroom formative rubric currently maps percentage scores to the 4 primary labels using internal school formative cutoffs (`EE >= 80%`, `ME >= 65%`, `AE >= 50%`, `BE < 50%`).

- **Status:** `NEEDS HUMAN / ACADEMIC POLICY DECISION` — Confirm with pilot Head Teachers & Kenyan CBC specialists whether classroom marking should retain the 80/65/50 school formative scale or adopt KNEC's 8-sublevel national reporting bands (`EE1`–`BE2`) as a configurable per-school option.
