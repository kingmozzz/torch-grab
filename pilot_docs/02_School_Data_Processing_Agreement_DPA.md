# School Data Processing Agreement (DPA)

**Document Reference:** MYRO-LEG-DPA-2026-V1  
**Status:** Draft for Review (School Pilot Agreement)  
**Applicable Law:** Kenya Data Protection Act, 2019 (Act No. 24 of 2019)  
**Standard Framework:** Section 32 (Contracts between Data Controllers and Data Processors)

---

**BETWEEN:**

1. **THE PARTICIPATING EDUCATIONAL INSTITUTION** (hereinafter referred to as the **"School"** or the **"Data Controller"**), having its registered campus address in the Republic of Kenya; and
2. **MYRO EDUCATION LIMITED** (or its operating entity prior to formal incorporation represented by its authorised executive; hereinafter referred to as **"Myro"** or the **"Data Processor"**).

The School and Myro are individually referred to as a **"Party"** and collectively as the **"Parties"**.

---

## 1. Context & Purpose of the Agreement

1.1. The School has engaged Myro to provide interactive digital learning, competency-based curriculum assessments, homework administration, and academic tracking tools (the "Services") to its teaching staff and enrolled students during the Myro School Pilot Programme.  
1.2. In providing the Services, Myro will process Personal Data relating to pupils, parents, teachers, and school administrators on behalf of the School.  
1.3. Pursuant to **Section 32 of the Kenya Data Protection Act 2019**, a Data Controller who engages a Data Processor must do so through a written contract ensuring that the processor implements appropriate technical and organisational measures to protect such data.  
1.4. This Agreement sets out the binding obligations of both Parties regarding data protection and security.

---

## 2. Definitions & Interpretation

- **"Child"** means an individual who has not attained the age of eighteen (18) years, as defined under Section 2 of the DPA 2019.
- **"Data Protection Legislation"** means the Kenya Data Protection Act 2019, the Data Protection (General) Regulations 2021, the Data Protection (Registration of Data Controllers and Data Processors) Regulations 2021, and any statutory amendments thereto.
- **"Personal Data"** has the meaning ascribed to it in Section 2 of the DPA 2019.
- **"Personal Data Breach"** means a breach of security leading to the accidental or unlawful destruction, loss, alteration, unauthorised disclosure of, or access to, personal data transmitted, stored, or otherwise processed.
- **"Sub-processor"** means any third party appointed by or on behalf of Myro to process Personal Data in connection with the Services.

---

## 3. Scope, Nature and Instructions for Processing

3.1. **Role of the Parties:** The School acknowledges that it is the **Data Controller** in respect of all institutional student and faculty personal data. Myro acknowledges that it is the **Data Processor** acting solely upon documented instructions from the School.  
3.2. **Documented Instructions:** Myro shall process Personal Data exclusively in accordance with the documented instructions of the School, including with respect to data retention, class rosters, assessment visibility, and data purging, unless required to do otherwise by Kenyan statutory law.  
3.3. **Categories of Data Subjects:** Enrolled school learners (Grade 7, Grade 8, Grade 9 Junior Secondary), classroom teachers, and headteachers.  
3.4. **Categories of Personal Data:** Student identifiers (name, admission number, class stream), quiz attempts, assignment submissions, performance grades, teacher remarks, attendance summaries, and active study session logs.  
3.5. **Prohibition on Commercial Profiling:** Myro is strictly prohibited from using student Personal Data for targeted behavioural advertising, psychological profiling, commercial monetization, or sale to third parties.

---

## 4. Obligations of Myro (Data Processor)

Pursuant to Section 32(2) and Section 41 of the DPA 2019, Myro warrants, covenants, and agrees to:
4.1. **Staff Confidentiality:** Ensure that all software engineers, support technicians, and employees authorized to process Personal Data have committed themselves to strict statutory confidentiality agreements.  
4.2. **Technical & Organisational Measures (TOMs):** Implement and maintain robust security safeguards, including:
   - Modern Transport Layer Security (TLS 1.3) encryption for all client-server communications.
   - Cryptographic salting and PBKDF2 hashing for all user authentication credentials.
   - Strict tenant isolation separating participating pilot schools to prevent cross-school data leakage.
   - Role-Based Access Control (RBAC) ensuring students cannot access educator marking portals, and parents cannot access unlinked learners.
   - Immutable append-only audit ledgers for academic XP, marks releases, and administrative security events.  
4.3. **Sub-processors:** Not engage any sub-processor without prior general written authorisation of the School. Myro shall ensure that each sub-processor is bound by contractual terms offering at least the same level of data protection as this Agreement.  
4.4. **Assisting the Data Controller:** Provide reasonable technical assistance to the School to enable it to respond to requests from parents or data subjects exercising their rights under Sections 26–29 of the DPA 2019 (access, correction, erasure, objection).  
4.5. **Data Protection Impact Assessment:** Provide the School with necessary technical information should the School conduct a Data Protection Impact Assessment (DPIA) under Section 31 of the DPA 2019.

---

## 5. Personal Data Breach Notification

5.1. Pursuant to **Section 43 of the DPA 2019**, Myro shall notify the School in writing without undue delay, and in any event within **forty-eight (48) hours**, upon becoming aware of any confirmed or suspected Personal Data Breach affecting School data.  
5.2. The notification shall include:
   - A description of the nature of the breach, including the categories and approximate number of learners and records affected;
   - The name and contact details of Myro's Data Protection Officer;
   - The likely consequences and potential risks of the breach;
   - The immediate remedial measures taken or planned to mitigate potential adverse effects.  
5.3. Myro shall cooperate fully with the School in investigating the incident and preparing mandatory notifications to the Office of the Data Protection Commissioner (ODPC) and affected parents, where required under Section 43(1) of the Act.

---

## 6. End of Pilot: Data Export, Return and Deletion

6.1. **Export Window:** Upon termination or expiration of the School Pilot Programme, the School shall have a **thirty (30) calendar day export window** during which the School Administrator may export all school assignments, student performance data, attendance records, and grade summaries in standard machine-readable formats (JSON, CSV, or PDF).  
6.2. **Certified Destruction:** Upon written instruction from the School, or upon expiration of the export window, Myro shall securely and permanently delete or anonymise all copies of the School's Personal Data from its production databases, backups, and staging servers, unless Kenyan law requires statutory retention.  
6.3. **Written Certification:** Upon request, Myro shall provide the School's Headteacher with a written Certificate of Data Disposal confirming that all institutional records have been destroyed.

---

## 7. Audit and Verification Rights

7.1. Upon thirty (30) days' prior written notice, the School shall have the right to review Myro's compliance with this Agreement through independent security documentation reviews, SOC2/ISO self-assessments, or verified third-party audit reports provided by Myro.  
7.2. Any audit shall be conducted during normal business hours without disrupting ongoing software operations or compromising other tenants' confidential data.

---

## 8. Governing Law & Dispute Resolution

8.1. This Agreement shall be governed by, and construed in accordance with, the laws of the **Republic of Kenya**.  
8.2. Any dispute arising out of or in connection with this Agreement shall first be resolved through good-faith negotiations between the School Headteacher and Myro Executive Leadership within twenty-one (21) days.  
8.3. Failing amicable settlement, either Party may refer the dispute to the **Office of the Data Protection Commissioner (ODPC)** or to the competent courts of Kenya located in Nairobi.

---

## 9. Signatures and Execution

**IN WITNESS WHEREOF**, the Parties hereto have caused this Data Processing Agreement to be executed by their duly authorised representatives as of the date written below:

```
FOR AND ON BEHALF OF THE SCHOOL:

Signature:  _________________________________________
Name:       _________________________________________
Title:      Headteacher / Board of Management Chair
School:     _________________________________________
Date:       _________________________________________


FOR AND ON BEHALF OF MYRO EDUCATION:

Signature:  _________________________________________
Name:       _________________________________________
Title:      Managing Director / Founder
Entity:     Myro Education Limited (in formation)
Date:       _________________________________________
```
