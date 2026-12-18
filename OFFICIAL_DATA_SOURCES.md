# Official Data Sources Catalog

All external data sources referenced by JanSamasya are documented below with source URLs, available datasets, formats, update cadence, licensing conditions, and current verification status. **No official records or unverified contact details have been fabricated.**

---

## 1. National Administrative & Open Data Portals

| Source Name | Official URL | Data Available | Download Format | Last Updated / Cadence | Licensing / Reuse Conditions | Verification Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Local Government Directory (LGD)** – Ministry of Panchayati Raj | https://lgdirectory.gov.in/ | States, UTs, Districts, Sub-Districts (Tehsils/Taluks), Blocks, Gram Panchayats, Villages, Urban Local Bodies (Municipal Corporations/Councils/Nagar Panchayats), Wards, and official LGD Codes | CSV, XLSX, Web Reports (interactive download with CAPTCHA) | Continuously updated by State Nodal Officers; monthly snapshots on OGD | Government Open Data License – India (GODL) when published via OGD; official attribution required | **Verified** (Portal structure and UP code `09` confirmed; bulk export gated by CAPTCHA) |
| **Open Government Data (OGD) Platform India** | https://data.gov.in/ | LGD extracts (State/District/Sub-district/Village/ULB directories), ministry datasets, civic indicators | CSV, JSON, XML, REST API (requires data.gov.in API key) | Monthly / dataset-dependent | **Government Open Data License – India (GODL)**: free commercial/non-commercial reuse with mandatory attribution | **Verified** (Portal and GODL terms confirmed; API key required for automated pull) |
| **Ministry of Panchayati Raj (MoPR) & eGramSwaraj** | https://panchayat.gov.in/ & https://egramswaraj.gov.in/ | Three-tier PRI hierarchy (Zilla Parishad, Block Panchayat, Gram Panchayat), Panchayat profiles, work plans | Web Portal / Reports | Ongoing | Public government portal; attribution required | **Verified** |
| **Ministry of Housing and Urban Affairs (MoHUA) / SBM-Urban** | https://mohua.gov.in/ & https://sbmurban.org/ | Urban Local Body sanitation workflows, Swachhata categories, helpline (`1969`), support email (`support@sbmurban.org`) | Web Portal / Mobile App | Ongoing | Public government portal | **Verified** |
| **CPGRAMS (DARPG)** | https://pgportal.gov.in/ | Central Ministry & State/UT grievance routing categories, 21-day redressal guideline, appeal workflow, exclusions | Web Portal / UMANG | Ongoing | Public government grievance portal | **Verified** |
| **Know India (National Portal)** | https://knowindia.india.gov.in/ | Constitutional structure of 28 States and 8 Union Territories, national overview | Web Reference | Periodic | Public government portal | **Verified** |

---

## 2. State & Pilot District Portals (Uttar Pradesh & Meerut)

| Source Name | Official URL | Data Available | Download Format | Last Updated / Cadence | Licensing / Reuse Conditions | Verification Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Jansunwai – Samadhan (IGRS Uttar Pradesh)** | https://jansunwai.up.nic.in/ | State-level integrated grievance submission, department mapping, 14-digit reference tracking, feedback & reminders | Web Portal / Mobile App | Ongoing | State Government of Uttar Pradesh portal | **Verified** |
| **e-NagarSeva Uttar Pradesh** | https://e-nagarsewaup.gov.in/ | Urban Local Body citizen services, municipal grievance & tax workflows across UP ULBs | Web Portal | Ongoing | Directorate of Urban Local Bodies, UP | **Verified** |
| **Meerut District Official NIC Portal** | https://meerut.nic.in/ | Meerut district profile: 3 Tehsils, 12 Development Blocks, 662 villages, ULBs (Nagar Nigam Meerut, Sardhana, Mawana, Nagar Panchayats) | Web Pages / PDFs | Periodic district updates | National Informatics Centre (NIC) / District Administration Meerut | **Verified** |
| **Meerut Nagar Nigam** | https://www.meerutnagarnigam.com/ | Municipal Corporation internal departments (Health, Water Works, Street Light, Property Tax, Garden/Horticulture, IT, Law, Accounts), 90 wards overview | Web Pages / PDFs | Ongoing | Meerut Municipal Corporation | **Verified** |
| **Panchayati Raj Department, UP** | https://panchayatiraj.up.nic.in/ | UP block & Gram Panchayat directory, department contact (`panchraj@nic.in`) | Web Portal | Ongoing | Department of Panchayati Raj, UP | **Verified** |
| **Urban Development Department, UP** | https://urbandevelopment.up.nic.in/ | State urban policy, ULB oversight | Web Portal | Ongoing | Urban Development Dept, UP | **Verified** |
| **UP Public Works Department (PWD)** | http://uppwd.gov.in/ & https://onemapup.nic.in/uppwd/ | State highways, MDR/ODR road assets, GIS road network | Web Portal / GIS | Ongoing | UP PWD / NIC | **Verified** |
| **UP Jal Nigam (Rural)** | https://upjn.co.in/ | Rural drinking water & sewerage infrastructure | Web Portal | Ongoing | UP Jal Nigam | **Verified** |
| **PVVNL (Paschimanchal Vidyut Vitran Nigam Ltd.) / UPPCL** | https://www.pvvnl.org/ & https://www.uppcl.org/ | Electricity distribution in Western UP including Meerut | Web Portal | Ongoing | UPPCL / PVVNL | **Verified** |
| **NHAI (National Highways Authority of India)** | https://nhai.gov.in/ | National Highway complaints, helpline (`1033`), Rajmargyatra integration | Web Portal / App | Ongoing | NHAI, MoRTH | **Verified** |
| **Medical Health & Family Welfare, UP** | https://up-health.in/ | Public health facilities, NHM UP helpline (`1800-180-1900`) | Web Portal | Ongoing | Dept of Medical Health & Family Welfare, UP | **Verified** |
| **Meerut Development Authority (MDA)** | https://mdameerut.in/ | Urban planning, colony development, unauthorized construction oversight (`mdameerut@rediffmail.com` listed in directory references) | Web Portal | Ongoing | MDA, Govt of UP | **Verified** (Portal reference; contact email subject to live portal check) |

---

## 3. Documented Data Limitations & Access Constraints

1. **CAPTCHA on LGD Bulk Downloads:** `lgdirectory.gov.in` protects interactive entity reports and bulk CSV/XLSX downloads with CAPTCHAs. Per platform engineering rules, JanSamasya **never** attempts to bypass CAPTCHAs. Instead, it provides an admin **Data Import Tool** where verified LGD files (CSV/XLSX/JSON) can be uploaded, validated, previewed, and versioned.
2. **Dynamic Ward & Village Completeness:** While Meerut's 3 Tehsils, 12 Blocks, Nagar Nigam Meerut (90 wards), Nagar Palika Parishads, and key Nagar Panchayats are verified from `meerut.nic.in` and municipal references, complete 662-village and 90-ward LGD code tables should be imported directly from official LGD CSV exports rather than manually transcribed.
3. **API Keys for Data.gov.in:** Programmatic ingestion from `data.gov.in` requires an authorized user API key stored strictly in server environment variables (`DATA_GOV_API_KEY`).
