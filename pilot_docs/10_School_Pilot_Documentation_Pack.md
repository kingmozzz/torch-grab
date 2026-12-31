# Myro Education — School Pilot Documentation Pack & Due Diligence Register

**Pack Reference:** MYRO-PILOT-PACK-2026-V1  
**Target Recipient:** School Board of Management, Headteachers, and Academic Directors  
**Jurisdiction:** Republic of Kenya  
**Statutory Framework:** Basic Education Act 2013, Kenya Data Protection Act 2019, KICD Curriculum Framework

---

## 1. Documentation Pack Overview

This pack contains the authoritative institutional documents, legal contracts, technical specifications, and training guides provided to Kenyan Junior Secondary Schools participating in the **Myro School Pilot Programme**.

In compliance with our strict corporate governance principles, every document in this pack carries an unambiguous verification status:
- **Verified existing:** Fully implemented, verified, and operational in production.
- **Draft for review:** Prepared, legally formulated, and ready for review and bilateral execution.
- **Application required:** Statutory government filing required; pending official department processing. No fake numbers or forged certificates are used.
- **Missing / Scheduled:** Document identified for subsequent phase development.

---

## 2. Institutional Document Checklist & Due Diligence Status

| # | Document Name | Purpose & Scope | Status | File Location |
| :---: | :--- | :--- | :--- | :--- |
| **01** | **Myro Platform Privacy Notice** | Sets out data processing transparency, children's data safeguards, and parental rights under DPA 2019. | **Draft for review** | `pilot_docs/01_Myro_Privacy_Notice.md` |
| **02** | **School Data Processing Agreement (DPA)** | Bilateral contract under Section 32 of DPA 2019 appointing Myro as Data Processor for school rosters. | **Draft for review** | `pilot_docs/02_School_Data_Processing_Agreement_DPA.md` |
| **03** | **Data Protection & Security Overview** | Technical whitepaper explaining multi-tenant isolation, PBKDF2 hashing, and TLS 1.3 encryption. | **Verified existing** | `pilot_docs/03_Data_Protection_and_Security_Overview.md` |
| **04** | **Data Retention & Deletion Policy** | Authoritative schedule governing active retention, 30-day post-pilot export, and certified cryptographic purge. | **Draft for review** | `pilot_docs/04_Data_Retention_and_Deletion_Policy.md` |
| **05** | **Data Breach Response Procedure** | 5-phase incident protocol adhering to Section 43 (48h school notice, 72h ODPC notice). | **Draft for review** | `pilot_docs/05_Data_Breach_Response_Procedure.md` |
| **06** | **Data Subject Rights Request Procedure** | Operating standard for servicing parental access, rectification, and erasure requests within 21 days. | **Draft for review** | `pilot_docs/06_Data_Subject_Rights_Procedure.md` |
| **07** | **Internal Data Protection Responsibilities** | Internal staff governance, developer production access hygiene, and least-privilege rules. | **Verified existing** | `pilot_docs/07_Internal_Data_Protection_Responsibilities.md` |
| **08** | **Data Protection Impact Assessment (DPIA)** | Risk evaluation template covering minors' academic evaluation and tenant database security. | **Draft for review** | `pilot_docs/08_DPIA_Assessment_Template.md` |
| **09** | **Professional Company Profile** | Factual company prospectus detailing CBC alignment, feature breakdown, and pilot objectives. | **Verified existing** | `pilot_docs/09_Myro_Professional_Company_Profile.md` |
| **10** | **School Pilot Documentation Pack** | This master index and due diligence checklist. | **Verified existing** | `pilot_docs/10_School_Pilot_Documentation_Pack.md` |
| **11** | **School Pilot Responsibility Matrix** | RACI matrix defining roles between School Leadership, Teachers, and Myro Technical Teams. | **Draft for review** | `pilot_docs/11_School_Pilot_Responsibility_Matrix.md` |
| **12** | **Certificate of Incorporation** | Statutory corporate registration via Business Registration Service (BRS) eCitizen. | **Application required** | `data/company_credentials_register.md` |
| **13** | **KRA Company PIN Certificate** | Tax registration with Kenya Revenue Authority on iTax. | **Application required** | `data/company_credentials_register.md` |
| **14** | **ODPC Data Controller / Processor Certificate** | Official registration with Office of the Data Protection Commissioner Kenya. | **Application required** | `data/company_credentials_register.md` |
| **15** | **KICD CBC Question Bank Bank (172 Verified Items)** | Verified CBC questions across Grade 7, 8, 9 spanning 6 core junior secondary learning areas. | **Verified existing** | `questions_bank.js` |
| **16** | **Teacher Assessment & Quiz Builder Engine** | 13 question formats with live editing, rubric grading, and instant score release. | **Verified existing** | `teacher.html`, `server.js` |
| **17** | **Headteacher Oversight Console** | Real-time faculty connection, class rosters, attendance analytics, and student counts. | **Verified existing** | `admin.html`, `server.js` |
| **18** | **Parent Live Dashboard & Linking Architecture** | Real-time synchronization of study minutes, verified accuracy, streaks, and subject mastery. | **Verified existing** | `parent.html`, `server.js` |

---

## 3. Recommended Onboarding Roadmap for Schools

```mermaid
sequenceDiagram
    autonumber
    participant School as School Board / Headteacher
    participant Myro as Myro Operations Team
    participant Teachers as Classroom Teachers
    participant Parents as Parents & Guardians

    School->>Myro: Express Pilot Interest & Nominate Pilot Grade
    Myro->>School: Deliver Pilot Documentation Pack & Review DPA
    School->>Myro: Execute School Pilot DPA (MYRO-DPA-2026)
    Myro->>School: Provision Dedicated Institutional School Tenant (schoolId)
    School->>Myro: Share Class Rosters / Headteacher Generates Staff Codes
    Myro->>Teachers: Conduct 90-Minute Hands-On Quiz Authoring Workshop
    Teachers->>Teachers: Create & Schedule 1st Diagnostic Quiz
    Teachers->>Parents: Share Student Portal Onboarding Letters & Linking Codes
    Parents->>Myro: Connect to Children via Parent Portal
    Note over School,Parents: Term-Long Continuous Diagnostic Assessment & Progress Tracking
```
