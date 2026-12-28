  # Quizer — Agent Context & Project Reference

> **Purpose:** Single source of truth for any AI coding agent or developer resuming work on **Quizer**. Read this file before making changes so you stay aligned with the architecture, branding, user preferences, and completed progress.

---

## 1. Identity, Preferences & Collaboration Rules

- **Official app name:** **`Quizer`** *(do **NOT** use the old name `QuizForge`)*.
- **Tagline:** *Create. Assign. Evaluate.*
- **Product vision:** Multi-group, multi-creator SaaS-style Quiz & Assessment Management Platform (not a personal trivia app).
- **Placeholder policy:** Always use **generic placeholders** (e.g., `"Group A"`, `"Assessment – Test 01"`). Do **NOT** put specific college names or specific subject names in UI placeholders.
- **No unnecessary helper hints in UI inputs:** Keep form labels and placeholders clean and minimal (e.g., `"Type your question here..."`).
- **Title Case rule:** Use **Title Case** (First Letter Of Each Word Capitalized) on headings, subheadings, card descriptions, and subtitle sentences across the app (do not apply CSS `text-transform: capitalize` globally so emails, codes, and abbreviations stay intact).
- **Collaboration style:**
  - The user enjoys learning by doing. When asked to guide/mentor, follow **what → why (role in Quizer) → step-by-step how** (hints, no full file dumps).
  - When the user explicitly asks you to implement or fix something (`"do X"`, `"fix this"`, `"you do these changes"`), implement it directly and cleanly.
  - When asked to `"check <file>"`, review without modifying files unless asked.
- **Theme / Brand Colors (CSS variables in `client/src/app/globals.css`):**
  - **Light Mode (`:root`):** Warm **beige** (`#e6d7b9` bg, `#f3e8d0` surface, `#cbb692` border), **espresso brown** text (`#342317`), **coffee brown** accent (`#6f4e37`), **golden yellow** primary (`#eab308`).
  - **Dark Mode (`[data-theme="dark"]`):** Deep **warm espresso** (`#14100c` bg, `#201913` surface, `#3a2f25` border), **warm cream** text (`#f7efe2`), **bronze** accent (`#c28e5c`), **gold** primary (`#facc15`).
  - **Contrast rules:**
    - Primary yellow buttons always use dark espresso text: `bg-primary text-[#2b1d12]`.
    - Small inline labels, links, and icons use `text-accent` (instead of `text-primary`) for crisp Light Mode readability.
- **Logo & Favicon:**
  - Main logo PNG: `client/public/logo.png` (rendered via `BrandLogo.js` — `150×150` on home page, `70×70` on navbar with 3D spring hover).
  - Favicon: `client/src/app/icon.png` (tightly cropped `256×256` 32-bit RGBA PNG; do **not** replace with a non-RGBA `.ico`).

---

## 2. Tech Stack

- **Backend (`server/`):**
  - Node.js (CommonJS), **Express 5**, **Mongoose 9**, **MongoDB Atlas**
  - Auth: `bcryptjs`, `jsonwebtoken` (JWT Bearer token)
  - Real-time & Proctoring Signaling: `socket.io` (v4)
  - Dev tooling: `dotenv`, `cors`, `nodemon`
- **Frontend (`client/`):**
  - **Next.js 16 (App Router, JavaScript — no TypeScript)**, **React 19**
  - **Tailwind CSS v4** (`@theme inline` + CSS variables)
  - Animations: **Framer Motion** (`framer-motion`)
  - HTTP & Realtime: `axios`, `socket.io-client`
  - Icons: `lucide-react`
- **Running locally (two terminals):**
  - Backend: `cd server && npm run dev` → `http://localhost:5000`
  - Frontend: `cd client && npm run dev` → `http://localhost:3000`

---

## 3. Environment Variables (Names Only — Never Commit Secrets)

- **`server/.env`:**
  - `PORT` (default `5000`)
  - `MONGO_URI` (MongoDB Atlas URI with database name, e.g. `.../QuizerDB`)
  - `JWT_SECRET` (random hex secret)
  - `CLIENT_URL` (optional, defaults to `http://localhost:3000` for Socket.io CORS)
- **`client/.env.local`:**
  - `NEXT_PUBLIC_API_URL` (`http://localhost:5000/api`)
  - `NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY` (public Web3Forms access key for Contact Us form)

---

## 4. Project Structure

```text
Quizer Project/
├── CONTEXT.md
├── .gitignore
├── server/
│   ├── server.js                      # Express app + http.createServer + initSocket + routes
│   ├── package.json
│   ├── config/
│   │   ├── db.js                      # Mongoose connection (exports connectDB function)
│   │   └── socket.js                  # Socket.io JWT auth, admin rooms, WebRTC signaling
│   ├── middleware/
│   │   └── authMiddleware.js          # protect + authorize(...roles)
│   ├── models/
│   │   ├── User.js                    # name, email, password (select:false, min 8), role
│   │   ├── Group.js                   # name, description, createdBy, inviteCode, members[]
│   │   ├── Quiz.js                    # settings + embedded MCQ/Numeric questions[]
│   │   └── Attempt.js                 # answers[], status, score, tabSwitchCount, timer
│   ├── controllers/
│   │   ├── authController.js          # register, login, getMe, updateProfile
│   │   ├── groupController.js         # create, list, detail, join, removeMember
│   │   ├── quizController.js          # CRUD, lazy questions, verify-code, $facet analytics
│   │   └── attemptController.js       # start/resume, saveAnswer, submit, tab-switch, lists
│   ├── routes/
│   │   ├── authRoutes.js              # /api/auth
│   │   ├── groupRoutes.js             # /api/groups
│   │   ├── quizRoutes.js              # /api/quizzes
│   │   └── attemptRoutes.js           # /api/attempts
│   └── utils/
│       └── passwordValidator.js       # 8+ chars, upper, lower, number, special char
└── client/
    ├── AGENTS.md                      # Auto-generated by next dev — do NOT delete
    ├── package.json
    ├── public/
    │   └── logo.png
    └── src/
        ├── lib/
        │   └── api.js                 # Axios instance, JWT interceptor, loader hooks
        ├── context/
        │   ├── ThemeContext.js        # light/dark via data-theme + localStorage
        │   ├── LoadingContext.js      # Top golden progress bar, instant skeleton, click-lock
        │   ├── AuthContext.js         # user, loading, login, register, logout, updateUser
        │   └── NotificationContext.js # Admin-only Socket.io connection, toasts, bell alerts
        ├── components/
        │   ├── BrandLogo.js           # PNG logo with 3D spring hover lift/tilt
        │   ├── CurrentYear.js         # Client component for Next 16 safe dynamic © year
        │   ├── InteractiveBackground.js # Framer Motion grid, 3 orbs, cursor spotlight
        │   ├── InteractiveTitle.js    # Per-letter 3D pop-up with yellow→brown gradient
        │   ├── HomeSPA.js             # Unified Home + About + Contact scroll-scrubbed SPA
        │   ├── ScrollReveal.js        # Framer Motion useScroll+useTransform scrub wrapper
        │   ├── Navbar.js              # Role-based tabs + scroll spy, Admin Bell, Profile menu
        │   ├── OnboardingTour.js      # First-time interactive walkthrough (Admin & Student)
        │   ├── PasswordInput.js       # Password field with eye show/hide toggle
        │   ├── PasswordRequirements.js # Live green checklist for strong password rules
        │   ├── ProtectedRoute.js      # Auth + role redirect guard (renders PageSkeleton)
        │   ├── QuizLoader.js          # Animated A/B/C/D option-tiles loader
        │   ├── Skeleton.js            # Warm shimmer CardGrid/List/Detail/Page skeletons
        │   ├── StudentProctor.js      # Camera/mic permission gate + WebRTC sender
        │   └── ThemeToggle.js         # Sun/Moon theme switcher
        └── app/
            ├── globals.css            # Palette vars, shimmer keyframes, global button:disabled
            ├── icon.png               # Cropped 256×256 RGBA favicon
            ├── layout.js              # Providers: Theme → Loading → Auth → Notification
            ├── loading.js             # Global route skeleton
            ├── page.js                # Renders HomeSPA (Home + About + Contact SPA)
            ├── about/page.js          # Redirects to /#about
            ├── contact/page.js        # Redirects to /#contact
            ├── login/page.js
            ├── register/page.js
            ├── profile/page.js        # Edit name + change password (admin & student)
            ├── admin/
            │   ├── loading.js
            │   ├── page.js            # Admin dashboard (all 3 cards linked)
            │   ├── groups/page.js     # Create & list groups, copy inviteCode
            │   ├── groups/[id]/page.js # Members list & remove member
            │   ├── quizzes/page.js    # List, copy accessCode, publish/unpublish, delete
            │   ├── quizzes/new/page.js # Full-width MCQ/Numeric (exact/range) Quiz Builder
            │   ├── quizzes/[id]/page.js # Controls, submissions, lazy analytics & answer key
            │   └── quizzes/[id]/proctor/page.js # Live WebRTC multi-student video grid
            └── student/
                ├── loading.js
                ├── page.js            # Student dashboard
                ├── groups/page.js     # Join group via inviteCode + joined groups
                ├── quizzes/page.js    # Available/Upcoming + Previously Attempted merged
                ├── quizzes/[id]/attempt/page.js # Instructions → Cam/Mic gate → Exam
                └── attempts/page.js   # Direct attempt history route (still supported)
```

---

## 5. Database Models

- **`User`** (`server/models/User.js`):
  - `name`, `email` (unique, lowercase), `password` (`minlength: 8`, `select: false`, bcrypt hashed in Mongoose v9 `pre('save')` without `next`), `role` (`'admin' | 'student'`, default `'student'`), `timestamps`.
  - Instance method: `matchPassword(enteredPassword)`.
  - Note: Public signup allows choosing `'student'` or `'admin'` (strictly allow-listed; defaults to `'student'`). Every group/quiz/socket room is isolated by `createdBy` so an admin only manages their own content.
- **`Group`** (`server/models/Group.js`):
  - `name`, `description`, `createdBy` (`ObjectId → User`), `inviteCode` (unique, uppercase, 8 hex chars), `members` (`[ObjectId → User]`), `timestamps`.
- **`Quiz`** (`server/models/Quiz.js`):
  - `title`, `description`, `createdBy` (`ObjectId → User`), `group` (`ObjectId → Group`), `accessCode` (unique, uppercase, 8 hex chars), `durationMinutes`, `deadline`, `isPublished` (default `false`), `showResults` (default `false`), `maxTabSwitches` (default `3`, `min: 1`), `questions` (embedded `[questionSchema]`), `timestamps`.
  - **`questionSchema`:**
    - `type`: `'mcq' | 'numeric'` (default `'mcq'`)
    - `text`: multi-line preserved (`whitespace-pre-wrap` on frontend)
    - `options`: `[String]` (required ≥ 2 only for `'mcq'`)
    - `correctIndex`: `Number`, `select: false` (for `'mcq'`)
    - `correctNumber`: `Number`, `select: false` (for exact `'numeric'`)
    - `numericMin` / `numericMax`: `Number`, `select: false` (for range `'numeric'`, validates `min <= max`)
    - `marks`: `Number`, `default: 1`, `min: 1`
- **`Attempt`** (`server/models/Attempt.js`):
  - `quiz` (`ObjectId → Quiz`), `student` (`ObjectId → User`), `answers` (`[{ questionId, selectedIndex, numericAnswer }]`, `_id: false`), `status` (`'in_progress' | 'submitted' | 'disqualified'`), `score`, `totalMarks`, `tabSwitchCount` (default `0`), `startedAt`, `expiresAt`, `submittedAt`, `timestamps`.
  - **Compound unique index:** `{ quiz: 1, student: 1 }` (`unique: true`).

---

## 6. REST API Endpoints

### Auth (`/api/auth`)
- `POST /register` — public; enforces strong password (8+, lower, upper, number, special char); accepts allow-listed `role` (`'student'` or `'admin'`, defaults to `'student'`).
- `POST /login` — public; does **not** enforce new strength rules on existing accounts.
- `GET /me` — `protect`; returns `{ id, name, email, role }`.
- `PATCH /profile` — `protect`; updates `name` and/or `password` (requires `currentPassword` + strong `newPassword`); `email` and `role` cannot be changed.

### Groups (`/api/groups`, all protected)
- `POST /` — `admin`; creates group with unique `inviteCode`.
- `GET /` — both; admin sees own groups, student sees joined groups.
- `POST /join` — `student`; joins group via `inviteCode` (`404` invalid, `409` duplicate).
- `GET /:id` — owner admin or member.
- `DELETE /:id/members/:memberId` — owner admin only.

### Quizzes (`/api/quizzes`, all protected)
- `POST /` — `admin`; verifies admin owns target `group`; auto-generates `accessCode`; starts as draft (`isPublished: false`).
- `GET /` — both; admin sees own quizzes; student sees only published quizzes from joined groups with `-accessCode -questions`.
- `GET /:id/analytics` — `admin` owner; MongoDB `Attempt.aggregate()` with `$match` + `$facet` (`statusCounts`, `scoreStats` excluding disqualified, `submittedAnswers` with `$unwind`). Computes participation rate, completion rate, avg/high/low, and per-question answered/unanswered/accuracy %.
- `POST /:id/verify-code` — `student`; verifies group membership, published, deadline, and `accessCode` **without** starting an attempt/timer (powers Pre-Quiz Instructions screen).
- `GET /:id` — owner admin (lazy: excludes `questions` unless `?includeQuestions=true`, which selects all answer keys!) OR published-group student (`-accessCode -questions`).
- `PATCH /:id` — owner admin; explicit allow-list (never overwrites `createdBy` or `accessCode`); blocks publishing or emptying questions on a published quiz with `0` questions.
- `DELETE /:id` — owner admin.

### Attempts (`/api/attempts`, all protected)
- `POST /start` — `student`; validates published, membership, deadline, `accessCode`; resumes existing `in_progress` attempt or creates new one with `expiresAt = min(now + durationMinutes, quiz.deadline)`.
- `GET /my` — `student`; hides `score`/`totalMarks` when `quiz.showResults === false`.
- `GET /quiz/:quizId` — owner admin; all attempts populated with student `name email`.
- `GET /:attemptId` — student owner or quiz's admin owner (hides score from student if `showResults === false`).
- `PATCH /:attemptId/answer` — student owner; validates timer (`expiresAt`), question membership, and `selectedIndex` or finite `numericAnswer`.
- `POST /:attemptId/submit` — student owner; grades via shared `calculateAttemptScore()` (MCQ, exact numeric, range numeric with `1e-9` float tolerance), emits Socket.io `quiz:submitted` to admin, respects `showResults`.
- `POST /:attemptId/tab-switch` — student owner; increments `tabSwitchCount` in MongoDB, disqualifies at `>= quiz.maxTabSwitches` **or** immediately when `{ reason: 'away_timeout', awaySeconds }` is sent (> 30s outside tab). Grades saved answers into MongoDB (still excluded from averages, and **not** leaked to student if `showResults === false`), emits `quiz:tab_switch` or `quiz:disqualified`.

### Contact (Client-Side via Web3Forms)
- `HomeSPA.js` posts directly to `https://api.web3forms.com/submit` with `NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY` and a hidden `botcheck` honeypot (free Web3Forms accounts block server-side Node.js calls via Cloudflare).

### Health
- `GET /api/health` — returns `{ success: true, message, database }`.

---

## 7. Real-Time (Socket.io) & WebRTC Proctoring

- **Authentication:** `io.use((socket, next) => ...)` verifies `socket.handshake.auth.token` with `JWT_SECRET` and attaches `socket.user`.
- **Admin notifications room:** `admin:${userId}` (no space after `:`).
  - Events emitted by backend: `quiz:submitted`, `quiz:tab_switch`, `quiz:disqualified`.
  - Consumed by `NotificationContext.js` (admin only; renders live bottom-right toast popups + navbar Bell unread log and exposes `socket` for reuse).
- **WebRTC Signaling (`server/config/socket.js`):**
  - In-memory `activeProctors` map (`quizId → Map<socketId, studentInfo>`), deduplicated by **`studentId`**.
  - Rooms: `proctor:admin:${quizId}`.
  - Events: `proctor:join-admin`, `proctor:leave-admin`, `proctor:active-students`, `proctor:student-joined`, `proctor:student-left`, `proctor:student-ready`, `proctor:student-leave`, `proctor:offer` (admin→student), `proctor:answer` (student→admin), `proctor:ice-candidate` (both).
  - Student (`StudentProctor.js`): `320×240` video + audio, STUN `stun:stun.l.google.com:19302`, muted mirrored self-preview, `track.onended` pause gate, `runIdRef` Strict Mode guard, full `track.stop()` cleanup on unmount.
  - Admin (`admin/quizzes/[id]/proctor/page.js`): reuses `socket` from `NotificationContext`, deduplicates tiles by `studentId`, default-muted feeds with per-student mute/unmute toggle.
  - **Scaling note:** Peer-to-peer WebRTC works smoothly for ~4–8 concurrent students; 40+ concurrent streams would need an SFU (e.g., LiveKit / Mediasoup).

---

## 8. Key Frontend UX Decisions

- **Navbar Tabs (`Navbar.js`):**
  - Logged out: `Home`, `About`, `Contact` (+ `ThemeToggle`, `Sign In`, `Get Started`).
  - Admin: `Home`, `Dashboard`, `Groups`, `Quizzes`, `About`, `Contact` + **Bell** (live alerts) + **Profile dropdown** (stacked `Name` / `Role` → Edit Profile, Theme Toggle, Logout).
  - Student: `Home`, `Dashboard`, `My Groups`, `Quizzes` *(merged with My Attempts)*, `About`, `Contact` + **Profile dropdown**.
- **Loading & Speed:**
  - `LoadingContext.js` runs a non-blocking golden top progress bar + immediate skeleton screen on internal link clicks, backed by `loading.js`, `admin/loading.js`, and `student/loading.js`.
  - Pass `{ skipGlobalLoader: true }` on silent background calls (MCQ/numeric answer auto-save, tab-switch pings).
  - Saving a new quiz displays the animated `A B C D` `QuizLoader` overlay.
  - Admin quiz detail lazy-loads **Analytics** and **Questions & Answer Key** on demand.
- **Anti-spam clicks:** Global `button:disabled`, `button[data-locked="true"]`, `a[data-locked="true"]`, and `body[data-request-busy="true"] button[type="submit"]` dim (`opacity: 0.45`, subtle grayscale) & block pointer events; `LoadingContext` locks the exact clicked button/link for the **entire duration** of any API request or route navigation it triggers, unlocking automatically once complete or failed (15s safety fallback; pure UI toggles stay instant).
- **Exam Flow (`/student/quizzes/[id]/attempt`):**
  1. Access Code modal/input → `POST /api/quizzes/:id/verify-code` (timer NOT started).
  2. **Pre-Quiz Instructions screen** (quiet room, solo, cam/mic on, tab-switch limit, 30s away rule, auto-submit) + agreement checkbox → `POST /api/attempts/start`.
  3. **Camera & Mic Permission Gate** (`StudentProctor.js`, draggable PiP self-preview constrained inside viewport).
  4. Active exam: calm background (no orbs), `<ThemeToggle />`, tab-switch bar (`0/3 → 3/3`), **30s away timer**, server-synced countdown + auto-submit at `0:00`, **Mark for Review** + **Solved / Review / Not Solved** navigator, debounced numeric auto-save + pre-submit flush.
  5. Disqualified or Result screen (`StudentProctor` unmounts immediately, shutting off webcam/mic LED).

---

## 9. Important Gotchas (Do Not Reintroduce)

1. **Windows ISP DNS (`querySrv ECONNREFUSED`):** `mongodb+srv://` fails on some routers/ISPs — fix via `dns.setServers(['8.8.8.8', '1.1.1.1'])`, Windows DNS, or standard non-SRV `mongodb://` URI.
2. **Mongoose v9:** Write `pre('save', async function () { ... })` **without** a `next` parameter. Use `mongoose.Types.ObjectId.isValid()` (NOT `mongoose.Schema.Types.ObjectId.isValid()`).
3. **`aggregate()` ID casting:** Always wrap string IDs in `new mongoose.Types.ObjectId(id)` inside `$match`.
4. **Next.js 16 prerender check:** Do **not** render `new Date()` directly in Server Components (`page.js` uses `<CurrentYear />`).
5. **Next.js `AGENTS.md`:** `client/AGENTS.md` is auto-recreated by `next dev`; leave it alone.
6. **Turbopack `.ico` error:** Embedded non-RGBA PNGs inside `.ico` fail decoding — keep `client/src/app/icon.png` (32-bit RGBA PNG).
7. **React Strict Mode + WebRTC:** Always guard async `getUserMedia()` with a `runIdRef` generation counter so unmount/remount never spawns duplicate ghost sockets/black `SYNCING` tiles.
8. **Express route ordering:** Static paths (`/join`, `/my`, `/start`, `/:id/analytics`, `/:id/verify-code`) must stay **above** dynamic `/:id` / `/:attemptId`.
9. **Never leak answer keys:** Keep `select: false` on `correctIndex`, `correctNumber`, `numericMin`, `numericMax`; keep `-accessCode -questions` for students; keep disqualified scores out of `averageScore` and hidden when `showResults === false`.

---

## 10. Current Status & Possible Next Steps

All **10 planned phases** are built and wired end-to-end. Potential follow-up improvements / deployment tasks:
- Run `npm run build` in `client/` to verify zero production build/lint errors.
- Add backend rate limiting (e.g. `express-rate-limit` on `/api/auth` and `/verify-code` / `/attempts/start`) and centralized Express error middleware.
- Add an **Edit Quiz** form on `/admin/quizzes/[id]` (currently supports Publish, `showResults` toggle, Delete, Analytics, lazy Questions view, and Live Proctoring).
- Add MongoDB indexes (`Group.members`, `Quiz.group`, `Quiz.createdBy`, `Attempt.student`) and ensure Atlas cluster is in a nearby region (e.g., `ap-south-1`).
- Deploy: MongoDB Atlas + Backend (Render / Railway) + Frontend (Vercel / Netlify) with **HTTPS** (required for camera/mic & WebRTC) and matching `CLIENT_URL` / `NEXT_PUBLIC_API_URL`.
- Scale proctoring past ~8 simultaneous streams by swapping peer-to-peer WebRTC for an SFU (LiveKit / Mediasoup).
