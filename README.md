# JanSamasya – India's Intelligent Civic Grievance Reporting and Accountability Platform

**Tagline:** *Your Voice. Your Location. Your Accountability.*

JanSamasya is a production-structured MERN stack civic-technology platform enabling citizens across urban and rural India to report public infrastructure problems with exact Local Government Directory (LGD) administrative locations and route grievances transparently to the responsible authority.

---

## Key Capabilities

- **Official LGD-Aligned India Location Engine:** Dynamic MongoDB collections covering all **28 States & 8 Union Territories**, branching into **Urban** (`UrbanLocalBody -> Ward -> Locality`) and **Rural** (`SubDistrict/Tehsil -> Block -> GramPanchayat -> Village -> Habitation`), seeded with a verified pilot in **Uttar Pradesh (Meerut District)** (`3 Tehsils`, `12 Blocks`, `Nagar Nigam Meerut`, `Nagar Palika Parishads`, `Nagar Panchayats`).
- **LGD Dataset Import Tool (Super Admin):** Upload official CSV, XLSX, or JSON files with schema validation, duplicate detection, LGD code verification, parent-relationship checks, dry-run import preview, dataset versioning, and failed-row reports without overwriting valid records.
- **Intelligent Department Routing Engine:** Evaluates State, District, Urban/Rural area type, Local Body, Category, and Infrastructure Ownership (`MUNICIPAL`, `PANCHAYAT`, `PWD_STATE`, `NHAI`, `JAL_NIGAM`, `DISCOM`, `UNKNOWN`) with `HIGH` / `MEDIUM` / `LOW` confidence scoring. Low-confidence or unknown-ownership reports are safely routed to the **Local Administrator Verification Queue**.
- **Four Role Portals with Jurisdiction Enforcement:** `CITIZEN`, `DEPARTMENT_OFFICER`, `LOCAL_ADMIN`, and `SUPER_ADMIN` with both role-based and district/authority jurisdiction authorization.
- **Community & Geospatial Maps:** React Leaflet + OpenStreetMap cluster maps, GPS location capture, manual map pin picker, 300m geospatial + Jaccard text duplicate detection (without auto-merging), and 1-vote-per-user community upvoting.
- **Real-Time Notifications & Configurable Escalation:** Socket.IO live notification bell + background escalation scheduler with configurable per-department/category SLAs distinguishing internal project targets from CPGRAMS (21-day) and UP Jansunwai-IGRS (15-day) reference baselines.
- **Bilingual UI (English / Hindi):** Responsive Navy, Teal, White, and Light Grey civic interface built with React, Vite, Tailwind CSS, Recharts, React Hook Form, and Zod.

---

## Project Documentation

- [RESEARCH_REPORT.md](file:///c:/Users/tanuj/OneDrive/Desktop/Jansamasya/RESEARCH_REPORT.md)
- [OFFICIAL_DATA_SOURCES.md](file:///c:/Users/tanuj/OneDrive/Desktop/Jansamasya/OFFICIAL_DATA_SOURCES.md)
- [GOVERNMENT_DEPARTMENTS.md](file:///c:/Users/tanuj/OneDrive/Desktop/Jansamasya/GOVERNMENT_DEPARTMENTS.md)
- [LOCATION_HIERARCHY.md](file:///c:/Users/tanuj/OneDrive/Desktop/Jansamasya/LOCATION_HIERARCHY.md)
- [ROUTING_RESEARCH.md](file:///c:/Users/tanuj/OneDrive/Desktop/Jansamasya/ROUTING_RESEARCH.md)
- [DATABASE_SCHEMA.md](file:///c:/Users/tanuj/OneDrive/Desktop/Jansamasya/DATABASE_SCHEMA.md)
- [API_DOCUMENTATION.md](file:///c:/Users/tanuj/OneDrive/Desktop/Jansamasya/API_DOCUMENTATION.md)
- [DEVELOPMENT_STATUS.md](file:///c:/Users/tanuj/OneDrive/Desktop/Jansamasya/DEVELOPMENT_STATUS.md)

---

## Local Setup

### 1. Environment Variables
Copy `.env.example` to `.env` (and optionally `client/.env`) and configure:
- `MONGODB_URI`: Local MongoDB (`mongodb://127.0.0.1:27017/jansamasya`) or MongoDB Atlas URI.
- `JWT_SECRET`: Strong random secret (at least 32 characters).
- `CLOUDINARY_*`: Optional in development (automatically falls back to local `server/uploads/`). Required for persistent cloud media in production.

### 2. Install & Seed
```bash
npm --prefix server install
npm --prefix client install
npm run seed
```

### 3. Run Development Servers
```bash
# Terminal 1 – Backend API + Socket.IO (port 5000)
npm run dev:server

# Terminal 2 – Frontend Vite App (port 5173)
npm run dev:client
```

### 4. Pilot Test Accounts (Non-Real Demo Identities)
Password for all seeded pilot accounts: `JanSamasya@2026`
- Citizen: `citizen.pilot@jansamasya.local`
- Meerut NNM Officer: `officer.nnm@jansamasya.local`
- Meerut PVVNL Officer: `officer.pvvnl@jansamasya.local`
- Lucknow Officer (jurisdiction test): `officer.lucknow@jansamasya.local`
- Meerut Local Admin: `admin.meerut@jansamasya.local`
- National Super Admin: `superadmin@jansamasya.local`

---

## Automated Testing

```bash
# Backend integration tests (Vitest + Supertest + MongoDB Memory Server)
npm run test:server

# Frontend component tests (Vitest + React Testing Library)
npm run test:client

# Production build verification
npm run build
```

---

## Production Deployment Guide

1. **Database (MongoDB Atlas):** Create an M0/M10 cluster, configure network access/VPC peering, and copy the SRV connection string to `MONGODB_URI`. Indexes (`2dsphere`, unique `lgdCode`, text search, and compound vote indexes) are automatically ensured by Mongoose on startup.
2. **Image Storage (Cloudinary):** Create a Cloudinary account and set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` on the backend host.
3. **Backend (Render):** Use the included [render.yaml](file:///c:/Users/tanuj/OneDrive/Desktop/Jansamasya/render.yaml) blueprint (`rootDir: server`, `startCommand: npm start`, health check `/api/v1/health`). Set `CLIENT_ORIGIN` to your Vercel domain.
4. **Frontend (Vercel):** Import the repository with Root Directory `client`, Build Command `npm run build`, Output Directory `dist` (SPA routing configured via [vercel.json](file:///c:/Users/tanuj/OneDrive/Desktop/Jansamasya/client/vercel.json)). Set `VITE_API_BASE_URL` and `VITE_SOCKET_URL` to your Render backend URL.
5. **Monitoring:** Poll `GET /api/v1/health` for database connectivity and uptime, and review the Super Admin **Audit Logs** and **LGD Import History** panels regularly.
