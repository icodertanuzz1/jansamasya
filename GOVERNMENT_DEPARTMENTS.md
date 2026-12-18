# Government Departments & Civic Authorities Matrix

JanSamasya models a flexible **Department Master** (`Department` collection) paired with **Local Authorities** (`LocalAuthority` collection) so responsibilities are never conflated across central, state, urban, and rural tiers.

---

## 1. Central Ministries & National Authorities

| Authority / Ministry | Scope & Civic Responsibilities | Official Portal / Helpline | Verification |
| :--- | :--- | :--- | :--- |
| **DARPG (Ministry of Personnel, Public Grievances & Pensions)** | National grievance escalation & CPGRAMS oversight | https://pgportal.gov.in/ | Verified |
| **Ministry of Housing and Urban Affairs (MoHUA)** | National urban missions (SBM-Urban, AMRUT, Smart Cities), Swachhata sanitation oversight | https://mohua.gov.in/ / Helpline `1969` | Verified |
| **Ministry of Panchayati Raj (MoPR)** | Rural local governance standards, LGD, eGramSwaraj | https://panchayat.gov.in/ | Verified |
| **National Highways Authority of India (NHAI)** | National Highways (NH), toll plazas, highway lighting & maintenance | https://nhai.gov.in/ / Helpline `1033` | Verified |

---

## 2. State Departments (Uttar Pradesh Pilot)

| Department Category | UP State Department / Agency | Responsibilities | Official Portal | Verification |
| :--- | :--- | :--- | :--- | :--- |
| **Urban Development** | Department of Urban Development, UP (`e-NagarSeva`) | Policy & oversight of Nagar Nigams, Nagar Palika Parishads, Nagar Panchayats | https://urbandevelopment.up.nic.in/ & https://e-nagarsewaup.gov.in/ | Verified |
| **Panchayati Raj** | Panchayati Raj Department, UP | Rural sanitation, village roads/drains under GP plans, Gram Panchayat oversight | https://panchayatiraj.up.nic.in/ (`panchraj@nic.in`) | Verified |
| **Public Works Department (PWD)** | Uttar Pradesh PWD | State Highways, Major District Roads (MDR), Other District Roads (ODR), public bridges | http://uppwd.gov.in/ & https://onemapup.nic.in/uppwd/ | Verified |
| **Water Supply / Jal Nigam** | UP Jal Nigam (Rural & Urban wings) | Drinking water supply infrastructure, tubewells, overhead tanks, trunk sewerage | https://upjn.co.in/ | Verified |
| **Electricity Distribution** | UPPCL / **PVVNL** (Paschimanchal Vidyut Vitran Nigam Ltd. for Meerut) | Power outages, distribution transformers, HT/LT overhead lines, electric poles | https://www.pvvnl.org/ & https://www.uppcl.org/ | Verified |
| **State Health Department** | Dept. of Medical Health & Family Welfare, UP | Primary Health Centres (PHCs), Community Health Centres (CHCs), district hospitals, epidemic control | https://up-health.in/ / Helpline `1800-180-1900` | Verified |
| **District Administration** | District Magistrate / Collectorate (Meerut) & IGRS Nodal Cell | Inter-departmental coordination, disaster response, revenue/tehsil administration, Jansunwai escalation | https://meerut.nic.in/ & https://jansunwai.up.nic.in/ | Verified |

---

## 3. Urban Local Authorities (Meerut Nagar Nigam & ULBs)

Within **Nagar Nigam Meerut** (`https://www.meerutnagarnigam.com/`), operational civic complaints map to specific municipal departments:
1. **Health / Sanitation Department:** Solid waste collection, street sweeping, open garbage dumps, drain desilting, vector control, public toilets.
2. **Water Works Department (*Jal Kal*):** Municipal piped water supply, leakages, contaminated water, municipal tube-wells.
3. **Street Light Department:** Municipal street light outages, broken poles/timers on city roads.
4. **Engineering / Construction Department:** Municipal ward roads, footpaths, local stormwater drains.
5. **Garden / Horticulture Department:** Public parks, green belts, fallen/hazardous trees.
6. **Property Tax / Assessment, IT, Law, Accounts:** Administrative and civic service wings.
7. **Meerut Development Authority (MDA)** (`https://mdameerut.in/`): Sector infrastructure in MDA-developed colonies, unauthorized construction, master-plan zoning.

For **Nagar Palika Parishads** (Sardhana, Mawana) and **Nagar Panchayats** (Karnawal, Parikshitgarh, Lawad, Hastinapur, Siwal Khas, Behsuma, etc.), equivalent Municipal Administration / Sanitation / Water Works / Public Works cells operate under the Executive Officer (*Adhishashi Adhikari*).

---

## 4. Rural Local Authorities (Meerut District)

1. **Zilla Parishad (District Panchayat), Meerut:** District-level rural infrastructure, rural roads under Zilla Panchayat, haats/bazaars.
2. **Kshetra Panchayat (Block / Panchayat Samiti) – 12 Blocks:** Block-level rural development schemes coordinated by the Block Development Officer (BDO).
3. **Gram Panchayat (Village Level):** Village sanitation (*Safai Karmi*), village drains (*nali*), kharanja/interlocking village lanes, handpump maintenance coordination, village street lights.
4. **Tehsil Revenue Administration (Meerut, Mawana, Sardhana):** Land records, encroachment on public/gram sabha land, disaster relief assessment.

---

## 5. Initial JanSamasya Department Master Categories (20 Core Categories)

All 20 initial categories from system requirements are supported in the `Department` master table, with state/jurisdiction-specific `LocalAuthority` bindings:
1. Urban Development
2. Municipal Administration
3. Panchayati Raj
4. Rural Development
5. Public Works Department
6. National Highway Authorities
7. Water Supply
8. Public Health Engineering
9. Jal Nigam / Jal Board
10. Sewerage and Drainage
11. Electricity Distribution
12. Solid Waste Management
13. Sanitation
14. State Health Department
15. Education Department
16. Horticulture
17. Environment
18. Disaster Management
19. District Administration
20. Other Verified Local Authorities
