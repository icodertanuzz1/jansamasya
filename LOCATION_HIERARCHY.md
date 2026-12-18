# India Location Hierarchy & LGD Specification

## 1. Canonical Administrative Model

JanSamasya implements a dynamic MongoDB-backed location hierarchy driven by **Local Government Directory (LGD)** codes (`https://lgdirectory.gov.in/`). Frontend components **never** hardcode state/district/local-body lists; all dropdowns and search selectors query backend endpoints populated from imported LGD datasets.

```text
COUNTRY (India)
  └── STATE / UNION TERRITORY (28 States, 8 UTs — keyed by lgdCode)
        └── DISTRICT (keyed by lgdCode + stateLgdCode)
              ├── URBAN BRANCH
              │     └── UrbanLocalBody (Municipal Corporation / Nagar Palika / Nagar Panchayat)
              │           └── Ward (wardNumber, lgdCode, nameEn, nameHi)
              │                 └── Locality (optional / user-entered or mapped)
              │
              └── RURAL BRANCH
                    └── SubDistrict / Tehsil (tehsil / taluk / mandal)
                          └── Block (Community Development Block)
                                └── GramPanchayat (keyed by lgdCode)
                                      └── Village (revenue village, keyed by lgdCode)
                                            └── Habitation (optional / user-entered)
```

> **Important Structural Note:** Indian states vary in how Blocks map to Tehsils (some blocks span parts of multiple tehsils, and some UTs like Chandigarh/Delhi have specialized municipal/cantonment jurisdictions). Therefore, `Block` references `district` and `subDistrict` (optional/primary tehsil), and `Village` references `district`, `subDistrict`, `block`, and `gramPanchayat` independently so real source-data relationships are preserved without forcing artificial 1:1 constraints.

---

## 2. Official LGD State & Union Territory Codes (28 States + 8 UTs)

Verified against Local Government Directory (`lgdirectory.gov.in`):

| LGD Code | Name | Type |
| :---: | :--- | :--- |
| `01` | Jammu and Kashmir | Union Territory |
| `02` | Himachal Pradesh | State |
| `03` | Punjab | State |
| `04` | Chandigarh | Union Territory |
| `05` | Uttarakhand | State |
| `06` | Haryana | State |
| `07` | Delhi (NCT) | Union Territory |
| `08` | Rajasthan | State |
| `09` | **Uttar Pradesh** *(Pilot State)* | State |
| `10` | Bihar | State |
| `11` | Sikkim | State |
| `12` | Arunachal Pradesh | State |
| `13` | Nagaland | State |
| `14` | Manipur | State |
| `15` | Mizoram | State |
| `16` | Tripura | State |
| `17` | Meghalaya | State |
| `18` | Assam | State |
| `19` | West Bengal | State |
| `20` | Jharkhand | State |
| `21` | Odisha | State |
| `22` | Chhattisgarh | State |
| `23` | Madhya Pradesh | State |
| `24` | Gujarat | State |
| `27` | Maharashtra | State |
| `28` | Andhra Pradesh | State |
| `29` | Karnataka | State |
| `30` | Goa | State |
| `31` | Lakshadweep | Union Territory |
| `32` | Kerala | State |
| `33` | Tamil Nadu | State |
| `34` | Puducherry | Union Territory |
| `35` | Andaman and Nicobar Islands | Union Territory |
| `36` | Telangana | State |
| `37` | Ladakh | Union Territory |
| `38` | Dadra and Nagar Haveli and Daman and Diu | Union Territory |

*(Note: LGD codes `25` and `26` were historically Daman & Diu and Dadra & Nagar Haveli prior to their merger into `38`.)*

---

## 3. Verified Pilot Hierarchy: Meerut District, Uttar Pradesh

Source: `https://meerut.nic.in/` & `https://www.meerutnagarnigam.com/`

### 3.1 Rural Administrative Units
- **3 Tehsils (Sub-Districts):**
  1. **Meerut** (Blocks: Meerut, Jaani, Kharkhoda, Machra, Rajpura, Rohta — 302 villages)
  2. **Mawana** (Blocks: Mawana, Hastinapur, Machra, Parikshitgarh — 224 villages)
  3. **Sardhana** (Blocks: Sardhana, Daurala, Saroorpur — 136 villages)
  *(Note: As published on `meerut.nic.in`, Machra block spans villages in both Meerut and Mawana tehsils—an example of why JanSamasya does not assume strict 1:1 Block-to-Tehsil containment.)*
- **12 Development Blocks:** Meerut, Jaani, Kharkhoda, Machra, Rajpura, Rohta, Mawana, Hastinapur, Parikshitgarh, Sardhana, Daurala, Saroorpur.
- **662 Revenue Villages** organized under Gram Panchayats (exact full list imported via Super Admin LGD CSV/XLSX/JSON importer).

### 3.2 Urban Local Bodies (ULBs) in Meerut District
1. **Municipal Corporation (*Nagar Nigam*):**
   - **Nagar Nigam Meerut** (90 Wards; e.g., Nai Basti Lallapura, Maliyana, Bhagwatpura, Shergarhi, Shivlokpuri, Mohakampur, Lisari, Shobhapur, Jagriti Vihar Sector-8, etc.)
2. **Municipal Councils (*Nagar Palika Parishad*):**
   - **Sardhana**
   - **Mawana**
3. **Nagar Panchayats (Town Councils):**
   - **Karnawal**, **Parikshitgarh**, **Lawad**, **Hastinapur**, **Siwal Khas**, **Behsuma** (and additional notified town panchayats such as Kithore and Phalauda as verified in LGD imports).

---

## 4. Data Import & Integrity Rules

- **Supported Formats:** CSV, XLSX, JSON.
- **Mandatory Validation Before Commit:**
  - Column/schema validation (e.g., `lgdCode`, `nameEn`, parent LGD code).
  - Duplicate detection inside file and against existing database records.
  - Parent relationship validation (e.g., cannot import a Village referencing a non-existent District or Gram Panchayat unless also present/verified).
  - Dry-run **Import Preview** showing inserts, updates, skips, and failed rows.
  - **Partial/Incomplete Protection:** Valid existing location records are **never** wiped or replaced by failed or incomplete imports. Failed rows generate a downloadable error report stored with `DataImportLog` and dataset version metadata.
