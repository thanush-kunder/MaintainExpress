# MaintainXpress – Maintenance Workflow Platform

[![Stack](https://img.shields.io/badge/Stack-MERN-blue.svg)](https://github.com)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](https://opensource.org/licenses/MIT)
[![Node](https://img.shields.io/badge/Node.js-v18%2B-brightgreen.svg)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-18.3-blue.svg)](https://reactjs.org/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-v3.4-38B2AC.svg)](https://tailwindcss.com/)

MaintainXpress is an enterprise-grade maintenance workflow and complaint management platform designed for apartment complexes, student hostels, commercial buildings, and office facilities. It centralizes maintenance requests, manages the full complaint lifecycle, dispatches specialist technicians, and provides transparent real-time tracking with in-app and email notifications.

---

## 1. System Architecture

MaintainXpress is built on the **MERN** technology stack with a clean separation of concerns:

- **Database**: MongoDB (via Mongoose) with automatic embedded MongoDB fallback (`mongodb-memory-server`) for zero-config demonstration.
- **Backend**: Express.js REST API on Node.js with JWT authentication, bcrypt password hashing, and Multer file upload handling.
- **Frontend**: React.js 18 with Vite, React Router v6, Tailwind CSS (with persistent dark/light mode), and Lucide React icons.
- **Communication & Notifications**:
  - In-app notification center with read/unread tracking and real-time badge updates.
  - Transactional email dispatch powered by Nodemailer (configured via standard SMTP environment variables, with graceful fallback to Ethereal test accounts).

```
MaintainXpress/
├── client/                     # Frontend React application (Vite)
│   ├── src/
│   │   ├── components/         # Navbar, ProgressTracker, RequestDetailModal, StatusBadge, etc.
│   │   ├── context/            # AuthContext, ThemeContext, NotificationContext
│   │   ├── pages/              # Dashboard, RaiseIssue, MyRequests, TrackRequest, MaintenanceTeamDashboard, Profile, Login, Register
│   │   ├── services/           # Axios API client with interceptors
│   │   ├── App.jsx             # Route definitions & protection
│   │   └── main.jsx
│   ├── index.html
│   ├── tailwind.config.js
│   └── package.json
│
├── server/                     # Backend Node.js & Express API
│   ├── config/                 # db.js (MongoDB + Memory fallback), seed.js
│   ├── controllers/            # authController, requestController, technicianController, notificationController
│   ├── middleware/             # auth.js (JWT validation, roles), upload.js (Multer)
│   ├── models/                 # User, MaintenanceRequest, Technician, Notification
│   ├── routes/                 # authRoutes, requestRoutes, technicianRoutes, notificationRoutes
│   ├── utils/                  # emailService.js (Nodemailer), idGenerator.js (MXP-XXXX)
│   ├── uploads/                # Stored maintenance complaint photographs
│   ├── test_workflow.js        # Automated end-to-end integration test suite
│   ├── server.js               # Application entry point
│   ├── .env.example
│   └── package.json
│
├── .gitignore
└── README.md
```

---

## 2. Key Features

### Authentication & Role-Based Access Control
- User registration with validation, confirmation matching, role selection (`resident`, `student`, `employee`, `manager`), and property binding.
- Secure password hashing using `bcryptjs` (salt rounds: 10).
- Stateless session management using JSON Web Tokens (JWT) stored in client localStorage.
- Role-based middleware ensuring tenant isolation (residents only see their tickets; managers oversee building-wide queues and dispatching).
- 1-click Demo Login buttons on the login screen for instant evaluation.

### Main Dashboard
- High-level metric cards: **Total Requests**, **Pending Requests**, **In Progress**, and **Completed Requests**.
- Quick action shortcuts: **Raise New Issue**, **View My Requests**, and **Track Maintenance Status**.
- Recent maintenance activity table with status badges, priority levels, and instant modal inspection.
- Visual category breakdown showing distribution across facility systems (Electrical, Plumbing, HVAC, etc.).

### Raise a Maintenance Issue
- User-friendly request form capturing:
  - Issue Title
  - Category (Electrical, Plumbing, Internet/Wi-Fi, Cleaning, Furniture, Air Conditioning, Water Supply, Security, Other)
  - Detailed Description (with character count)
  - Location / Room / Apartment Number
  - Priority (Low, Medium, High, Emergency)
  - Photo attachment (JPG, JPEG, PNG, WEBP up to 5MB) with instant live preview and size validation.
- Generates unique human-readable tracking IDs (e.g. `MXP-4821`).
- Sets initial status to **Pending** and immediately dispatches alerts to the facility team.

### Maintenance Team & Manager Console
- Dedicated command center restricted to facility managers.
- Complete maintenance queue with multi-faceted filtering by **Category**, **Priority**, and **Status**.
- **Technician Assignment**:
  - Live technician roster displaying specialization, active workload, and contact phone.
  - Modal to assign or reassign tickets with automatic timestamp recording.
- **Status Lifecycle Workflow**:
  - `Pending` → `Assigned` → `In Progress` → `Completed` (also supports `Rejected` or `Cancelled`).
  - Ability to log maintenance notes and technical remarks.
- Notifies the reporting tenant automatically upon assignment and status transitions.

### 4-Stage Visual Progress Tracker
- Interactive stepper tracking tickets across 4 milestones:
  1. **Request Submitted** (Initial logging into queue)
  2. **Technician Assigned** (Specialist assigned with profile & phone)
  3. **Work in Progress** (Diagnosis & physical repair)
  4. **Issue Resolved** (Completed and verified)
- Milestone timestamps and remarks log.

### Dual-Channel Notification System
1. **In-App Notifications**:
   - Bell icon with unread count badge in the top-right header.
   - Interactive dropdown showing notification messages, timestamps, and direct link to the affected ticket.
   - Mark individual or all notifications as read.
2. **Email Notifications (Nodemailer)**:
   - When a ticket is submitted: Sends detailed alert to `MAINTENANCE_TEAM_EMAIL` with issue details, reporter contact, priority, and photo link.
   - When status or technician is updated: Sends notification email to the resident's registered email address.
   - Graceful fallback: Never halts database transactions if SMTP is unreachable.

### Professional UI & Responsive Design System
- Modern SaaS aesthetic built with Tailwind CSS.
- **Dark Mode / Light Mode Toggle**: Seamlessly switches themes throughout the entire website, storing the preference in `localStorage`.
- Fully responsive across desktop, tablet, and mobile with dedicated mobile navigation drawer.

---

## 3. Pre-Seeded Demo Accounts

The database auto-seeds sample accounts on first boot for testing:

| Role | Email Address | Password | Property / Unit |
| :--- | :--- | :--- | :--- |
| **Facility Manager** | `manager@maintainxpress.com` | `Password123!` | Skyline Heights Complex (Suite 101) |
| **Resident Tenant** | `resident@maintainxpress.com` | `Password123!` | Skyline Heights Complex (Apt 4B) |

*Tip: The Login page includes 1-click demo login buttons to authenticate instantly without manual typing.*

---

## 4. Single Local Server Quickstart (Recommended)

You only need **ONE** command to run both the frontend and backend together on a single port:

```bash
cd MaintainXpress
npm start
```

That's it! Open your browser at:
👉 **[http://localhost:5000](http://localhost:5000)**

- **Web Application**: `http://localhost:5000`
- **REST API Base**: `http://localhost:5000/api`
- **Health Check**: `http://localhost:5000/api/health`

---

## 5. Detailed Installation & Setup (Alternative)

1. Navigate to the `server` directory:
   ```bash
   cd MaintainXpress/server
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create your `.env` configuration file:
   ```bash
   cp .env.example .env
   ```
   Configure the following environment variables in `server/.env`:
   ```env
   PORT=5000
   NODE_ENV=development
   MONGODB_URI=mongodb://127.0.0.1:27017/maintainxpress
   JWT_SECRET=maintainxpress_super_secure_jwt_secret_token_key_2026

   # Email / Nodemailer Configuration (Optional)
   # Leave empty to use auto-generated Ethereal test accounts
   SMTP_HOST=
   SMTP_PORT=587
   SMTP_SECURE=false
   SMTP_USER=
   SMTP_PASS=
   SMTP_FROM="MaintainXpress Dispatch" <notifications@maintainxpress.com>
   MAINTENANCE_TEAM_EMAIL=facility.lead@maintainxpress.com
   ```

4. Start the backend server:
   ```bash
   # Development mode with watch
   npm run dev

   # Or standard production mode
   npm start
   ```
   The backend will be live at `http://localhost:5000/api`.

---

### Frontend Setup

1. Open a new terminal and navigate to the `client` directory:
   ```bash
   cd MaintainXpress/client
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the Vite development server:
   ```bash
   npm run dev
   ```

4. Open your browser and navigate to:
   ```
   http://localhost:5173
   ```

---

## 5. Running Automated QA Tests

MaintainXpress includes an end-to-end integration test suite verifying all 15 core workflows:

```bash
cd MaintainXpress/server
node test_workflow.js
```

### Verified Test Suite Results:
```
--- Starting MaintainXpress Comprehensive QA Verification ---
1. Checking Health Check endpoint...                     [PASS]
2. Testing Facility Manager Login...                     [PASS]
3. Testing New User Registration...                      [PASS]
4. Testing Duplicate Email Rejection...                  [PASS]
5. Testing Maintenance Request Submission...             [PASS]
6. Testing My Requests retrieval...                      [PASS]
7. Testing In-App Notification Generation on Submit...   [PASS]
8. Testing Manager Overview & Technicians List...        [PASS]
9. Testing Manager Assigning Technician...               [PASS]
10. Testing Status Update to "In Progress"...            [PASS]
11. Testing Resident Remark Threading...                 [PASS]
12. Testing Work Order Completion...                     [PASS]
13. Testing Public / Resident Tracking by ID...          [PASS]
14. Checking In-App Notifications delivery...            [PASS]
15. Testing Dashboard Overview Stats Calculation...      [PASS]

======================================================
 QA Verification Summary: 23 PASSED, 0 FAILED
======================================================
```

---

## 6. REST API Reference

### Authentication (`/api/auth`)
- `POST /api/auth/register` - Register a new resident, student, employee, or manager.
- `POST /api/auth/login` - Authenticate credentials and receive JWT bearer token.
- `GET /api/auth/me` - Get profile of authenticated user.
- `PUT /api/auth/profile` - Update user's name, phone, building, and unit.

### Maintenance Requests (`/api/requests`)
- `GET /api/requests/stats/overview` - Dashboard metrics, status totals, and category breakdown.
- `GET /api/requests/my` - List logged-in user's requests (with search, status, category, and priority filters).
- `GET /api/requests` - List all building maintenance requests *(Manager only)*.
- `POST /api/requests` - Submit new complaint with optional photograph upload (`multipart/form-data`).
- `GET /api/requests/:id` - Get single request details by ID or Request ID (e.g. `MXP-4821`).
- `PUT /api/requests/:id/assign` - Assign technician to ticket *(Manager only)*.
- `PUT /api/requests/:id/status` - Transition ticket status *(Manager only)*.
- `POST /api/requests/:id/remarks` - Add comment or maintenance remark.

### Technicians (`/api/technicians`)
- `GET /api/technicians` - List all technicians with availability and active workload.
- `GET /api/technicians/:id` - View technician profile and assigned work history.
- `POST /api/technicians` - Register a new technician *(Manager only)*.
- `PUT /api/technicians/:id` - Update technician details or availability *(Manager only)*.

### Notifications (`/api/notifications`)
- `GET /api/notifications` - Retrieve in-app notifications and unread counter.
- `PUT /api/notifications/:id/read` - Mark specific notification as read.
- `PUT /api/notifications/read-all` - Mark all user notifications as read.

---

## 7. Security Implementations

- **JWT Bearer Authentication**: Enforced via `verifyToken` middleware on all private API endpoints.
- **Role-Based Authorization**: `isManager` middleware gates technician assignment and team-wide queues.
- **Password Protection**: Passwords salted and hashed with `bcryptjs` before MongoDB persistence; excluded from JSON responses.
- **Input Validation**: Sanitization and field validation for registration, ticket creation, and remarks.
- **Upload Validation**: File extension and MIME type restrictions (JPEG, PNG, WEBP) capped at 5MB limit.
- **Data Isolation**: Resident users are restricted to viewing only their own submitted maintenance tickets.
- **Environment Isolation**: All sensitive credentials (JWT secret, SMTP credentials, MongoDB URI) managed via `.env`.

---

## 8. License

Distributed under the MIT License. See `LICENSE` for more information.
