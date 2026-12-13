# ClinicFlow Project Workflow

## Team ownership

- Shadaf (Team Lead): project setup, authentication, dashboard, integration, deployment.
- Aayushi: patient management.
- Ankit Singh Rajput: appointment management.
- Lakshay: prescriptions and follow-up management.
- Uday Singh: billing and analytics.

## Main workflow

1. Register the first account; it becomes the clinic administrator.
2. Register doctor and receptionist accounts for the initial clinic.
3. Sign in as a receptionist to register patients and book appointments.
4. The receptionist's appointment is assigned to the first active doctor account in the clinic.
5. Sign in as a doctor to review appointments and create prescriptions.
6. A prescription may create a follow-up automatically when a follow-up date is supplied.
7. The doctor or administrator manages pending, completed, cancelled and overdue follow-ups.
8. The receptionist or doctor records consultation payments.
9. Dashboard and analytics metrics are calculated from persisted MongoDB records.

## Integration conventions

- API base path: `/api/v1`.
- API response envelope: `success`, `message`, `data`.
- Authentication: JWT bearer token.
- Database references use MongoDB ObjectIds.
- Dates are stored as MongoDB Date values and returned as ISO timestamps.
- Use the shared API client in `client/src/services/api.js`.

## Development checks

- Test authentication and role restrictions.
- Verify patient CRUD and search.
- Verify overlapping appointments for the same doctor are rejected.
- Verify prescription and follow-up patient references.
- Verify billing totals use paid payments only.
- Verify the production frontend origin is listed in backend `CLIENT_URL`.
