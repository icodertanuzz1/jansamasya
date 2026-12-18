# JanSamasya – MongoDB Database Schema

Database Engine: **MongoDB (Mongoose ODM)**  
Geospatial Standard: **GeoJSON `Point` with `2dsphere` indexes**

---

## 1. Core Collections Summary (22 Collections)

1. `users` (`User`) – Citizens, Department Officers, Local Administrators, Super Admins with jurisdiction bindings.
2. `states` (`State`) – 28 States & 8 Union Territories keyed by official `lgdCode`.
3. `districts` (`District`) – Districts keyed by `lgdCode`, referencing `State`.
4. `subdistricts` (`SubDistrict`) – Tehsils / Taluks / Mandals referencing `District`.
5. `blocks` (`Block`) – Community Development Blocks referencing `District` and optional `SubDistrict` (supporting blocks spanning multiple tehsils).
6. `grampanchayats` (`GramPanchayat`) – Gram Panchayats referencing `District` and `Block`.
7. `villages` (`Village`) – Revenue villages referencing `District`, `SubDistrict`, `Block`, `GramPanchayat`.
8. `urbanlocalbodies` (`UrbanLocalBody`) – Municipal Corporations, Municipal Councils, Nagar Panchayats referencing `District`.
9. `wards` (`Ward`) – Urban wards referencing `UrbanLocalBody` and `District`.
10. `departments` (`Department`) – Master department categories (20 core + extensible).
11. `localauthorities` (`LocalAuthority`) – Jurisdiction-specific government offices/departments (e.g., Nagar Nigam Meerut Health Dept, PVVNL Meerut, UP PWD Meerut).
12. `departmentroutingrules` (`DepartmentRoutingRule`) – Rule engine entries mapping `(state, district, areaType, category, ownership)` → `LocalAuthority` + `confidenceLevel` (`HIGH` / `MEDIUM` / `LOW`).
13. `complaintcategories` (`ComplaintCategory`) – Configurable categories, subcategories, English/Hindi labels, and ownership prompts.
14. `escalationpolicies` (`EscalationPolicy`) – Configurable SLA/escalation rules per department, category, and jurisdiction (explicitly flagging `isInternalTarget` vs `statutoryBasis`).
15. `complaints` (`Complaint`) – Civic grievance records with GeoJSON coordinates, location references, media metadata, routing result, duplicate links, and SLA timestamps.
16. `complaintupdates` (`ComplaintUpdate`) – Immutable chronological timeline events and officer progress remarks/evidence.
17. `complaintvotes` (`ComplaintVote`) – Unique `(complaint, user)` compound index enforcing one upvote per authenticated user.
18. `notifications` (`Notification`) – Real-time & persisted user notifications linked to complaints.
19. `escalations` (`Escalation`) – Escalation history records when complaints breach configurable SLAs.
20. `feedbacks` (`Feedback`) – Citizen resolution ratings, comments, and reopen triggers.
21. `auditlogs` (`AuditLog`) – Immutable security & administrative audit trail.
22. `dataimportlogs` (`DataImportLog`) – LGD CSV/XLSX/JSON import jobs, dataset versions, validation summaries, and failed-row reports.

---

## 2. Key Schema Definitions & Indexes

### 2.1 `User`
- `name`: String (required, trimmed)
- `email`: String (required, unique, lowercase, indexed)
- `phone`: String (optional)
- `passwordHash`: String (required, `select: false`, bcrypt hashed)
- `role`: Enum `['CITIZEN', 'DEPARTMENT_OFFICER', 'LOCAL_ADMIN', 'SUPER_ADMIN']` (indexed)
- `preferredLanguage`: Enum `['en', 'hi']` (default `'en'`)
- `jurisdiction`:
  - `state`: ObjectId (`State`, indexed)
  - `district`: ObjectId (`District`, indexed)
  - `areaType`: Enum `['URBAN', 'RURAL', 'ALL']`
  - `urbanLocalBody`: ObjectId (`UrbanLocalBody`)
  - `block`: ObjectId (`Block`)
  - `localAuthority`: ObjectId (`LocalAuthority`)
- `department`: ObjectId (`Department`)
- `isActive`: Boolean (default `true`)
- `lastLoginAt`: Date

### 2.2 Administrative Location Collections
Every location entity shares:
- `lgdCode`: String (indexed, unique per hierarchy scope)
- `nameEn`: String (required, text/prefix indexed)
- `nameHi`: String (optional Hindi Devanagari name)
- `verificationStatus`: Enum `['verified', 'pilot_seed', 'pending_lgd_import']`
- `datasetVersion`: String
- `sourceUrl`: String
- `isActive`: Boolean (default `true`)

Relationships:
- `State`: `{ lgdCode (unique), type: 'STATE' | 'UNION_TERRITORY', censusCode }`
- `District`: `{ lgdCode (unique), state (ref State), stateLgdCode, centerPoint (GeoJSON) }`
- `SubDistrict`: `{ lgdCode (unique), district (ref District), state (ref State), localTerm: 'Tehsil' | 'Taluk' | 'Mandal' }`
- `Block`: `{ lgdCode (unique), district (ref District), subDistricts: [ref SubDistrict] }`
- `GramPanchayat`: `{ lgdCode (unique), district (ref District), block (ref Block) }`
- `Village`: `{ lgdCode (unique), district (ref District), subDistrict (ref SubDistrict), block (ref Block), gramPanchayat (ref GramPanchayat), pinCode }`
- `UrbanLocalBody`: `{ lgdCode (unique), district (ref District), state (ref State), ulbType: 'MUNICIPAL_CORPORATION' | 'MUNICIPAL_COUNCIL' | 'NAGAR_PANCHAYAT', portalUrl }`
- `Ward`: `{ lgdCode (sparse), wardNumber, nameEn, nameHi, urbanLocalBody (ref UrbanLocalBody), district (ref District) }`

### 2.3 `Department`, `LocalAuthority`, & `DepartmentRoutingRule`
- `Department`: `{ code (unique), nameEn, nameHi, categoryGroup, description, isDefaultSystem }`
- `LocalAuthority`: `{ nameEn, nameHi, department (ref Department), state (ref State), district (ref District), areaScope ('URBAN' | 'RURAL' | 'BOTH'), urbanLocalBody (ref ULB), block (ref Block), officialPortalUrl, helpline, verificationStatus }`
- `DepartmentRoutingRule`:
  - `state` (ref State, indexed), `district` (ref District, optional/indexed)
  - `areaType`: `'URBAN' | 'RURAL' | 'BOTH'`
  - `urbanLocalBody` (optional), `block` (optional)
  - `categorySlug`, `subcategorySlug` (optional)
  - `infrastructureOwnership`: `'DEFAULT' | 'MUNICIPAL' | 'PANCHAYAT' | 'PWD_STATE' | 'NHAI' | 'JAL_NIGAM' | 'DISCOM' | 'STATE_DEPT' | 'UNKNOWN'`
  - `department` (ref Department), `localAuthority` (ref LocalAuthority)
  - `confidenceLevel`: `'HIGH' | 'MEDIUM' | 'LOW'`
  - `officialSourceUrl`, `verificationStatus`: `'APPROVED' | 'PENDING' | 'DEPRECATED'`
  - `effectiveDate`, `priorityOrder` (Number for specificity matching), `isActive`

### 2.4 `Complaint`
- `complaintCode`: String (unique, e.g., `JS-2026-09-000001`)
- `citizen`: ObjectId (ref `User`, indexed)
- `title`: String (required, max 180)
- `description`: String (required, max 4000)
- `categorySlug`: String (required, indexed)
- `subcategorySlug`: String
- `infrastructureOwnership`: Enum (default `'UNKNOWN'`)
- `location`:
  - `state` (ref `State`, required, indexed)
  - `district` (ref `District`, required, indexed)
  - `areaType`: `'URBAN' | 'RURAL'` (required, indexed)
  - `urbanLocalBody` (ref `UrbanLocalBody`), `ward` (ref `Ward`), `locality` (String)
  - `subDistrict` (ref `SubDistrict`), `block` (ref `Block`), `gramPanchayat` (ref `GramPanchayat`), `village` (ref `Village`), `habitation` (String)
  - `address`: String, `landmark`: String, `pinCode`: String
  - `coordinates`: GeoJSON `{ type: 'Point', coordinates: [lng, lat] }` (**`2dsphere` index**)
  - `locationSource`: `'GPS' | 'MAP_PICKER' | 'MANUAL'`
  - `locationVerified`: Boolean
- `media`:
  - `photos`: `[{ url, publicId, mimeType, sizeBytes, storageProvider }]`
  - `video`: `{ url, publicId, mimeType, sizeBytes, storageProvider }`
- `incidentDateTime`: Date
- `status`: Enum `['Submitted', 'Under Review', 'Department Verification Required', 'Assigned', 'Accepted', 'In Progress', 'Resolved', 'Rejected', 'Escalated', 'Reopened']` (indexed)
- `routing`:
  - `department` (ref `Department`), `localAuthority` (ref `LocalAuthority`), `ruleUsed` (ref `DepartmentRoutingRule`)
  - `confidenceLevel`: `'HIGH' | 'MEDIUM' | 'LOW'`
  - `needsAdminVerification`: Boolean (indexed)
  - `assignedOfficer` (ref `User`, indexed)
- `priority`:
  - `suggestedPriority`: `'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'`
  - `priorityScore`: Number
  - `officialPriority`: `'UNSET' | 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT'` (set only by authorized officials)
- `upvoteCount`: Number (default 0)
- `duplicateOf`: ObjectId (ref `Complaint`, nullable)
- `potentialDuplicates`: `[{ complaint: ObjectId, distanceMeters: Number, similarityScore: Number }]`
- `sla`: `{ targetHours: Number, isInternalTarget: Boolean, statutoryBasis: String, dueAt: Date, isOverdue: Boolean, escalatedAt: Date }`
- `isDemoData`: Boolean (default `false` — ensures real vs demo metrics are clearly separated)
- `isPublic`: Boolean (default `true`; sensitive citizen PII stripped on public endpoints)
- `resolvedAt`: Date

### 2.5 Supporting Models
- `ComplaintUpdate`: `{ complaint (indexed), actor (ref User), actorRole, actionType, previousStatus, newStatus, remark, evidencePhotos, isInternalNote, createdAt }` (append-only)
- `ComplaintVote`: `{ complaint, user }` with unique compound index `{ complaint: 1, user: 1 }`
- `Notification`: `{ recipient (indexed), complaint, type, titleEn, titleHi, messageEn, messageHi, isRead (indexed), createdAt }`
- `Escalation`: `{ complaint (indexed), policy (ref EscalationPolicy), fromOfficer, escalatedToAdmin, reason, overdueHours, status: 'OPEN' | 'REASSIGNED' | 'RESOLVED', createdAt }`
- `Feedback`: `{ complaint (unique per cycle), citizen, rating (1-5), comment, resolvedToSatisfaction: Boolean, reopened: Boolean }`
- `AuditLog`: `{ actor, actorRole, action, resourceType, resourceId, jurisdictionDistrict, metadata, ipAddress, createdAt }`
- `DataImportLog`: `{ uploadedBy, entityType, fileName, fileFormat, datasetVersion, status, totalRows, insertedCount, updatedCount, skippedCount, failedCount, failedRowsSample, sourceAttribution }`
