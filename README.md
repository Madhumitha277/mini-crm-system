# Mini CRM — Client Lead Management System

A full-stack, production-quality Mini CRM for managing leads captured from a website contact form. Built with the MERN stack (MongoDB, Express, React, Node.js).

![Status](https://img.shields.io/badge/status-ready--to--run-2dd4bf)
![Node](https://img.shields.io/badge/node-%3E%3D18-14b8a6)
![License](https://img.shields.io/badge/license-MIT-8b96a8)

---

## Table of Contents

- [Project Overview](#project-overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Folder Structure](#folder-structure)
- [Installation](#installation)
- [Environment Variables](#environment-variables)
- [Running the Project](#running-the-project)
- [API Documentation](#api-documentation)
- [Security](#security)
- [Screenshots](#screenshots)
- [License](#license)

---

## Project Overview

Mini CRM lets a single administrator manage leads that come in through a public website contact form. The admin logs in to a secure dashboard, tracks each lead through a sales pipeline (New → Contacted → Qualified → Converted / Lost), keeps timestamped notes per lead, and manages follow-up reminders with overdue highlighting.

A public, unauthenticated `POST /api/contact` endpoint is provided so it can be wired directly to a website's contact form — every submission automatically becomes a Lead in the CRM.

---

## Features

**Authentication**
- Secure admin login with JWT (httpOnly cookie + Bearer token support)
- Passwords hashed with bcrypt
- Protected dashboard routes — unauthenticated users are redirected to login

**Dashboard**
- Total / New / Contacted / Qualified / Converted / Lost lead counts
- Overdue follow-up alert banner

**Lead Management**
- Create, view, edit, delete leads
- Search by name, email, company, or phone
- Filter by status and source
- Sort newest / oldest
- Pagination
- Duplicate-email prevention

**Notes**
- Multiple timestamped notes per lead, each attributed to the admin who wrote it
- Edit and delete individual notes

**Follow-ups**
- Set / update a follow-up date per lead
- Mark a follow-up as complete
- Overdue follow-ups are visually flagged on both the lead table and lead details page

**Public Contact API**
- `POST /api/contact` — accepts name, email, phone, company, message, source and creates a Lead automatically; re-submissions from an existing email are logged as a note instead of creating a duplicate

**UI/UX**
- Responsive, dark modern interface
- Collapsible sidebar, top navbar with profile menu
- Modals, toast notifications, loading spinners, confirmation dialogs before destructive actions
- Custom 404 page

---

## Tech Stack

**Frontend**
- React 18 (Vite)
- React Router v6
- Axios
- React Icons
- React Toastify
- Plain modern CSS (no framework — custom dark theme)

**Backend**
- Node.js + Express
- MongoDB + Mongoose
- JWT authentication (jsonwebtoken)
- bcryptjs for password hashing
- Helmet, CORS, express-rate-limit, express-mongo-sanitize
- Morgan (dev logging)

---

## Folder Structure

```
mini-crm/
├── server/
│   ├── config/
│   │   └── db.js                  # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js      # register / login / logout / me
│   │   ├── leadController.js      # CRUD, search, filter, notes, follow-ups
│   │   └── contactController.js   # public contact form endpoint
│   ├── middleware/
│   │   ├── auth.js                # JWT "protect" middleware
│   │   ├── asyncHandler.js        # async error wrapper
│   │   └── errorHandler.js        # global error + 404 handler
│   ├── models/
│   │   ├── Admin.js
│   │   └── Lead.js                # includes embedded notes sub-schema
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── leadRoutes.js
│   │   └── contactRoutes.js
│   ├── utils/
│   │   ├── generateToken.js       # JWT signing + cookie response helper
│   │   ├── errorResponse.js       # custom error class
│   │   └── seed.js                # creates default admin + sample leads
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── client/
│   ├── src/
│   │   ├── api/
│   │   │   └── axios.js           # configured axios instance
│   │   ├── components/
│   │   │   ├── AppLayout.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── StatCard.jsx
│   │   │   ├── SearchFilterBar.jsx
│   │   │   ├── LeadTable.jsx
│   │   │   ├── NoteList.jsx
│   │   │   ├── Modal.jsx
│   │   │   ├── ConfirmDialog.jsx
│   │   │   ├── StatusBadge.jsx
│   │   │   ├── Pagination.jsx
│   │   │   └── Spinner.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Leads.jsx
│   │   │   ├── LeadDetails.jsx
│   │   │   ├── LeadForm.jsx       # used for both Add and Edit
│   │   │   └── NotFound.jsx
│   │   ├── styles/
│   │   │   └── index.css
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   ├── .env.example
│   └── package.json
│
└── README.md
```

---

## Installation

### Prerequisites
- Node.js 18+
- MongoDB running locally, or a MongoDB Atlas connection string

### 1. Clone / unzip the project

```bash
cd mini-crm
```

### 2. Install backend dependencies

```bash
cd server
npm install
cp .env.example .env
# edit .env with your own MONGO_URI and JWT_SECRET
```

### 3. Install frontend dependencies

```bash
cd ../client
npm install
cp .env.example .env
# edit .env if your API runs on a different port
```

### 4. Seed a default admin + sample leads (optional but recommended)

```bash
cd ../server
npm run seed
```

This creates:
- Admin: `admin@minicrm.com` / `Admin@123` (configurable via `.env`)
- 5 sample leads across different statuses and sources

---

## Environment Variables

**server/.env**

| Variable | Description | Example |
|---|---|---|
| `PORT` | Port the API listens on | `5000` |
| `NODE_ENV` | Environment | `development` |
| `MONGO_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/mini_crm` |
| `JWT_SECRET` | Secret used to sign JWTs — use a long random string | `replace_this...` |
| `JWT_EXPIRES_IN` | JWT expiry | `7d` |
| `JWT_COOKIE_EXPIRES_DAYS` | Cookie expiry in days | `7` |
| `CLIENT_URL` | Frontend origin, used for CORS | `http://localhost:5173` |
| `ADMIN_NAME` / `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Used only by the seed script | — |

**client/.env**

| Variable | Description | Example |
|---|---|---|
| `VITE_API_URL` | Base URL of the backend API | `http://localhost:5000/api` |

---

## Running the Project

Open two terminals.

**Terminal 1 — backend**
```bash
cd server
npm run dev
```
Runs on `http://localhost:5000`.

**Terminal 2 — frontend**
```bash
cd client
npm run dev
```
Runs on `http://localhost:5173`.

Then visit `http://localhost:5173/login` and sign in with the seeded admin credentials.

---

## API Documentation

Base URL: `http://localhost:5000/api`

### Auth

| Method | Route | Access | Description |
|---|---|---|---|
| POST | `/auth/register` | Public | Create a new admin |
| POST | `/auth/login` | Public | Log in, returns JWT + sets httpOnly cookie |
| POST | `/auth/logout` | Private | Clears the auth cookie |
| GET | `/auth/me` | Private | Returns the logged-in admin's profile |

### Leads

| Method | Route | Access | Description |
|---|---|---|---|
| GET | `/leads` | Private | List leads — supports `search`, `status`, `source`, `sort` (`newest`/`oldest`), `page`, `limit` |
| GET | `/leads/stats` | Private | Dashboard counts (total, new, contacted, qualified, converted, lost, overdueFollowUps) |
| GET | `/leads/:id` | Private | Get a single lead |
| POST | `/leads` | Private | Create a lead |
| PUT | `/leads/:id` | Private | Update a lead |
| DELETE | `/leads/:id` | Private | Delete a lead |
| PATCH | `/leads/:id/status` | Private | Update lead status |
| PATCH | `/leads/:id/followup` | Private | Set/update follow-up date, or mark complete |
| POST | `/leads/:id/notes` | Private | Add a note |
| PUT | `/leads/:id/notes/:noteId` | Private | Update a note |
| DELETE | `/leads/:id/notes/:noteId` | Private | Delete a note |

### Public Contact Form

| Method | Route | Access | Description |
|---|---|---|---|
| POST | `/contact` | Public | Accepts `name`, `email`, `phone`, `company`, `message`, `source`. Automatically creates a Lead. Re-submissions from an existing email are appended as a note instead of creating a duplicate. |

**Example request:**
```bash
curl -X POST http://localhost:5000/api/contact \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Arjun Kumar",
    "email": "arjun@example.com",
    "phone": "9876543210",
    "company": "Kumar Textiles",
    "message": "Interested in your automation package.",
    "source": "Website"
  }'
```

---

## Security

- **Helmet** — sensible default HTTP security headers
- **Rate limiting** — 300 req/15min globally, 20 req/15min on `/api/auth/login` specifically
- **express-mongo-sanitize** — strips `$`/`.` operators from user input to prevent NoSQL injection
- **bcrypt** — passwords are hashed, never stored in plaintext
- **JWT** — stateless auth via httpOnly cookie (falls back to Bearer token for API clients)
- **CORS** — locked to `CLIENT_URL`
- **Input validation** — required fields, email format, duplicate-email checks on both lead creation and the public contact form

---

## Screenshots

> Add screenshots of the running app here once deployed locally:

- `docs/screenshots/login.png`
- `docs/screenshots/dashboard.png`
- `docs/screenshots/leads-list.png`
- `docs/screenshots/lead-details.png`

---

## What's New in v2.0

This upgrade layers a full CRM UI/UX overhaul on top of the original app **without changing any existing routes, breaking any feature, or requiring a data migration** (new fields have safe defaults).

- **Sidebar** — collapses to icon-only on desktop (persisted in `localStorage`), opens as an overlay on mobile, fixed toggle/close behavior.
- **Navbar** — notification bell with unread badge, `Ctrl/Cmd+K` quick search, dark/light theme toggle, profile dropdown with a Settings shortcut.
- **Dashboard** — 8 KPI cards (incl. Conversion Rate, Overdue Follow-ups) with trend indicators and hover animation, 4 Recharts visualizations (status pie, source doughnut, monthly bar, conversion line), a Recent Activity timeline, and a color-coded Upcoming Follow-ups widget.
- **Leads table** — avatar initials, priority badge, assigned-to, last-updated columns; CSV / Excel / PDF export.
- **Advanced search** — status, source, priority, assigned user, company, created-date range, follow-up-date range.
- **Lead Details** — redesigned into cards: Lead Profile, Company Information, Status, Follow-ups, Communication History & Notes, Files (attach by name + URL), and a full Activity Timeline.
- **New pages** — Analytics (funnel, weekly stats, most active month, top sources), Calendar (month grid of follow-ups), Settings (profile, change password, theme, notification preferences).
- **Notifications** — computed from live lead data (overdue/today follow-ups, new leads, conversions), unread badge, "mark all read," preferences configurable in Settings.
- **Theme** — full dark/light mode, remembered across sessions.
- **Polish** — loading skeletons, richer empty states, glassmorphism-inspired cards, hover/focus states, responsive down to mobile.

### Backend additions (non-breaking)
- `Lead` model: added `priority` (Low/Medium/High, default Medium), `assignedTo` (default "Unassigned"), `files` (name/url/uploadedAt) — all optional with defaults, existing leads are unaffected.
- New `Activity` model + `logActivity` util — every create/update/delete/status/follow-up/note action now writes a timeline entry.
- `GET /api/leads/analytics` — funnel, monthly/weekly aggregates, top sources, most active month.
- `GET /api/leads/:id/activities` — per-lead activity timeline.
- `POST /api/leads/:id/files` / `DELETE /api/leads/:id/files/:fileId` — file reference attachments.
- `GET /api/leads/stats` — extended with `conversionRate`, `todayFollowUps`, `tomorrowFollowUps`, `recentActivity`.
- `GET /api/leads` — extended with `priority`, `assignedTo`, `company`, `dateFrom/dateTo`, `followUpFrom/followUpTo` filters (all additive, existing params unchanged).
- `PUT /api/auth/profile`, `PUT /api/auth/change-password` — for the new Settings page.

### New frontend dependencies
Added to `client/package.json`: `recharts`, `xlsx`, `jspdf`, `jspdf-autotable`. Run `npm install` in `client/` again after pulling this update.

### Testing checklist
- [ ] Login still works; unauthenticated users are redirected
- [ ] Sidebar collapses/expands on desktop and persists on reload; mobile overlay opens/closes correctly
- [ ] Dashboard KPIs and all 4 charts render with seeded data
- [ ] Leads list: search, status/source filters, advanced filters (priority, assigned to, company, date ranges), sort, pagination all still work
- [ ] CSV / Excel / PDF export downloads a file matching the current page of leads
- [ ] Add/Edit Lead: priority and assigned-to fields save correctly
- [ ] Lead Details: status chips, priority chips, follow-up save/complete, notes CRUD, file attach/remove, activity timeline all update live
- [ ] Analytics page loads funnel, weekly stats, top sources, most active month
- [ ] Calendar page shows follow-ups on the correct day and month navigation works
- [ ] Settings: profile update, password change, theme toggle (persists on reload), notification preference toggles (persist)
- [ ] Notification bell shows correct counts and "mark all read" clears the badge
- [ ] Public `POST /api/contact` still creates leads without authentication

---

## License

MIT License — free to use, modify, and distribute for personal or commercial projects.
