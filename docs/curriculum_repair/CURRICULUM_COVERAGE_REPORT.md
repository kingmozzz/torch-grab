# MYRO EDUCATION PLATFORM — AUTHORITATIVE KENYAN CBC/CBE CURRICULUM COVERAGE REPORT (GRADES 1–12)

**Generated:** 2026-12-02  
**Configuration Version:** `KICD-CBE-2026.2` (`kenyan_curriculum_config.js` / `GET /api/curriculum/coverage`)  
**Primary Official References:**
- KICD Regular Curriculum Designs: https://kicd.ac.ke/cbc-materials/curriculum-designs/
- KICD Senior School Designs (Grades 10–12): https://kicd.ac.ke/cbc-materials/curriculum-designs/senior-school-designs/
- Kenya Ministry of Education Senior School Selection Portal: https://selection.education.go.ke/

> **Honesty Principle (Phase 4):** A curriculum subject is never claimed as having deep question banks merely because it exists in the official KICD/MoE catalog. Every grade and subject explicitly records its actual verified counts and distinguishes curated lessons+bank coverage from catalog-registered expanding electives.

---

## 1. Grade-by-Grade Verified Coverage Matrix (Grades 1–12)

| Grade ID | Grade | Education Level | Pathway Required | Verified Engine Subjects | Strands | Sub-Strands | Learning Outcomes | Verified Static Bank Questions | Verification Status |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| `grade_1` | **Grade 1** | Lower Primary | No | 6 | 12 | 26 | 26 | **294** | Core verified — KICD specialist review recommended |
| `grade_2` | **Grade 2** | Lower Primary | No | 6 | 11 | 24 | 24 | **223** | Core verified — KICD specialist review recommended |
| `grade_3` | **Grade 3** | Lower Primary | No | 6 | 11 | 24 | 24 | **206** | Core verified — KICD specialist review recommended |
| `grade_4` | **Grade 4** | Upper Primary | No | 8 | 14 | 32 | 32 | **267** | Core verified — KICD specialist review recommended |
| `grade_5` | **Grade 5** | Upper Primary | No | 8 | 15 | 32 | 32 | **267** | Core verified — KICD specialist review recommended |
| `grade_6` | **Grade 6** | Upper Primary (KPSEA) | No | 8 | 15 | 31 | 31 | **57** *(+ procedural)* | Core verified — expand static KPSEA items |
| `grade_7` | **Grade 7** | Junior School | No | 9 | 29 | 54 | 54 | **43** *(+ procedural)* | Core verified — expand static & IRE/HRE banks |
| `grade_8` | **Grade 8** | Junior School | No | 9 | 29 | 54 | 54 | **35** *(+ procedural)* | Core verified — expand static & IRE/HRE banks |
| `grade_9` | **Grade 9** | Junior School (KJSEA) | No | 9 | 29 | 54 | 54 | **41** *(+ procedural)* | Core verified — expand static KJSEA & IRE/HRE banks |
| `grade_10` | **Grade 10** | Senior School | **Yes** | 15 *(Core + 3 Pathways)* | 21 | 32 | 32 | **66** *(+ procedural)* | Core & 3 pathways verified — specialist review needed |
| `grade_11` | **Grade 11** | Senior School | **Yes** | 11 *(Core + 3 Pathways)* | 18 | 35 | 35 | **65** *(+ procedural)* | Core & 3 pathways verified — specialist review needed |
| `grade_12` | **Grade 12** | Senior School (Exit) | **Yes** | 11 *(Core + 3 Pathways)* | 12 | 23 | 23 | **54** *(+ procedural)* | Core & 3 pathways verified — specialist review needed |
| **TOTAL** | **Grades 1–12** | **All 4 Levels** | G10–12 | **106 grade-area mappings** | **216** | **421** | **421** | **1,629** *(incl. 11 PP1/PP2)* | `0` invalid keys, `0` placeholders, `262/262` G6–12 non-tautological lessons |

---

## 2. Senior School Official Pathway, Track & Subject Catalogue (`kenyan_curriculum_config.js`)

- **Official Subject Load:** 4 Compulsory Core Subjects (`English`, `Kiswahili / KSL`, `Core or Essential Mathematics`, `Community Service Learning (CSL)`) + 3 Elective Pathway Subjects = **7 Examinable Subjects**.
- **Pathways:** `3` (**STEM**, **Social Sciences**, **Arts & Sports Science**).
- **Official Tracks:** `10`:
  - **STEM (`4` tracks):** Pure Sciences, Applied Sciences, Technical Studies, Careers and Technology Studies.
  - **Social Sciences (`2` tracks):** Languages and Literature, Humanities and Business Studies.
  - **Arts & Sports Science (`4` tracks):** Arts (Integrated), Visual Arts, Performing Arts, Sports Science.
- **Total Verified Official Senior School Catalogue Subjects:** **`40`**:
  - **`17` subjects** currently carry **`curated_lessons_and_bank`** (structured lessons, strands, learning outcomes, and verified questions across Grades 10–12): English, Kiswahili, CSL, Core/Essential/Advanced Mathematics, Biology, Chemistry, Physics, Computer Studies, History & Citizenship, Geography, Business Studies, Economics & Entrepreneurship, Fine Arts, Music & Dance, Sports & Recreation.
  - **`23` subjects** are honestly marked **`catalog_verified_bank_expanding`** (officially registered in KICD/MoE catalog & valid for classroom/pathway planning, with dedicated question banks & deep lesson modules flagged for licensed Kenyan specialist authoring): General Science, Agriculture (Senior), Home Science, Aviation Technology, Building & Construction, Electrical Technology, Metalwork, Power Mechanics, Wood Technology, Marine & Fisheries Technology, Media Technology, Literature in English, Fasihi ya Kiswahili, Indigenous Languages, KSL Advanced, Arabic, French, German, Mandarin Chinese, Senior CRE/IRE/HRE, Theatre & Film.
- **Reference Subject Combinations (`14`):** Clearly distinguish general KICD/MoE pathway combinations from individual school offerings via explicit `schoolAvailabilityNote` disclaimers.
