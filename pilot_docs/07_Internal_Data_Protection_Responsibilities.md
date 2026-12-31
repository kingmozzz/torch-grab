# Myro Education Platform — Internal Data Protection Responsibilities

**Document Reference:** MYRO-GOV-IDP-2026-V1  
**Status:** Official Internal Standard  
**Applicability:** All Myro Software Engineers, Product Managers, Customer Support Agents, and Executive Officers  
**Mandate:** Kenya Data Protection Act 2019

---

## 1. Core Operating Principles for All Staff

Every individual working on or contributing to the Myro Education Platform bears a direct legal and ethical responsibility to safeguard user data, particularly the academic records of Kenyan children.

All personnel must adhere to four non-negotiable rules:
1. **Never view student records without legitimate operational justification.**
2. **Never export, download, or copy production student data to personal laptops, USB drives, or external cloud storage.**
3. **Never deploy changes that bypass multi-tenant school isolation or parent linking security checks.**
4. **Immediately report any suspected security flaw, unintended data leak, or compromised credential to the Data Protection Officer.**

---

## 2. Roles & Governance Responsibility Matrix

| Role | Key Data Protection Responsibilities | Designated Lead |
| :--- | :--- | :--- |
| **Data Protection Officer (DPO)** | - Oversees compliance with Kenya DPA 2019 and ODPC guidelines.<br>- Serves as primary statutory contact for the ODPC and participating school boards.<br>- Conducts Data Protection Impact Assessments (DPIAs) on new platform features.<br>- Audits data breach response drills and DSRR fulfillments. | Head of Legal & Compliance (`dpo@myro.education`) |
| **Chief Technology Officer (CTO) & Lead Engineers** | - Architect and maintain tenant database isolation and RBAC controls.<br>- Ensure TLS 1.3 encryption, PBKDF2 credential salting, and secure session management.<br>- Implement automated backup regimes and verified data destruction scripts.<br>- Manage vulnerability scanning and penetration test remediation. | Chief Technology Officer (`security@myro.education`) |
| **Customer Support & School Success Leads** | - Assist teachers, headteachers, and parents with account onboarding.<br>- Validate caller identity before providing password reset or linking assistance.<br>- Route formal DSRR and erasure requests directly to the DPO.<br>- Ensure no student grades or parent credentials are communicated via unencrypted SMS or public channels. | School Operations Lead (`support@myro.education`) |
| **Curriculum & Content Developers** | - Author and verify KICD CBC question bank items, rubrics, and explanations.<br>- Ensure educational content contains zero inappropriate, offensive, or biased material.<br>- Verify question grading criteria before publishing to production banks. | Curriculum & Assessment Director |

---

## 3. Engineering & Production Access Hygiene

1. **Development & Staging Environments:** Software engineers must use synthetic seed data, automated test fixtures, or strictly anonymized mock records during local and staging development. Production databases containing real student names or school records must **NEVER** be duplicated into local testing environments.
2. **Production Access Controls:** Access to production servers and persistent databases is restricted to authorized senior infrastructure leads via multi-factor authentication (MFA) and SSH keypairs. All administrative shell sessions are logged.
3. **Third-Party Integrations:** No third-party analytics script, commercial pixel, or external API may be added to pupil-facing interfaces without prior formal privacy and DPIA clearance by the DPO.
4. **Code Review Gate:** Every pull request and codebase modification touching authentication, database schema, or tenant routing requires a mandatory security checklist sign-off.
