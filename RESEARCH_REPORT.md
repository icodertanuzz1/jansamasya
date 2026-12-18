# JanSamasya – Research Report (Phase 0)

> **Project:** JanSamasya – India's Intelligent Civic Grievance Reporting and Accountability Platform  
> **Tagline:** Your Voice. Your Location. Your Accountability.  
> **Pilot Focus:** Uttar Pradesh (State LGD Code `09`), specifically Meerut District  
> **Research Date:** 2026-12-18  

---

## 1. Executive Summary

JanSamasya is designed to bridge the gap between citizens and India's multi-tiered public administration by combining:
1. **Standardized Administrative Geography** aligned with the **Local Government Directory (LGD)** maintained by the Ministry of Panchayati Raj (MoPR), Government of India.
2. **Jurisdiction-Aware Department Routing** that distinguishes **Urban** (Municipal Corporations / Nagar Nigam, Municipal Councils / Nagar Palika Parishad, Nagar Panchayats, Wards) from **Rural** (Tehsils / Sub-Districts, Development Blocks, Gram Panchayats, Villages) and explicitly handles uncertain asset ownership (such as National Highways vs. State PWD roads vs. Municipal roads) via confidence scoring and local administrator verification.
3. **Configurable Escalation & Accountability** informed by existing Indian grievance frameworks—specifically **CPGRAMS** (21-day national target under DARPG) and **Uttar Pradesh Jansunwai – Samadhan / IGRS** (typically 15-day state-level primary action guidelines)—while clearly separating internal platform SLA targets from statutory or departmental citizen-charter deadlines.

---

## 2. Key Findings from Official Sources

### 2.1 National Administrative Standardization (LGD)
- **Source:** Local Government Directory (`https://lgdirectory.gov.in/`), Ministry of Panchayati Raj under the e-Panchayat Mission Mode Project.
- **Finding:** India's 28 States and 8 Union Territories have standardized numeric LGD codes (e.g., `09` for Uttar Pradesh). Every district, sub-district (tehsil/taluk/mandal), development block, Gram Panchayat, village, Urban Local Body (ULB), and ward receives a unique LGD identifier so e-governance applications remain interoperable.
- **Architectural Implication:** JanSamasya must never hardcode geographical hierarchies in the frontend or assume all states share identical sub-district/block structures. All administrative units must be stored in MongoDB collections keyed by official `lgdCode`, populated via an auditable LGD data-import pipeline (CSV/XLSX/JSON) with duplicate detection, parent-relationship validation, and dataset version tracking.

### 2.2 Urban vs. Rural Governance Split
- **Urban India:** Governed under the 74th Constitutional Amendment framework via Urban Local Bodies (Municipal Corporations / *Nagar Nigam*, Municipal Councils / *Nagar Palika Parishad*, and *Nagar Panchayats*), subdivided into **Wards** and localities. In Uttar Pradesh, urban civic services and grievances are additionally supported by **e-NagarSeva UP** (`https://e-nagarsewaup.gov.in/`) and MoHUA's **Swachhata / SBM-Urban** portal (`https://mohua.gov.in/`, `https://sbmurban.org/`, helpline `1969`).
- **Rural India:** Governed under the 73rd Constitutional Amendment three-tier Panchayati Raj system (Zilla Parishad / District Panchayat, Block Panchayat / Panchayat Samiti, and Gram Panchayat) tracked via **eGramSwaraj** (`https://egramswaraj.gov.in/`) and **MoPR** (`https://panchayat.gov.in/`), alongside revenue sub-divisions (Tehsils).
- **Architectural Implication:** When a citizen selects a District, JanSamasya branches cleanly into **Urban** (`UrbanLocalBody -> Ward -> Locality`) or **Rural** (`SubDistrict/Tehsil -> Block -> GramPanchayat -> Village -> Habitation`) while keeping the relationship schema flexible enough to reflect source datasets.

### 2.3 Pilot Jurisdiction: Uttar Pradesh & Meerut District
From the official district portal (`https://meerut.nic.in/`) and Meerut Nagar Nigam (`https://www.meerutnagarnigam.com/`):
- **State:** Uttar Pradesh (`LGD Code: 09`).
- **District:** Meerut (Census 2011 code `138`; LGD district reference `169` — verified against live LGD import when bulk CSV is loaded).
- **Rural Setup in Meerut:** 3 Tehsils (**Meerut**, **Mawana**, **Sardhana**), 12 Development Blocks (**Meerut, Jaani, Kharkhoda, Machra, Rajpura, Rohta, Mawana, Hastinapur, Parikshitgarh, Sardhana, Daurala, Saroorpur** — note that Machra spans administrative listings across tehsil summaries on `meerut.nic.in` and must be mapped accurately per LGD parent linkages), and 662 villages across Gram Panchayats.
- **Urban Local Bodies in Meerut:**
  - *Municipal Corporation:* **Nagar Nigam Meerut** (90 wards).
  - *Nagar Palika Parishads:* **Sardhana**, **Mawana**.
  - *Nagar Panchayats:* **Karnawal, Parikshitgarh, Lawad, Hastinapur, Siwal Khas, Behsuma** (plus other notified town panchayats in official LGD exports such as Kithore and Phalauda).

### 2.4 Existing Grievance Systems & Benchmarks
1. **CPGRAMS (`https://pgportal.gov.in/`):** Managed by DARPG, Ministry of Personnel, Public Grievances and Pensions. Covers Central Ministries/Departments and State/UT interfaces, tracks grievances with a unique registration ID, supports appeals within 30 days of closure on "Poor" ratings, and uses a standard 21-day target resolution window. Excludes RTI, sub-judice court cases, religious disputes, and active service matters.
2. **Jansunwai – Samadhan / IGRS UP (`https://jansunwai.up.nic.in/`):** Uttar Pradesh's integrated grievance portal under the Chief Minister's Office / Lok Shikayat Vibhag. Routes citizen complaints to district collectors, municipal corporations, development authorities (e.g., Meerut Development Authority), PWD, Jal Nigam, and power discoms (e.g., PVVNL). Uses a 14-digit reference number, reminder triggers, and citizen feedback closure review (typically 15-day state disposal guideline).
3. **e-NagarSeva UP (`https://e-nagarsewaup.gov.in/`) & Swachhata-MoHUA:** Dedicated municipal workflows mapping ward-level sanitation, streetlights, and water works to municipal sanitary inspectors and engineers.

---

## 3. Identified Limitations & Verification Policy

- **Portal CAPTCHA / Interactive Query Gates:** Bulk downloads on `lgdirectory.gov.in` require interactive form selection and CAPTCHA verification; therefore, JanSamasya cannot scrape LGD automatically. Instead, the platform implements a **Super Admin LGD Import Engine** accepting official CSV/XLSX/JSON files downloaded legitimately by administrators, with schema validation and version logs.
- **Asset Ownership Ambiguity:** GPS coordinates alone cannot determine whether a road belongs to NHAI (National Highway), UP PWD (State Highway / MDR / ODR), Meerut Nagar Nigam (municipal road), Meerut Development Authority (colony/sector road), or a Gram Panchayat. JanSamasya addresses this through **routing confidence levels (`HIGH`, `MEDIUM`, `LOW`)** and a mandatory **Local Administrator Routing Verification Queue** for low-confidence or disputed cases.
- **No Fabricated Records:** Only officially published source metadata, verified portals, and confirmed administrative units are marked `verified`. Any pilot sample wards/villages/departments not yet backed by a fresh LGD CSV import are tagged with explicit verification metadata (`verified` vs. `pending_lgd_import` / `pilot_seed`) in the database and UI.

---

## 4. Deliverables Produced in Phase 0

1. [RESEARCH_REPORT.md](file:///c:/Users/tanuj/OneDrive/Desktop/Jansamasya/RESEARCH_REPORT.md) – Overall synthesis and engineering implications.
2. [OFFICIAL_DATA_SOURCES.md](file:///c:/Users/tanuj/OneDrive/Desktop/Jansamasya/OFFICIAL_DATA_SOURCES.md) – Catalog of official portals, datasets, formats, licenses (GODL-India), and verification status.
3. [GOVERNMENT_DEPARTMENTS.md](file:///c:/Users/tanuj/OneDrive/Desktop/Jansamasya/GOVERNMENT_DEPARTMENTS.md) – Central, State (UP), District (Meerut), Urban, and Rural departments and responsibilities.
4. [LOCATION_HIERARCHY.md](file:///c:/Users/tanuj/OneDrive/Desktop/Jansamasya/LOCATION_HIERARCHY.md) – Official 28 States / 8 UTs LGD directory structure, Urban/Rural split, and Meerut pilot breakdown.
5. [ROUTING_RESEARCH.md](file:///c:/Users/tanuj/OneDrive/Desktop/Jansamasya/ROUTING_RESEARCH.md) – Grievance portal workflows, jurisdiction routing matrix, confidence model, and escalation benchmarks.
