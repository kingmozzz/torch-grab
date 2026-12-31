# Myro Education Platform — Data Subject Rights Request Procedure

**Document Reference:** MYRO-GOV-DSR-2026-V1  
**Status:** Official Operational Standard  
**Applicable Law:** Kenya Data Protection Act 2019 (Sections 26–29 & 40)  
**Maximum Statutory Resolution Window:** Twenty-one (21) calendar days

---

## 1. Principles & Rights Covered

Under the Kenya Data Protection Act 2019, individuals (or their parents/guardians in the case of children) have statutory rights over their personal information. Myro provides a straightforward, transparent mechanism to honour these requests without undue delay or fee.

The enforceable rights covered include:
1. **Right of Access (Section 26):** Confirmation of processing and access to personal records held.
2. **Right to Rectification (Section 28):** Correction of inaccurate, incomplete, or misleading data.
3. **Right to Erasure (Section 40):** Deletion of records where retention is no longer justified.
4. **Right to Object / Restrict Processing (Section 27):** Restricting specific automated processing or marketing communications.
5. **Right to Data Portability (Section 29):** Receipt of personal learning records in a structured, commonly used machine-readable format.

---

## 2. Request Handling Workflow

```mermaid
flowchart TD
    A["Request Received via privacy@myro.education"] --> B["Step 1: Receipt Logged & Identity Verification"]
    B --> C["Step 2: Determine Controller Status<br>(School vs. Independent)"]
    C -->|School Learner| D["Route to School Headteacher<br>(Controller Instruction Required)"]
    C -->|Independent Learner| E["Execute Directly within Myro Database"]
    D --> F["Step 3: Fulfillment & Technical Extraction"]
    E --> F
    F --> G["Step 4: Secure Delivery to Requester<br>(Within 21 Calendar Days)"]
```

---

## 3. Step-by-Step Procedure

### Step 1: Receipt, Intake & Logging (Day 0 – 2)
- Requests may be submitted by parents, adult learners, or teachers to `privacy@myro.education` or through the platform settings menu.
- Each request is assigned a unique reference: `DSRR-[YEAR]-[ID]`.
- The requester receives an immediate automated acknowledgment outlining the 21-day resolution timeline.

### Step 2: Verification of Identity & Parental Authority (Day 2 – 5)
- Under Section 33 (Children's Data), where a request pertains to a minor under 18 years of age, Myro must verify that the requester is the child's lawful parent or legal guardian.
- Verification is established by:
  - Checking active parent-child link status in the platform database; or
  - Authenticating from the verified parent email address linked to the child's account; or
  - For school-enrolled students, requesting written confirmation from the school administration.

### Step 3: Determining Data Controller Status
- **For School-Enrolled Students:** Because the School is the Data Controller, Myro immediately notifies the School Headteacher. Myro provides the necessary technical extraction or erasure tools upon the Headteacher's formal direction.
- **For Independent Learners:** Myro processes the request directly as Data Controller.

### Step 4: Technical Execution (Day 5 – 15)
- **Access / Portability Requests:** The engineering team extracts all user profile data, question attempt logs, streak records, study sessions, and mistake notebook entries into an encrypted ZIP package containing standard CSV and JSON files.
- **Correction Requests:** Updating names, birthdates, class levels, or contact numbers across all active records.
- **Erasure Requests:** Permanently deleting the target profile from active databases and session registries, pursuant to our Data Retention & Deletion Policy.

### Step 5: Secure Delivery & Closure (Day 15 – 21)
- The completed response is transmitted to the verified parent or user via encrypted download link.
- A written confirmation of completion is issued and archived in the DSRR Compliance Register.

---

## 4. Grounds for Lawful Refusal

Pursuant to Section 27 and 29 of the DPA 2019, Myro may refuse or restrict a request only where:
1. The request is manifestly unfounded, frivolous, or vexatious.
2. Complying would inevitably compromise the privacy or confidential data of another child or user.
3. Retention of the specific record is required by statutory law (e.g., KRA financial transaction audit requirements).

Where a request is refused, Myro must issue a detailed written justification to the requester within 21 days, informing them of their right to appeal to the Office of the Data Protection Commissioner (ODPC).
