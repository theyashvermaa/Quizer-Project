<p align="center">
  <img src="client/public/logo.png" alt="Quizer Logo" width="120" height="120" />
</p>

<h1 align="center">Quizer.</h1>

<p align="center">
  <strong>Create. Assign. Evaluate.</strong><br />
  A full-stack, multi-group Quiz &amp; Assessment Management Platform with server-synced timers, real-time alerts, live WebRTC proctoring, and MongoDB analytics.
</p>

<p align="center">
  <a href="https://quizer-project-iota.vercel.app"><strong>Live Demo »</strong></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16-black?logo=next.js" alt="Next.js 16" />
  <img src="https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=black" alt="React 19" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-38bdf8?logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/Express-5-000000?logo=express" alt="Express 5" />
  <img src="https://img.shields.io/badge/MongoDB-Mongoose_9-47A248?logo=mongodb&logoColor=white" alt="MongoDB" />
  <img src="https://img.shields.io/badge/Socket.io-v4-010101?logo=socket.io" alt="Socket.io" />
</p>

---

## Overview

**Quizer** is built for teachers, trainers, and organizations who want structured control over classrooms, timed assessments, fairness, and grading — not just a personal trivia app.

Every group, quiz, attempt, and real-time notification room is isolated by its creator (`createdBy`), so multiple admins can run independent batches and assessments safely on a single platform.

---

## Key Features

### For Admins / Creators
- **Group Management:** Create multiple groups/batches with auto-generated unique `inviteCode`s, view members, and remove students.
- **Flexible Quiz Builder:** Full-width builder supporting:
  - **MCQ** questions (2+ options, multi-line/code block text preserved)
  - **Numeric** questions (**exact** value or **min–max range** with floating-point tolerance)
  - Global marks for all questions **or** custom per-question marks
  - Custom duration, deadline, tab-switch limit (`maxTabSwitches`), and unique `accessCode`
- **Publish & Result Controls:** Keep quizzes as drafts until ready, publish/unpublish anytime, and toggle `showResults` to control when students see scores.
- **Lazy-Loaded Analytics & Answer Key:** On-demand MongoDB `$facet` aggregation pipeline computes participation rate, completion rate, average/highest/lowest scores *(excluding disqualified attempts)*, and per-question accuracy.
- **Real-Time Alerts:** Live Socket.io notifications (toast popups + navbar bell log) whenever a student submits, switches tabs, or gets disqualified.
- **Live WebRTC Proctoring Grid:** Monitor active students' camera & microphone streams in real time with per-student mute/unmute controls.

### For Students
- **Join Groups:** Enter an instructor's `inviteCode` to join a classroom and unlock its published quizzes.
- **Unified Quizzes View:** Browse available/upcoming quizzes alongside previously attempted assessments in one tab.
- **Pre-Quiz Instructions Gate:** Access code verification checks eligibility *without* starting the timer — the countdown begins only after agreeing to the rules.
- **Camera & Mic Check + Draggable PiP:** Mandatory webcam/microphone gate with a draggable, mirrored self-preview window during the exam.
- **Focused Exam Environment:**
  - Server-synced countdown timer with automatic submit at `0:00`
  - Auto-saving MCQ & debounced numeric answers (with pre-submit flush)
  - **Mark for Review** + color-coded **Solved / Review / Not Solved** question navigator
  - Tab-switch tracking (`0/3 → 3/3`) and a **30-second away timer** that auto-disqualifies if exceeded
  - Disqualified attempts are still auto-graded and recorded for the admin, while staying excluded from class averages and hidden from students when `showResults` is off.

### Platform & UX
- **Role-Based Auth:** Sign up as **Student** or **Admin / Creator** with JWT authentication, bcrypt password hashing, and enforced strong-password rules (8+ chars, uppercase, lowercase, number, special character).
- **Edit Profile:** Update display name and password (with live checklist & show/hide toggles) directly in the app.
- **First-Time Onboarding Tour:** Interactive 5-step walkthrough tailored for both Admins and Students.
- **Light & Dark Themes:** Warm beige, golden yellow, and espresso brown in Light Mode; deep espresso, gold, and bronze in Dark Mode — persisted across reloads and available inside the quiz window.
- **Scroll-Scrubbed Landing SPA:** Unified `#home`, `#about`, and `#contact` experience with smooth scroll-linked reveals and a working **Web3Forms** Contact Us form.
- **Responsive Loading & Anti-Spam UX:** Top progress bar, shimmer skeletons, quiz-themed save loader, and automatic request-duration button locking.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | Next.js 16 (App Router, JS), React 19, Tailwind CSS v4, Framer Motion, Axios, Lucide React, Socket.io Client |
| **Backend** | Node.js, Express 5, Mongoose 9, MongoDB Atlas, Socket.io v4, JSON Web Tokens, bcryptjs, dotenv, cors |
| **Contact Email** | Web3Forms (client-side HTTPS API with honeypot spam check) |
| **Proctoring** | Peer-to-peer WebRTC (`STUN`) signaled over authenticated Socket.io |

---

## Project Structure

```text
Quizer-Project/
├── server/                        # Express 5 + Mongoose + Socket.io backend
│   ├── server.js                  # Entry point (HTTP server, routes, Socket.io init)
│   ├── config/
│   │   ├── db.js                  # MongoDB Atlas connection
│   │   └── socket.js              # JWT Socket.io auth, admin rooms & WebRTC signaling
│   ├── middleware/
│   │   └── authMiddleware.js      # JWT protect + role authorize middleware
│   ├── models/                    # User, Group, Quiz, Attempt schemas
│   ├── controllers/               # auth, group, quiz, attempt controllers
│   ├── routes/                    # /api/auth, /api/groups, /api/quizzes, /api/attempts
│   └── utils/
│       └── passwordValidator.js   # Strong password rule checker
├── client/                        # Next.js 16 (App Router) frontend
│   ├── public/                    # logo.png, hero-student.jpg
│   └── src/
│       ├── lib/api.js             # Axios instance with JWT & loader interceptors
│       ├── context/               # Theme, Loading, Auth, Notification providers
│       ├── components/            # HomeSPA, Navbar, StudentProctor, OnboardingTour, etc.
│       └── app/                   # /, /login, /register, /profile, /admin/*, /student/*
├── CONTEXT.md                     # Detailed architecture & developer notes
└── README.md
```

---

## Local Development Setup

### Prerequisites
- **Node.js** 18+ (LTS recommended)
- **MongoDB Atlas** database (or local MongoDB instance)
- **Web3Forms** access key (optional, for the Contact Us form — free at [web3forms.com](https://web3forms.com))

### 1. Clone the repository
```bash
git clone https://github.com/theyashvermaa/Quizer-Project.git
cd Quizer-Project
```

### 2. Configure the backend (`server/`)
```bash
cd server
npm install
```
Create `server/.env`:
```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/QuizerDB
JWT_SECRET=your_long_random_hex_secret
CLIENT_URL=http://localhost:3000
```
Start the backend:
```bash
npm run dev
```
Verify at `http://localhost:5000/api/health`.

### 3. Configure the frontend (`client/`)
Open a second terminal:
```bash
cd client
npm install
```
Create `client/.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY=your_web3forms_access_key
```
Start the frontend:
```bash
npm run dev
```
Open `http://localhost:3000`.

> **Tip (Windows DNS):** If `mongodb+srv://` fails locally with `querySrv ECONNREFUSED`, switch your DNS to `8.8.8.8` / `1.1.1.1` or use MongoDB Atlas's standard non-SRV (`mongodb://`) connection string.

---

## REST API Overview

| Group | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| **Health** | `GET /api/health` | Public | Server & DB health check |
| **Auth** | `POST /api/auth/register` | Public | Register as `student` or `admin` |
| | `POST /api/auth/login` | Public | Authenticate and receive JWT |
| | `GET /api/auth/me` | Auth | Fetch current user profile |
| | `PATCH /api/auth/profile` | Auth | Update name and/or password |
| **Groups** | `POST /api/groups` | Admin | Create group with unique `inviteCode` |
| | `GET /api/groups` | Auth | List owned (admin) or joined (student) groups |
| | `POST /api/groups/join` | Student | Join group via `inviteCode` |
| | `GET /api/groups/:id` | Member/Owner | View group details & members |
| | `DELETE /api/groups/:id/members/:memberId` | Admin Owner | Remove a member from a group |
| **Quizzes** | `POST /api/quizzes` | Admin | Create draft quiz with unique `accessCode` |
| | `GET /api/quizzes` | Auth | List own quizzes (admin) or published group quizzes (student) |
| | `GET /api/quizzes/:id` | Member/Owner | Quiz details (`?includeQuestions=true` for admin key) |
| | `GET /api/quizzes/:id/analytics` | Admin Owner | MongoDB `$facet` quiz analytics |
| | `POST /api/quizzes/:id/verify-code` | Student | Verify access code without starting timer |
| | `PATCH /api/quizzes/:id` | Admin Owner | Update quiz / publish / toggle `showResults` |
| | `DELETE /api/quizzes/:id` | Admin Owner | Delete a quiz |
| **Attempts** | `POST /api/attempts/start` | Student | Start or resume a timed attempt |
| | `GET /api/attempts/my` | Student | List student's attempts |
| | `GET /api/attempts/quiz/:quizId` | Admin Owner | List all submissions for a quiz |
| | `GET /api/attempts/:attemptId` | Student/Admin | Fetch a single attempt |
| | `PATCH /api/attempts/:attemptId/answer` | Student Owner | Auto-save MCQ or numeric answer |
| | `POST /api/attempts/:attemptId/submit` | Student Owner | Submit & auto-grade attempt |
| | `POST /api/attempts/:attemptId/tab-switch` | Student Owner | Record tab switch / 30s away timeout |

---

## Real-Time Events (Socket.io)

All socket connections are authenticated via JWT (`socket.handshake.auth.token`).

- **Admin notification room (`admin:<userId>`):** `quiz:submitted`, `quiz:tab_switch`, `quiz:disqualified`
- **WebRTC proctoring room (`proctor:admin:<quizId>`):** `proctor:join-admin`, `proctor:leave-admin`, `proctor:active-students`, `proctor:student-ready`, `proctor:student-joined`, `proctor:student-left`, `proctor:student-leave`, `proctor:offer`, `proctor:answer`, `proctor:ice-candidate`

---

## Deployment

Because Quizer uses persistent **Socket.io** connections for live alerts and WebRTC signaling, deploy the backend on a long-running Node host (not serverless):

1. **MongoDB Atlas:** Allow network access (`0.0.0.0/0` for Render/Railway free tiers).
2. **Backend (`server/`) on [Render](https://render.com) or [Railway](https://railway.app):**
   - Root Directory: `server`
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Environment Variables: `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`
3. **Frontend (`client/`) on [Vercel](https://vercel.com):**
   - Root Directory: `client`
   - Framework Preset: `Next.js`
   - Environment Variables:
     - `NEXT_PUBLIC_API_URL=https://<your-backend-url>/api`
     - `NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY=<your-web3forms-key>`
4. **Update CORS:** Set `CLIENT_URL=https://<your-frontend-url>` (no trailing slash) on Render/Railway and redeploy. Both hosts provide **HTTPS**, which is required for camera/microphone access and WebRTC.

---

## Security & Scaling Notes

- Answer keys (`correctIndex`, `correctNumber`, `numericMin`, `numericMax`) are marked `select: false` in MongoDB and never sent to students.
- Student passwords are salted and hashed with `bcryptjs` and never returned by API queries (`select: false`).
- Peer-to-peer WebRTC works best for small batches (~4–8 concurrent streams). Larger live-proctored cohorts should use an SFU such as LiveKit or Mediasoup.
- Never commit `.env` or `.env.local` files to version control.

---

## Author

Built by **Yash Verma** ([@theyashvermaa](https://github.com/theyashvermaa)).
