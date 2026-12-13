export default function getPatientName(patient) {
  if (patient && typeof patient === "object") {
    return patient.name || patient.fullName || "Unnamed patient";
  }
  return "—";
}
