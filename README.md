# DevTrack — Job & Internship Application Tracker

DevTrack is a full-stack **MERN** (MongoDB, Express.js, React.js, Node.js) web application with **JWT authentication** that helps students and developers organize, track, and analyze their job and internship applications in one place instead of scattered spreadsheets.

---

## Practical Problem Solved

Applying to multiple companies makes it easy to lose track of application statuses, follow-up dates, compensation notes, job URLs, and interview conversion rates. DevTrack provides a private, authenticated workspace with persistent MongoDB storage, live pipeline analytics, dual Grid/Kanban views, and CSV export.

---

## Features & Functionality

- **Authentication & User Validation:**
  - Dedicated **Sign In / Create Account** page with tab switching and password visibility toggle.
  - Client-side and server-side validation for full name (min 2 chars), email format, password length (min 6 chars), confirm password match, and duplicate email checks (`409 Conflict`).
  - Passwords hashed with `bcryptjs` and sessions secured with JWT (`Authorization: Bearer <token>`), isolating each user's applications in MongoDB.
- **Create, Edit & Delete Applications (CRUD):** Track company name, role, status (`Wishlist`, `Applied`, `Interview`, `Offer`, `Rejected`), priority (`Low`, `Medium`, `High`), work mode (`Remote`, `Hybrid`, `Onsite`), location, compensation, applied date, follow-up reminder date, skill tags, job posting URL, and notes.
- **Dual View Mode (Grid & Kanban Board):** Switch between a detailed card grid and a 5-column Kanban pipeline board grouped by status.
- **Quick Status Updates:** Move applications across stages directly from any card (`PATCH /api/applications/:id/status`).
- **Search, Filter & Sort:** Search across company, role, location, or skill tags; filter by status, work mode, and priority; sort by newest, oldest, company name, or follow-up date.
- **Live Pipeline Analytics:** MongoDB `$group` aggregation (`GET /api/applications/stats`) computes total tracked applications, active interviews, offers, response rate, upcoming/overdue follow-ups, and a visual pipeline distribution bar.
- **Sample Data & CSV Export:** One-click **Load 5 Sample Applications** for new accounts and **Export CSV** for filtered results.

---

## Technologies Used

- **Frontend:** React.js (v19), Vite, Axios, Framer Motion, Lucide React
- **Backend:** Node.js, Express.js, JWT (`jsonwebtoken`), `bcryptjs`, CORS, dotenv
- **Database:** MongoDB, Mongoose
- **Testing:** Node.js built-in test runner (`node --test`) against MongoDB

---

## Application Architecture

```text
devtrack-mern/
├── server/
│   ├── config/db.js                  # MongoDB connection helper
│   ├── controllers/
│   │   ├── authController.js         # Register, login, and current user profile
│   │   └── applicationController.js  # User-scoped CRUD, filtering, seed & stats
│   ├── middleware/
│   │   ├── authMiddleware.js         # JWT verification (protect)
│   │   ├── errorHandler.js           # Centralized JSON error responses
│   │   └── validateObjectId.js       # ObjectId format guard
│   ├── models/
│   │   ├── User.js                   # User schema, email/password validation & hashing
│   │   └── Application.js            # Application schema scoped to User
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── applicationRoutes.js
│   ├── tests/api.test.js             # Integration tests (Auth + API + MongoDB)
│   ├── app.js                        # Express app setup
│   ├── index.js                      # Server entry point
│   └── .env.example
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AuthPage.jsx          # Login & Register UI with field validation
│   │   │   ├── StatsBar.jsx          # Animated KPI cards & pipeline distribution bar
│   │   │   ├── InsightsRow.jsx       # Upcoming follow-ups & stage quick-filters
│   │   │   ├── FilterBar.jsx         # Search, filters, sort & Grid/Board toggle
│   │   │   ├── ApplicationCard.jsx   # Priority, follow-up alert, tags & status
│   │   │   ├── KanbanBoard.jsx       # 5-column status board
│   │   │   └── ApplicationFormModal.jsx
│   │   ├── services/api.js           # Axios client with Bearer token interceptor
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── .env.example
├── .gitignore
└── README.md
```

### API Endpoints

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Health check |
| `POST` | `/api/auth/register` | Public | Register user with validation |
| `POST` | `/api/auth/login` | Public | Authenticate user and return JWT |
| `GET` | `/api/auth/me` | Bearer | Get current authenticated user |
| `GET` | `/api/applications` | Bearer | List user applications (`search`, `status`, `workMode`, `priority`, `sort`) |
| `GET` | `/api/applications/stats` | Bearer | Aggregated pipeline metrics & follow-ups |
| `POST` | `/api/applications/seed` | Bearer | Load 5 sample applications (when empty) |
| `GET` | `/api/applications/:id` | Bearer | Get single application by ID |
| `POST` | `/api/applications` | Bearer | Create a new application |
| `PUT` | `/api/applications/:id` | Bearer | Update an existing application |
| `PATCH` | `/api/applications/:id/status` | Bearer | Quick-update application status |
| `DELETE` | `/api/applications/:id` | Bearer | Delete an application |

---

## Setup & Installation

### Prerequisites
- Node.js (v20+ recommended)
- MongoDB running locally on `mongodb://127.0.0.1:27017` (or a MongoDB Atlas connection string)

### 1. Clone the Repository
```bash
git https://github.com/manas-tiwari9/DEV-Track
cd dev-track
```

### 2. Backend Setup
```bash
cd server
npm install
```
Create `server/.env` (you can copy `server/.env.example`):
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/devtrack
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d
```

### 3. Frontend Setup
```bash
cd ../client
npm install
```
Create `client/.env` (you can copy `client/.env.example`):
```env
VITE_API_BASE_URL=http://localhost:5000
```

---

## Running the Application

Open two terminals:

**Terminal 1 — Start Backend:**
```bash
cd server
npm run dev
```

**Terminal 2 — Start Frontend:**
```bash
cd client
npm run dev
```

Then open the URL printed by Vite (typically `http://localhost:5173`).

### Seed Sample Data (Optional)
Populate a demo account (`demo@devtrack.app` / `Password123`) with 6 sample job & internship applications:
```bash
cd server
npm run seed
```

### Running Tests
Ensure MongoDB is running, then run the backend integration test suite:
```bash
cd server
npm test
```

---

## Screenshots / Demonstration

> - Login / Create Account page with validation
![alt text](<Screenshots/Screenshot 2026-12-27 225126.png>)
> - Dashboard overview (stats + pipeline distribution + Grid view)
![alt text](<Screenshots/Screenshot 2026-12-27 225141.png>)
> - Kanban board view & Add/Edit modal
![alt text](<Screenshots/Screenshot 2026-12-27 225155.png>)

---

## Known Limitations

- Password reset via email (SMTP) is not included in this version.
- Kanban columns use status dropdowns on cards rather than drag-and-drop.
- Compensation is stored as a flexible display string (e.g., `18 LPA`, `$120k`) rather than normalized currency/numeric fields for range sorting.

---

## AI Development Experience (Code0 VS Code Extension)

During development, the [Code0 VS Code Extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0) was used across five core areas of the application:

1. **User Authentication & Password Hashing (`server/models/User.js`, `server/controllers/authController.js`)**
   - *How Code0 helped:* Assisted in designing the Mongoose user schema, email regex validation, `bcryptjs` pre-save hook, and JWT signing.
   - *Independently verified:* Tested invalid registration payloads (`400`), duplicate emails (`409`), wrong passwords (`401`), and valid login (`200`) via `npm test`.
   - *Outcome:* Secure authentication flow with clear validation messages.

2. **User-Scoped REST API & MongoDB Aggregation (`server/controllers/applicationController.js`)**
   - *How Code0 helped:* Helped scope all queries to `req.user._id` and build the `$group` pipeline plus upcoming follow-up count.
   - *Independently verified:* Verified unauthenticated requests return `401` and all 9 integration tests pass against `devtrack_test`.
   - *Outcome:* Private per-user data isolation and accurate live analytics.

3. **Login/Register Page with Client-Side Validation (`client/src/components/AuthPage.jsx`)**
   - *How Code0 helped:* Assisted in building the dual-mode Sign In / Register form with inline field errors, password visibility toggle, and demo credential helper.
   - *Independently verified:* Tested malformed emails, short passwords, and mismatched confirm-password inputs in the UI.
   - *Outcome:* Immediate feedback before network requests are sent.

4. **Kanban Board, Insights Row & CSV Export (`client/src/components/KanbanBoard.jsx`, `InsightsRow.jsx`, `App.jsx`)**
   - *How Code0 helped:* Assisted in structuring the 5-column Kanban board, upcoming follow-ups panel, stage quick-filter pills, and CSV export helper.
   - *Independently verified:* Ran `npm run build` (`vite build`) cleanly and tested switching between Grid and Board views.
   - *Outcome:* Practical dashboard for managing job and internship pipelines.

5. **Neumorphic Styling & Subtle Motion (`client/src/index.css`, `client/src/App.css`, `StatsBar.jsx`)**
   - *How Code0 helped:* Helped organize CSS design tokens (`#E4E9EE` surface, dual shadows, Nunito font) and Framer Motion count-up and view transitions.
   - *Independently verified:* Verified production bundle build (`vite build`) and tested hover, press, and reduced-motion behavior.
   - *Outcome:* Cohesive, tactile UI with smooth transitions.
