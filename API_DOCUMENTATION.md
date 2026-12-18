# JanSamasya – REST & Real-Time API Documentation

Base URL: `/api/v1`  
Authentication: Bearer JWT (`Authorization: Bearer <token>`)

---

## 1. Health & System
- `GET /api/v1/health` – Service, MongoDB connection, and uptime status.
- `GET /api/v1/meta/categories` – Active civic complaint categories & subcategories (English/Hindi).

## 2. Authentication & Profile (`/api/v1/auth`)
- `POST /api/v1/auth/register` – Register a new `CITIZEN` account.
- `POST /api/v1/auth/login` – Authenticate and issue JWT + user profile.
- `GET /api/v1/auth/me` – Get authenticated user profile (protected).
- `PATCH /api/v1/auth/profile` – Update profile, preferred language (`en`/`hi`), and saved location (protected).

## 3. India Location Engine (`/api/v1/locations`)
- `GET /api/v1/locations/states` – List/search States & UTs (`?q=...`).
- `GET /api/v1/locations/districts?stateId=...&q=...` – Dependent districts for selected state.
- `GET /api/v1/locations/urban-local-bodies?districtId=...&q=...` – ULBs for selected district.
- `GET /api/v1/locations/wards?ulbId=...&q=...` – Wards for selected ULB.
- `GET /api/v1/locations/subdistricts?districtId=...&q=...` – Tehsils/sub-districts for selected district.
- `GET /api/v1/locations/blocks?districtId=...&subDistrictId=...&q=...` – Development blocks.
- `GET /api/v1/locations/gram-panchayats?districtId=...&blockId=...&q=...` – Gram Panchayats.
- `GET /api/v1/locations/villages?districtId=...&gramPanchayatId=...&blockId=...&q=...` – Villages.
- `GET /api/v1/locations/verify?pinCode=...&districtId=...` – Location verification lookup.

### LGD Import Tool (`SUPER_ADMIN` only – `/api/v1/locations/import`)
- `POST /api/v1/locations/import/preview` – Upload CSV/XLSX/JSON (`multipart/form-data`) for schema, duplicate, LGD code, and parent-relationship dry-run preview.
- `POST /api/v1/locations/import/commit` – Execute validated import, track dataset version, and persist `DataImportLog`.
- `GET /api/v1/locations/import/logs` – View import history and failed row reports.

## 4. Departments & Routing (`/api/v1/routing` & `/api/v1/departments`)
- `GET /api/v1/departments` – List master departments and local authorities (`?districtId=...`).
- `POST /api/v1/departments/authorities` – Create/update local authority (`LOCAL_ADMIN` scoped / `SUPER_ADMIN`).
- `POST /api/v1/routing/evaluate` – Dry-run department routing evaluation for a given location + category + ownership.
- `GET /api/v1/routing/rules` – List routing rules (`LOCAL_ADMIN` / `SUPER_ADMIN`).
- `POST /api/v1/routing/rules` – Create routing rule (`LOCAL_ADMIN` scoped / `SUPER_ADMIN`).
- `PATCH /api/v1/routing/rules/:id` – Edit, approve, or deactivate routing rule.

## 5. Complaints & Community (`/api/v1/complaints`)
- `GET /api/v1/complaints` – Public privacy-safe list & search with filters (`stateId`, `districtId`, `areaType`, `category`, `status`, `q`, `sort`, `lat`, `lng`, `radiusKm`, `page`, `limit`).
- `GET /api/v1/complaints/map` – GeoJSON/lightweight marker data for interactive India/State/District Leaflet maps.
- `GET /api/v1/complaints/my` – Authenticated citizen's own complaints.
- `GET /api/v1/complaints/:id` – Complaint detail, sanitized reporter info (unless authorized official/owner), timeline, routing info, and potential duplicates.
- `POST /api/v1/complaints` – Submit complaint with multipart photos/optional video, GPS, and location hierarchy. Runs validation, duplicate check, routing engine, SLA calculation, timeline init, and Socket.IO notification.
- `POST /api/v1/complaints/:id/vote` – Toggle/add one upvote per authenticated user.
- `DELETE /api/v1/complaints/:id/vote` – Remove authenticated user's upvote.
- `POST /api/v1/complaints/:id/feedback` – Citizen resolution rating, review, and optional reopen (`Resolved` → `Reopened`).

### Officer & Admin Complaint Operations
- `GET /api/v1/complaints/officer/assigned` – Jurisdiction- and officer-scoped queue (`DEPARTMENT_OFFICER`).
- `PATCH /api/v1/complaints/:id/accept` – Officer accepts assigned complaint (`Assigned` → `Accepted`).
- `PATCH /api/v1/complaints/:id/status` – Officer updates status (`In Progress`, `Resolved`, `Rejected`), adds remarks, and uploads evidence photos.
- `PATCH /api/v1/complaints/:id/verify-routing` – `LOCAL_ADMIN` / `SUPER_ADMIN` verifies/overrides department, assigns officer, or confirms ownership.
- `POST /api/v1/complaints/:id/merge-duplicate` – `LOCAL_ADMIN` / `SUPER_ADMIN` marks complaint as duplicate of primary complaint while preserving references and history.

## 6. Dashboards, Escalations & Admin (`/api/v1/dashboard`, `/api/v1/admin`, `/api/v1/notifications`)
- `GET /api/v1/dashboard/public` – Real DB aggregates (clearly distinguishing `demoCount` vs `realCount`) by status, category, state, and district.
- `GET /api/v1/dashboard/citizen` – Citizen personal counts & recent updates.
- `GET /api/v1/dashboard/officer` – Officer metrics (pending acceptance, active, overdue, resolved).
- `GET /api/v1/dashboard/local-admin` – Jurisdiction-wide stats, escalation queue, routing verification queue, department & officer performance.
- `GET /api/v1/dashboard/super-admin` – National analytics, state/district performance, import health, routing coverage, unverified mappings.
- `GET /api/v1/escalations` & `POST /api/v1/escalations/run` – View escalations / trigger escalation evaluation (`LOCAL_ADMIN` / `SUPER_ADMIN`).
- `GET /api/v1/admin/escalation-policies` & `POST/PATCH` – Configure SLA/escalation policies (`SUPER_ADMIN`).
- `GET /api/v1/admin/users` & `POST/PATCH` – Manage officers/admins/users (`SUPER_ADMIN` / `LOCAL_ADMIN` scoped).
- `GET /api/v1/admin/categories` & `POST/PATCH` – Manage complaint categories (`SUPER_ADMIN`).
- `GET /api/v1/admin/audit-logs` – View immutable audit logs (`SUPER_ADMIN`).
- `GET /api/v1/notifications`, `PATCH /api/v1/notifications/:id/read`, `PATCH /api/v1/notifications/read-all` – User notifications.

## 7. Real-Time Socket.IO Events
- Connection authenticates via JWT handshake (`auth.token`).
- Rooms joined automatically: `user:<userId>`, `district:<districtId>` (for admins), `authority:<localAuthorityId>` (for officers).
- Emitted event: `notification:new` containing `{ notification, unreadCount }`, plus `complaint:updated` for live timeline/dashboard refresh.
