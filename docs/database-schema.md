# ClinicFlow Database Schema

The database uses MongoDB collections managed by Mongoose. ObjectId references connect records.

## Collections

### User
- `name`, `email` (unique), `password` (bcrypt hash, excluded from normal queries)
- `role`: `admin`, `doctor`, `receptionist`
- `phone`, `clinic`, `isActive`
- timestamps

### Clinic
- `name`, `phone`, `email`, `address`, optional unique `code`
- timestamps

### Patient
- `name`, `dateOfBirth`, `gender`, `phone`, `email`, `address`
- `emergencyContact`, `medicalHistory`, `allergies`
- `clinic`, `createdBy`
- timestamps; text index on name and phone

### Appointment
- `patient` → Patient
- `doctor` → User
- `appointmentDate`, `durationMinutes`, `reason`, `notes`
- `status`: scheduled, confirmed, checked-in, completed, cancelled, no-show
- `clinic`, `createdBy`
- timestamps; doctor/date index supports overlap checks

### Prescription
- `patient` → Patient
- `doctor` → User
- optional `appointment` → Appointment
- `diagnosis`, `medicines[]` (name, dosage, frequency, duration, instructions)
- `advice`, `notes`, `clinic`
- timestamps; patient/createdAt index

### FollowUp
- `patient` → Patient
- `doctor` → User
- optional `prescription` → Prescription and `appointment` → Appointment
- `followUpDate`, `reason`, `notes`
- `status`: pending, completed, cancelled
- `completedAt`, `clinic`
- timestamps; status/date and patient indexes

### Payment
- `patient` → Patient
- optional `appointment` → Appointment
- `amount`, `method`, `status`, `description`, `invoiceNumber`
- `clinic`, `recordedBy`
- timestamps

### AuditLog and Notification
Supporting schemas are included for recording user actions and in-app notifications. They are foundation models; no complete audit/notification workflow is exposed in the current UI.

## Tenant separation

Business records carry a `clinic` reference and patient, appointment, payment, prescription and follow-up queries are scoped to the authenticated user's clinic where applicable. The first registered account creates the initial demo clinic. Subsequent public registrations are assigned to that clinic for the team demonstration.

For a real multi-clinic SaaS, replace public staff registration with administrator-issued invitations and enforce clinic membership at every read/write boundary.
