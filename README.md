# 🎓 CampusGate — Smart Campus Access & Leave Management System

A full-stack **MERN** application for managing student outings, leave requests, permissions, gate verification, guest entry, and bus tracking — with role-based access control, real-time notifications, and QR code gate passes.

---

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Installation & Setup](#installation--setup)
- [Running the Application](#running-the-application)
- [Seed Data & Login Credentials](#seed-data--login-credentials)
- [API Reference](#api-reference)
- [Workflows](#workflows)
- [Environment Variables](#environment-variables)
- [Folder Structure](#folder-structure)

---

## ✨ Features

### Role-Based Access Control
| Role | Key Capabilities |
|------|-----------------|
| **Admin** | Full control — manage users, students, buses, view all logs |
| **Student** | Apply leave / outing / permission, view requests, gate pass QR |
| **Parent** | Approve/reject child's leave and outing requests |
| **Staff** | Approve leave and permission after parent approval |
| **Security** | Gate verify exit/entry, guest entry, bus timing logs |

### Core Modules
- ✅ **Leave Management** — Student → Parent → Staff → Security workflow
- ✅ **Outing Management** (hostellers only) — Student → Parent → Security workflow
- ✅ **Permission** (college hours) — Student → Staff → Security workflow
- ✅ **QR Code Gate Pass** — Generated after full approval, scannable at gate
- ✅ **Real-time Notifications** — Socket.io push + email (mock/SMTP)
- ✅ **Late Return Alerts** — Auto-checks every 15 min, notifies student + parent
- ✅ **Guest Vehicle Entry** — Log visitor details, vehicle, purpose
- ✅ **Bus Tracking** — Log actual arrival/departure vs scheduled
- ✅ **Audit Logs** — Every action tracked with user, timestamp, IP
- ✅ **File Uploads** — Attach medical certificates to leave requests

---

## 🛠️ Tech Stack

**Backend**
- Node.js + Express.js (MVC architecture)
- MongoDB + Mongoose (ODM)
- JWT authentication + bcryptjs
- Socket.io (real-time notifications)
- Multer (file uploads)
- QRCode (gate pass generation)
- Nodemailer (email notifications)

**Frontend**
- React 18 + Vite
- Tailwind CSS 3 (utility-first styling)
- React Router v6
- Axios (HTTP client with interceptors)
- Socket.io-client
- React Hot Toast (notifications)
- date-fns (date formatting)

---

## 📁 Project Structure

```
campusgate/
├── backend/
│   ├── config/
│   │   └── db.js                  # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── studentController.js
│   │   ├── parentController.js
│   │   ├── staffController.js
│   │   ├── securityController.js
│   │   └── adminController.js
│   ├── middleware/
│   │   ├── auth.js                # JWT protect middleware
│   │   ├── roleCheck.js           # authorize(...roles)
│   │   ├── upload.js              # Multer file upload
│   │   ├── errorHandler.js        # Global error handler
│   │   └── auditLogger.js         # Action audit logging
│   ├── models/
│   │   ├── User.js
│   │   ├── Student.js
│   │   ├── Request.js
│   │   ├── GateLog.js
│   │   ├── GuestEntry.js
│   │   ├── Bus.js
│   │   ├── BusLog.js
│   │   └── AuditLog.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── studentRoutes.js
│   │   ├── parentRoutes.js
│   │   ├── staffRoutes.js
│   │   ├── securityRoutes.js
│   │   └── adminRoutes.js
│   ├── seed/
│   │   └── seeder.js              # Sample data script
│   ├── uploads/                   # Uploaded files
│   ├── utils/
│   │   ├── qrCodeUtil.js          # QR code generation
│   │   ├── notificationUtil.js    # Push + email notifications
│   │   ├── emailUtil.js           # Nodemailer wrapper
│   │   └── alertUtil.js           # Late return monitor
│   ├── .env
│   ├── package.json
│   └── server.js
│
└── frontend/
    ├── public/
    ├── src/
    │   ├── components/
    │   │   ├── common/            # Reusable UI components
    │   │   │   ├── StatusBadge.jsx
    │   │   │   ├── LoadingSpinner.jsx
    │   │   │   ├── EmptyState.jsx
    │   │   │   ├── Modal.jsx
    │   │   │   ├── Pagination.jsx
    │   │   │   └── RequestCard.jsx
    │   │   └── layout/
    │   │       ├── DashboardLayout.jsx
    │   │       ├── Sidebar.jsx
    │   │       └── Navbar.jsx
    │   ├── context/
    │   │   ├── AuthContext.jsx     # Auth state + JWT storage
    │   │   └── SocketContext.jsx   # Socket.io client
    │   ├── hooks/
    │   │   ├── useFetch.js         # Data fetching hook
    │   │   └── useForm.js          # Form state hook
    │   ├── pages/
    │   │   ├── auth/Login.jsx
    │   │   ├── student/           # 6 pages
    │   │   ├── parent/            # 3 pages
    │   │   ├── staff/             # 3 pages
    │   │   ├── security/          # 5 pages
    │   │   └── admin/             # 8 pages
    │   ├── services/
    │   │   └── api.js             # Axios instance + all API calls
    │   ├── utils/
    │   │   └── helpers.js         # Date/status formatting
    │   ├── App.jsx                # Routes + protected routes
    │   ├── index.css              # Tailwind + component classes
    │   └── main.jsx
    ├── index.html
    ├── package.json
    ├── tailwind.config.js
    └── vite.config.js
```

---

## 🔧 Prerequisites

Make sure you have the following installed:

| Tool | Version | Download |
|------|---------|---------|
| Node.js | >= 18.x | https://nodejs.org |
| npm | >= 9.x | Comes with Node.js |
| MongoDB | >= 6.x | https://www.mongodb.com/try/download/community |
| Git | Any | https://git-scm.com |

> **MongoDB must be running locally** on `mongodb://localhost:27017` before starting the backend.

---

## 🚀 Installation & Setup

### 1. Clone / Open the project

```bash
# If you cloned from a repo
cd campusgate

# Or navigate to the project root
cd path/to/campusgate
```

### 2. Install Backend Dependencies

```bash
cd backend
npm install
```

### 3. Configure Environment Variables

The `.env` file is already created at `backend/.env`. Review and update if needed:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/campusgate
JWT_SECRET=campusgate_super_secret_jwt_key_2024
JWT_EXPIRE=7d

# Email (optional — mock logs to console in development)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password

CLIENT_URL=http://localhost:3000
NODE_ENV=development
```

> **Email is optional.** In `NODE_ENV=development`, emails are logged to the console instead of being sent.

### 4. Install Frontend Dependencies

Open a new terminal:

```bash
cd frontend
npm install
```

---

## ▶️ Running the Application

### Step 1 — Start MongoDB

**Windows:**
```bash
# If installed as a service (usually auto-starts)
net start MongoDB

# Or run manually
"C:\Program Files\MongoDB\Server\7.0\bin\mongod.exe"
```

**macOS / Linux:**
```bash
mongod --dbpath /usr/local/var/mongodb
# or
brew services start mongodb-community
```

### Step 2 — Seed the Database (First Time Only)

```bash
cd backend
npm run seed
```

This creates all sample users, students, buses, requests, and gate logs.

> To reset the database: `node seed/seeder.js --destroy` then `npm run seed`

### Step 3 — Start the Backend Server

```bash
cd backend
npm run dev
```

Expected output:
```
MongoDB Connected: localhost
🕐 Late return monitor started (interval: 15 min)
CampusGate server running on port 5000
```

### Step 4 — Start the Frontend Dev Server

Open a **new terminal**:

```bash
cd frontend
npm run dev
```

Expected output:
```
  VITE v5.x.x  ready in 500ms
  ➜  Local:   http://localhost:3000/
```

### Step 5 — Open in Browser

Navigate to: **http://localhost:3000**

---

## 🔑 Seed Data & Login Credentials

After running `npm run seed`, the following accounts are available:

| Role | Email | Password | Notes |
|------|-------|----------|-------|
| **Admin** | admin@campusgate.edu | Admin@123 | Full access |
| **Staff** | staff1@campusgate.edu | Staff@123 | Dr. Ramesh Kumar |
| **Staff** | staff2@campusgate.edu | Staff@123 | Mrs. Priya Nair |
| **Security** | security1@campusgate.edu | Security@123 | Guard Selvam |
| **Security** | security2@campusgate.edu | Security@123 | Guard Balu |
| **Parent** | parent1@campusgate.edu | Parent@123 | Parent of student1 + student4 |
| **Parent** | parent2@campusgate.edu | Parent@123 | Parent of student2 + student5 |
| **Parent** | parent3@campusgate.edu | Parent@123 | Parent of student3 |
| **Student (Hosteller)** | student1@campusgate.edu | Student@123 | Karthik Sharma, CS Dept |
| **Student (Hosteller)** | student2@campusgate.edu | Student@123 | Anitha Raj, Electronics |
| **Student (Day Scholar)** | student3@campusgate.edu | Student@123 | Suresh Menon, Mechanical |
| **Student (Day Scholar)** | student4@campusgate.edu | Student@123 | Deepa Krishnan, CS |
| **Student (Hosteller)** | student5@campusgate.edu | Student@123 | Rahul Verma, Civil |

> **Quick tip:** The login page has clickable quick-fill buttons for all roles.

### Pre-seeded Data Includes
- 3 buses with routes and scheduled timings
- 6 requests in various stages (pending, parent-approved, staff-approved, completed)
- 2 gate logs (one completed, one active)
- 3 guest entries (one exited, two inside)
- 2 bus logs for today

---

## 🌐 API Reference

Base URL: `http://localhost:5000/api`

### Authentication
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/auth/login` | Public | Login, returns JWT |
| GET | `/auth/me` | Private | Get current user |
| PUT | `/auth/change-password` | Private | Change password |
| GET | `/auth/notifications` | Private | Get notifications |
| PUT | `/auth/notifications/read-all` | Private | Mark all read |

### Student Routes (`/students/*`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/students/profile` | Get student profile |
| POST | `/students/requests/leave` | Apply leave (multipart) |
| POST | `/students/requests/outing` | Apply outing (hosteller) |
| POST | `/students/requests/permission` | Apply permission |
| GET | `/students/requests` | Get my requests |
| GET | `/students/requests/:id` | Get request detail |
| PUT | `/students/requests/:id/cancel` | Cancel pending request |
| GET | `/students/gate-logs` | Get my gate logs |

### Parent Routes (`/parent/*`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/parent/children` | Get linked children |
| GET | `/parent/requests` | Get children's requests |
| PUT | `/parent/requests/:id/approve` | Approve request |
| PUT | `/parent/requests/:id/reject` | Reject with reason |
| GET | `/parent/children/:id/history` | Child request history |

### Staff Routes (`/staff/*`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/staff/requests` | All leave/permission requests |
| GET | `/staff/requests/parent-approved` | Parent-approved, awaiting staff |
| PUT | `/staff/requests/:id/approve` | Approve (after parent) |
| PUT | `/staff/requests/:id/reject` | Reject with reason |
| GET | `/staff/students` | All students list |

### Security Routes (`/security/*`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/security/gate/pending` | Approved requests for gate |
| GET | `/security/gate/outside` | Students currently outside |
| GET | `/security/gate/logs` | Gate logs (filter by date) |
| POST | `/security/gate/scan` | Scan QR / search by reg no |
| PUT | `/security/gate/:id/verify-out` | Mark exit |
| PUT | `/security/gate/:id/verify-in` | Mark return |
| POST | `/security/guests` | Add guest entry |
| PUT | `/security/guests/:id/exit` | Mark guest exit |
| GET | `/security/guests` | Get guest entries |
| GET | `/security/buses` | Get all buses |
| POST | `/security/buses/:id/log` | Log bus timing |

### Admin Routes (`/admin/*`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/admin/dashboard` | Dashboard stats |
| POST | `/admin/users` | Create any user |
| GET | `/admin/users` | List users (filter by role) |
| PUT | `/admin/users/:id` | Update user |
| DELETE | `/admin/users/:id` | Delete user |
| POST | `/admin/students` | Create student profile |
| GET | `/admin/students` | List students |
| PUT | `/admin/students/:id/link-parent` | Link student ↔ parent |
| POST | `/admin/buses` | Add bus |
| PUT | `/admin/buses/:id` | Update bus |
| GET | `/admin/requests` | All requests |
| GET | `/admin/gate-logs` | All gate logs |
| GET | `/admin/guest-entries` | All guest entries |
| GET | `/admin/bus-logs` | All bus logs |
| GET | `/admin/audit-logs` | Full audit trail |

---

## 🔄 Workflows

### Leave Flow (All Students)
```
Student applies → Parent approves → Staff approves → QR generated → Security exit → Security return → Completed
```

### Outing Flow (Hostellers Only)
```
Student applies → Parent approves → QR generated → Security exit (OUT time) → Security return (IN time) → Completed
```

### Permission Flow (College Hours)
```
Student applies → Staff approves → QR generated → Security exit → Security return → Completed
```

### Late Return Alert
```
Automated job runs every 15 min → Finds students past expected return → Notifies student (socket + email) → Notifies parent (socket + SMS mock) → Marks request as 'overdue'
```

---

## ⚙️ Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `5000` | Backend server port |
| `MONGO_URI` | `mongodb://localhost:27017/campusgate` | MongoDB connection string |
| `JWT_SECRET` | *(set this to something strong)* | JWT signing secret |
| `JWT_EXPIRE` | `7d` | JWT expiry duration |
| `EMAIL_HOST` | `smtp.gmail.com` | SMTP server host |
| `EMAIL_PORT` | `587` | SMTP port |
| `EMAIL_USER` | — | Email sender address |
| `EMAIL_PASS` | — | Email password / app password |
| `CLIENT_URL` | `http://localhost:3000` | Frontend URL for CORS |
| `NODE_ENV` | `development` | `development` or `production` |

> **Gmail App Password:** If using Gmail, enable 2FA and generate an App Password at https://myaccount.google.com/apppasswords

---

## 🏗️ Production Build

### Backend
```bash
cd backend
NODE_ENV=production npm start
```

### Frontend
```bash
cd frontend
npm run build
# Output in frontend/dist/
```

Serve the `dist/` folder with nginx or any static file server, and point the backend API URL accordingly.

---

## 🐛 Troubleshooting

| Problem | Solution |
|---------|----------|
| `MongoDB connection error` | Ensure MongoDB is running: `mongod` or `net start MongoDB` |
| `Port 5000 already in use` | Change `PORT` in `.env` or kill the process |
| `Cannot find module` | Run `npm install` in both `backend/` and `frontend/` |
| `401 Unauthorized` | Token expired — log out and log back in |
| `QR code not showing` | Request needs full approval (parent + staff where required) |
| `Socket not connecting` | Ensure backend is running on port 5000 |
| `Email not sent` | In dev mode, emails log to console — check terminal output |

---

## 📌 Key Design Decisions

- **JWT stored in localStorage** — simple for demo; use httpOnly cookies in production
- **QR codes as base64 data URLs** — no file storage needed; embedded in DB
- **Email mocked in dev** — set `EMAIL_PASS` to enable real sending
- **Late return monitor** — runs server-side via `setInterval` (use a job queue like Bull in production)
- **File uploads** — stored in `backend/uploads/` (use S3 or similar in production)
- **Socket.io rooms** — each user joins their `userId` room for targeted notifications

---

## 👥 Default Role Capabilities Summary

```
Admin      → Everything
Staff      → View/approve leave & permission (after parent), view students
Parent     → Approve/reject own child's requests
Security   → Gate verify, guest entry, bus logs (read-only bus master)
Student    → Apply requests, view own data, view gate pass QR
Hosteller  → Can apply outing (in addition to leave & permission)
Day Scholar → Cannot apply outing
```

---

*Built with ❤️ — CampusGate v1.0*
#   S m a r t - C a m p u s - S y s t e m  
 