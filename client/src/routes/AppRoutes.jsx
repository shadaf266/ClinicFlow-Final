import { Routes, Route, Navigate } from "react-router-dom";
import Login from "../features/auth/Login";
import Register from "../features/auth/Register";
import Dashboard from "../features/dashboard/Dashboard";
import PrescriptionForm from "../features/prescriptions/PrescriptionForm";
import PrescriptionList from "../features/prescriptions/PrescriptionList";
import FollowUpList from "../features/followups/FollowUpList";
import FollowUpForm from "../features/followups/FollowUpForm";
import MainLayout from "../components/layout/MainLayout";
import ProtectedRoute from "./ProtectedRoute";
import RoleRoute from "./RoleRoute";
import Patients from "../features/patients/Patients";
import PatientProfile from "../features/patients/PatientProfile";
import Appointments from "../features/appointments/Appointments";
import Billing from "../features/billing/Billing";
import Analytics from "../features/analytics/Analytics";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Everything below requires login */}
      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/patients" element={<Patients />} />
          <Route path="/patients/:id" element={<PatientProfile />} />
          <Route path="/appointments" element={<Appointments />} />
          <Route path="/billing" element={<Billing />} />
          <Route path="/analytics" element={<Analytics />} />

          {/* Doctor and admin only (matches the backend) */}
          <Route element={<RoleRoute allowedRoles={["admin", "doctor"]} />}>
            <Route path="/prescriptions" element={<PrescriptionList />} />
            <Route path="/prescriptions/new" element={<PrescriptionForm />} />
            <Route path="/followups" element={<FollowUpList />} />
            <Route path="/followups/new" element={<FollowUpForm />} />
            <Route path="/followups/:id/edit" element={<FollowUpForm />} />
          </Route>
        </Route>
      </Route>
    </Routes>
  );
}