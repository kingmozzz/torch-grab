# Myro Education Platform — Data Breach Response Procedure

**Document Reference:** MYRO-SEC-BRP-2026-V1  
**Status:** Official Operational Standard (Pilot Launch)  
**Applicable Law:** Kenya Data Protection Act 2019 (Section 43 — Notification of Personal Data Breaches)  
**Authority:** Office of the Data Protection Commissioner (ODPC) Kenya

---

## 1. Overview & Statutory Requirements

Pursuant to **Section 43(1) of the Kenya Data Protection Act 2019**, where a personal data breach has occurred and there is a real risk of harm to the data subjects:
- The **Data Processor** must notify the Data Controller **without undue delay** upon becoming aware of the breach.
- The **Data Controller** must notify the **Data Protection Commissioner (ODPC)** within **seventy-two (72) hours** of becoming aware of the breach.
- Where the breach is likely to result in a high risk to the rights and freedoms of data subjects (particularly children), the data subjects or their legal guardians must be notified directly.

This document establishes Myro's immediate 5-phase incident response plan.

---

## 2. Breach Response Timeline (The 72-Hour Clock)

```mermaid
flowchart LR
    A["T+0 to T+2 Hours<br>Detection & Triage"] --> B["T+2 to T+12 Hours<br>Containment & Isolation"]
    B --> C["T+12 to T+24 Hours<br>Forensic Assessment"]
    C --> D["T+24 to T+48 Hours<br>School Controller Notification"]
    D --> E["T+48 to T+72 Hours<br>ODPC Statutory Notification"]
```

---

## 3. Five-Phase Incident Response Procedure

### Phase 1: Detection, Identification and Escalation (Hours 0 – 2)
- Any suspected security anomaly (unauthorized database access, credential stuffing spike, session hijacking alert, abnormal API traffic) is escalated immediately to the **Incident Response Team (IRT)** led by the Chief Technology Officer and the Data Protection Officer (DPO).
- An incident ticket is opened: `INC-BREACH-[TIMESTAMP]`.
- All operational logs, server traces, and network snapshots are frozen for forensic integrity.

### Phase 2: Containment and Immediate Eradication (Hours 2 – 12)
- Immediate containment steps are executed:
  1. Revocation of compromised session tokens and administrator API keys.
  2. IP blocking of offending addresses via edge firewall rules.
  3. Temporary isolation of affected database segments or microservices.
  4. Password reset enforcement for affected accounts where credentials may be exposed.
- Patching the underlying security flaw or configuration error that permitted the breach.

### Phase 3: Forensic Risk Assessment & Impact Analysis (Hours 12 – 24)
- The IRT determines:
  - Exact categories of data exposed (e.g., student names, admission numbers, parent emails, assessment scores).
  - Number of individuals and specific schools affected.
  - Risk assessment: Evaluates whether financial, physical, reputational, or psychological harm could result to minors or families.
  - Confirm whether encrypted backups or plaintext records were compromised.

### Phase 4: Data Controller (School) Notification (Hours 24 – 48)
- Pursuant to Section 43, Myro issues a formal written **Incident Alert Notice** to the Headteacher and Board of Management of each affected school.
- The notice details:
  1. Nature and timing of the incident.
  2. Exact student/staff accounts affected within their school tenant.
  3. Measures already executed to contain the incident.
  4. Recommended steps for the school (e.g., student password updates).
  5. Direct 24/7 technical point of contact at Myro.

### Phase 5: Statutory ODPC Notification & Corrective Remediation (Hours 48 – 72)
- If Myro acts as Data Controller (independent learners) or upon instruction from participating schools, a formal **ODPC Breach Notification Form** is lodged at `complaints@odpc.go.ke` within 72 hours.
- Direct notification to affected parents and guardians in clear, plain language detailing protective steps.
- Implementation of permanent code hardening, post-incident review, and independent security re-testing.

---

## 4. Emergency Contacts for Security Breaches

- **Emergency Incident Hotline:** `+254 (0) 700 000 000` (Dedicated Technical Lead)
- **Security Engineering Team:** `security@myro.education`
- **Data Protection Officer:** `dpo@myro.education`
- **Supervisory Authority:** Office of the Data Protection Commissioner (ODPC) Kenya
  - Email: `complaints@odpc.go.ke` / `info@odpc.go.ke`
  - Tel: `+254 (0) 110 096 877`
