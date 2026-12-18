# Intelligent Department Routing & Escalation Research

## 1. Existing Grievance Portals Studied

| Portal | Governing Body | Routing Mechanism | Resolution Target | Appeal / Escalation |
| :--- | :--- | :--- | :--- | :--- |
| **CPGRAMS** (`pgportal.gov.in`) | DARPG, Govt of India | Central Ministry/Department or State/UT selection + Nodal Grievance Officers + AI IGMS assistance | **21 days** standard target (reduced from 30 days) | Appeal within 30 days of closure if rated "Poor" |
| **Jansunwai – Samadhan (IGRS UP)** (`jansunwai.up.nic.in`) | Lok Shikayat Vibhag, Govt of UP | District / Department / Tehsil / ULB mapping by Collectorate & departmental nodal officers | **15 days** typical primary state action guideline | Citizen reminders & feedback-triggered review |
| **Swachhata-MoHUA / e-NagarSeva UP** | MoHUA / Directorate of Urban Local Bodies, UP | Geotagged ward mapping to ULB Sanitary Inspector / Ward Engineer | Category-specific municipal SLA | Escalation to Health Officer / Municipal Commissioner |

---

## 2. JanSamasya Routing Architecture

### 2.1 Routing Inputs
When a complaint is submitted, the Routing Engine evaluates:
1. **State** & **District**
2. **Area Type** (`URBAN` vs `RURAL`)
3. **Local Body / Authority** (ULB or Block / Gram Panchayat)
4. **Ward / Village** (optional granular override)
5. **Issue Category & Subcategory**
6. **Declared / Observed Infrastructure Ownership** (e.g., `MUNICIPAL`, `PWD_STATE`, `NHAI`, `PANCHAYAT`, `DISCOM`, `JAL_NIGAM`, `UNKNOWN`)

### 2.2 Sample Verified Routing Matrix (Uttar Pradesh / Meerut Pilot)

| Issue Category | Area Type | Ownership Signal | Routed Authority / Department | Confidence | Source Basis |
| :--- | :--- | :--- | :--- | :---: | :--- |
| **Garbage / Solid Waste** | URBAN | Municipal / Default | Municipal Health & Sanitation Dept (e.g., Nagar Nigam Meerut Health Dept) | **HIGH** | meerutnagarnigam.com / SBM-U |
| **Garbage / Solid Waste** | RURAL | Default | Gram Panchayat / Panchayati Raj Dept UP | **HIGH** | panchayatiraj.up.nic.in |
| **Road Damage / Potholes** | URBAN | Municipal Street | Municipal Engineering / Construction Dept | **HIGH** | meerutnagarnigam.com |
| **Road Damage / Potholes** | URBAN/RURAL | National Highway | National Highways Authority of India (NHAI) | **HIGH** | nhai.gov.in |
| **Road Damage / Potholes** | URBAN/RURAL | State Highway / MDR / ODR | UP Public Works Department (UP PWD) | **HIGH** | uppwd.gov.in |
| **Road Damage / Potholes** | URBAN/RURAL | `UNKNOWN` | District / Local Admin Verification Queue | **LOW** | Ownership ambiguity policy |
| **Streetlight Outage** | URBAN | Municipal Streetlight | Municipal Street Light Dept | **HIGH** | meerutnagarnigam.com |
| **Streetlight Outage** | RURAL | Village Solar / GP Light | Gram Panchayat (or PVVNL if pole/feeder fault) | **MEDIUM** | Requires pole/asset confirmation |
| **Water Supply / Leakage** | URBAN | Municipal Piped Water | Municipal Water Works (*Jal Kal*) / UP Jal Nigam | **HIGH** | meerutnagarnigam.com |
| **Water Supply / Leakage** | RURAL | Handpump / Piped Scheme | UP Jal Nigam (Rural) / Gram Panchayat | **MEDIUM** | upjn.co.in |
| **Electricity / Transformer** | URBAN/RURAL | Power Grid / Feeder | PVVNL (Paschimanchal Vidyut Vitran Nigam Ltd.) | **HIGH** | pvvnl.org |
| **Sewerage / Drainage** | URBAN | Municipal Drain / Sewer | Municipal Sanitation / Jal Nigam | **MEDIUM** | meerutnagarnigam.com |
| **Public Health / Clinic** | URBAN/RURAL | Govt Hospital / PHC / CHC | Dept. of Medical Health & Family Welfare, UP | **HIGH** | up-health.in |
| **School Infrastructure** | URBAN/RURAL | Govt School | UP Basic / Secondary Education Dept | **HIGH** | State Education Dept |
| **Parks / Fallen Trees** | URBAN | Municipal Park / Roadside | Municipal Garden / Horticulture Dept | **HIGH** | meerutnagarnigam.com |

### 2.3 Confidence Levels & Safe Fallback Policy
- **`HIGH`:** Verified rule matching exact Jurisdiction + Area Type + Category (+ Ownership where required). Automatically sets status to `Assigned` (if an active officer/desk is mapped) or `Under Review` within that department.
- **`MEDIUM`:** Likely department identified, but asset ownership or sub-jurisdiction needs confirmation (e.g., Water Works vs. Jal Nigam, or GP vs. PVVNL). Routes provisionally with a `needsOwnershipConfirmation` flag visible to the Local Administrator.
- **`LOW`:** Insufficient rule coverage, unverified rule, or `UNKNOWN` infrastructure ownership on ambiguous categories (e.g., major road damage without road owner). **Never** guesses an unrelated department; sets status to **`Department Verification Required`** and places the complaint in the **Local Administrator Routing Verification Queue**.

---

## 3. Configurable Escalation Policy

JanSamasya explicitly distinguishes:
- **`targetHours` / `targetDays` (Internal Project Target):** Configurable per Department + Category + Jurisdiction (e.g., 48 hours for urgent Sanitation/Water/Power outage, 7 days for Streetlight, 15 days aligning with UP IGRS primary disposal norms, 21 days aligning with CPGRAMS).
- **`statutoryBasis` (Legal/Charter Reference):** Optional field noting whether a deadline comes from an official citizen charter or is an internal platform SLA target (`isInternalTarget: true`).

When a complaint passes its `dueAt` timestamp without reaching `Resolved` or `Rejected`:
1. Automated background escalation job marks `isOverdue = true` and creates an `Escalation` record.
2. Notifies the assigned `DEPARTMENT_OFFICER` and the jurisdiction's `LOCAL_ADMIN`.
3. Updates status to `Escalated` (if configured or past escalation threshold) and records an immutable `ComplaintUpdate` + `AuditLog` entry.
