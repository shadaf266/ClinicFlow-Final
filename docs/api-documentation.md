# ClinicFlow API Documentation

Base path: `/api/v1`

Authenticated requests use `Authorization: Bearer <JWT>`. Responses use `{ success, message, data }`.

## Public
- `GET /health`
- `POST /auth/register` — `{ name, email, password, role?, phone? }`
- `POST /auth/login` — `{ email, password }`
- `GET /auth/me` — authenticated

## Patients
- `GET /patients?search=&page=1&limit=10`
- `POST /patients` — `{ name, phone, email?, dateOfBirth?, gender?, address?, emergencyContact?, medicalHistory?, allergies? }`
- `GET /patients/:id`
- `PUT /patients/:id`
- `DELETE /patients/:id`

## Appointments
- `GET /appointments?date=YYYY-MM-DD&status=&patient=&page=1&limit=20`
- `POST /appointments` — `{ patient, appointmentDate, durationMinutes?, reason?, notes?, doctor? }`
- `PUT /appointments/:id` — status, appointmentDate, durationMinutes, reason or notes
- `DELETE /appointments/:id`

Statuses: `scheduled`, `confirmed`, `checked-in`, `completed`, `cancelled`, `no-show`.

## Prescriptions (admin/doctor)
- `GET /prescriptions?page=1&limit=10&patient=`
- `POST /prescriptions` — `{ patient, appointment?, diagnosis, medicines: [{ name, dosage, frequency, duration?, instructions? }], advice?, notes?, followUpDate? }`
- `GET /prescriptions/history/:patientId`

## Follow-ups (admin/doctor)
- `GET /followups?status=&patient=&page=1&limit=10`
- `GET /followups/summary`
- `POST /followups` — `{ patient, followUpDate, reason, notes?, prescription?, appointment? }`
- `GET /followups/:id`
- `PUT /followups/:id`
- `PATCH /followups/:id/status` — `{ status: "pending" | "completed" | "cancelled" }`
- `DELETE /followups/:id` — admin only

## Billing and analytics
- `GET /payments?status=&page=1&limit=20`
- `POST /payments` — `{ patient, amount, method?, status?, description?, appointment? }`
- `PUT /payments/:id` — `{ status?, method? }`
- `DELETE /payments/:id`
- `GET /dashboard/stats`
- `GET /analytics`

Payment methods: `cash`, `upi`, `card`, `other`. Payment statuses: `paid`, `pending`, `refunded`.

## Error responses

Errors return `{ success: false, message, data: null }`. Common status codes are 400 (validation), 401 (missing/invalid token), 403 (role restriction), 404 (not found), 409 (appointment conflict), and 500 (server error).
