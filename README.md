# ClinicFlow

ClinicFlow is a full-stack MERN clinic management application for managing patients, appointments, prescriptions, follow-ups, payments and clinic analytics.

## Modules

| Module | Features |
|---|---|
| Authentication | Registration, login, JWT authentication, protected routes and role-based access |
| Dashboard | Live patient, appointment, follow-up and monthly collection statistics |
| Patients | Create, search, edit and delete patient records, including medical history and allergies |
| Appointments | Booking, status updates and doctor/time-slot conflict prevention |
| Prescriptions | Diagnosis, multiple medicines, prescription history and optional follow-up creation |
| Follow-ups | Schedule, edit, complete, cancel, reopen and view overdue follow-ups |
| Billing | Consultation payments, payment methods, invoice references and pending/paid status |
| Analytics | Patient and appointment metrics, collections and monthly revenue data |

## Technology

- Frontend: React, Vite, React Router, Axios
- Backend: Node.js, Express 5
- Database: MongoDB Atlas, Mongoose
- Authentication: JWT and bcryptjs
- Deployment: Vercel (separate frontend and backend projects)

## Project structure

```text
ClinicFlow/
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── features/
│   │   ├── hooks/
│   │   ├── routes/
│   │   └── services/
│   └── .env.example
├── server/
│   ├── api/                 # Vercel serverless entry point
│   ├── src/
│   │   ├── config/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── modules/
│   │   ├── routes/
│   │   └── utils/
│   └── .env.example
├── docs/
└── package.json
```

## Run locally

### Requirements

- Node.js 20.19+ or 22.12+
- npm
- MongoDB Atlas database or local MongoDB

### 1. Configure backend

```bash
cd server
npm install
```

Copy `server/.env.example` to `server/.env` and set:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

Keep `.env` private. Never commit database credentials or JWT secrets.

### 2. Configure frontend

```bash
cd client
npm install
```

Copy `client/.env.example` to `client/.env.development`:

```env
VITE_API_URL=http://localhost:5000
```

The frontend appends `/api/v1` automatically.

### 3. Start the application

Open two terminals.

Terminal 1:

```bash
cd server
npm run dev
```

Terminal 2:

```bash
cd client
npm run dev
```

Open the Vite URL, normally `http://localhost:5173`.

## First account and roles

- The first registered account is automatically assigned the `admin` role.
- Subsequent registrations may select `doctor` or `receptionist`.
- Public registration cannot assign the admin role.
- Create the first admin account before registering clinic staff.
- For the demo setup, users are assigned to the initial clinic record.

Use fictional patient information for demonstrations. Do not enter real patient data into an unapproved deployment.

## API

Base URL: `/api/v1`

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | API/database health |
| POST | `/auth/register` | Register account |
| POST | `/auth/login` | Login |
| GET | `/auth/me` | Current user |
| GET, POST | `/patients` | List/create patients |
| GET, PUT, DELETE | `/patients/:id` | Read/update/delete patient |
| GET, POST | `/appointments` | List/book appointments |
| PUT, DELETE | `/appointments/:id` | Update/delete appointment |
| GET, POST | `/prescriptions` | List/create prescriptions |
| GET | `/prescriptions/history/:patientId` | Patient prescription history |
| GET, POST | `/followups` | List/create follow-ups |
| GET | `/followups/summary` | Follow-up counts |
| GET, PUT | `/followups/:id` | Read/update follow-up |
| PATCH | `/followups/:id/status` | Update follow-up status |
| GET, POST | `/payments` | List/record payments |
| PUT, DELETE | `/payments/:id` | Update/delete payment |
| GET | `/dashboard/stats` | Dashboard metrics |
| GET | `/analytics` | Clinic analytics |

All endpoints except `/health`, `/auth/register` and `/auth/login` require `Authorization: Bearer <token>`.

All responses use the standard envelope:

```json
{
  "success": true,
  "message": "Request completed successfully",
  "data": {}
}
```

## Vercel deployment

Deploy the frontend and backend as separate Vercel projects.

### Backend project

- Import the repository.
- Set the Root Directory to `server`.
- The included `server/vercel.json` routes requests to `api/index.js`.
- Add these Environment Variables in Vercel:
  - `MONGO_URI` — production MongoDB Atlas connection string
  - `JWT_SECRET` — a long, random secret
  - `JWT_EXPIRES_IN` — `7d`
  - `CLIENT_URL` — exact deployed frontend origin, without a trailing slash
  - `NODE_ENV` — `production`
- Deploy and verify `https://YOUR-SERVER.vercel.app/api/v1/health`.

### Frontend project

- Import the same repository as a separate Vercel project.
- Set the Root Directory to `client`.
- Framework preset: Vite.
- Add `VITE_API_URL` with the backend origin only, for example `https://your-server.vercel.app`.
- Deploy and verify login and API requests.

If you change environment variables, redeploy the corresponding project. For multiple frontend origins, `CLIENT_URL` may contain a comma-separated list of exact origins.

### MongoDB Atlas

- Create a production database and database user.
- Use the connection string as `MONGO_URI`.
- Configure Atlas Network Access for your deployment environment. Avoid leaving unrestricted network access enabled longer than necessary.
- Do not put the MongoDB URI in frontend variables.

## Important production notes

This repository is a project/demo implementation, not a certified clinical records system. Before real clinic use, add an audited staff-invitation flow, password reset, stricter request validation and rate limiting, comprehensive automated tests, encrypted backups, retention policies, stronger audit logging, and a formal privacy/security review. Payment records are manual records only; no real payment gateway is connected.

## Team ownership

- Shadaf (Team Lead): project setup, authentication, dashboard, integration and deployment.
- Aayushi: patient management.
- Ankit Singh Rajput: appointment management.
- Lakshay: prescriptions and follow-ups.
- Uday Singh: billing and analytics.

The consolidated implementation brings the assigned modules into one integrated application. It does not imply that each original teammate personally authored the consolidated changes.
