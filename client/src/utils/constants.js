export const TOKEN_KEY = "clinicflow_token";

export const NAV_ITEMS = [
  { label: "Dashboard", path: "/dashboard", icon: "🏠" },
  { label: "Patients", path: "/patients", icon: "🧑‍⚕️" },
  { label: "Appointments", path: "/appointments", icon: "📅" },
  { label: "Prescriptions", path: "/prescriptions", icon: "💊", roles: ["admin", "doctor"] },
  { label: "Follow-ups", path: "/followups", icon: "🔁", roles: ["admin", "doctor"] },
  { label: "Billing", path: "/billing", icon: "💳" },
  { label: "Analytics", path: "/analytics", icon: "📊" },
];