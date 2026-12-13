import { useState } from "react";
import { useNavigate } from "react-router-dom";
import PageHeader from "../../components/layout/PageHeader";
import Input from "../../components/common/Input";
import PatientSelect from "../../components/common/PatientSelect";
import { createPrescription } from "../../services/prescriptionService";
import getErrorMessage from "../../utils/getErrorMessage";
import "../../assets/styles/clinical.css";

const FREQUENCIES = [
  "Once daily",
  "Twice daily",
  "Three times daily",
  "Every 8 hours",
  "As needed",
];

const newMedicine = () => ({
  id: crypto.randomUUID(),
  name: "",
  dosage: "",
  frequency: "",
  duration: "",
  instructions: "",
});

export default function PrescriptionForm() {
  const navigate = useNavigate();
  const today = new Date().toISOString().split("T")[0];

  const [form, setForm] = useState({
    patientId: "",
    diagnosis: "",
    advice: "",
    followUpDate: "",
  });
  const [medicines, setMedicines] = useState([newMedicine()]);
  const [errors, setErrors] = useState({ medicines: {} });
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const updateMedicine = (id, field, value) =>
    setMedicines(medicines.map((m) => (m.id === id ? { ...m, [field]: value } : m)));

  const addMedicine = () => setMedicines([...medicines, newMedicine()]);

  const removeMedicine = (id) =>
    setMedicines(medicines.filter((m) => m.id !== id));

  const validate = () => {
    const newErrors = { medicines: {} };
    if (!form.patientId) newErrors.patientId = "Select a patient";
    if (!form.diagnosis.trim()) newErrors.diagnosis = "Diagnosis is required";
    if (form.followUpDate && form.followUpDate < today) {
      newErrors.followUpDate = "Date cannot be in the past";
    }

    medicines.forEach((m) => {
      const rowErrors = {};
      if (!m.name.trim()) rowErrors.name = "Required";
      if (!m.dosage.trim()) rowErrors.dosage = "Required";
      if (!m.frequency) rowErrors.frequency = "Required";
      if (Object.keys(rowErrors).length) newErrors.medicines[m.id] = rowErrors;
    });

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = validate();
    setErrors(newErrors);

    const { medicines: medicineErrors, ...fieldErrors } = newErrors;
    if (Object.keys(fieldErrors).length || Object.keys(medicineErrors).length) return;

    setSaving(true);
    setServerError("");
    try {
      await createPrescription({
        patient: form.patientId,
        diagnosis: form.diagnosis.trim(),
        advice: form.advice,
        followUpDate: form.followUpDate || undefined,
        medicines: medicines.map(({ id: _id, ...rest }) => rest),
      });
      navigate("/prescriptions");
    } catch (err) {
      setServerError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageHeader title="New Prescription" subtitle="Record diagnosis and medicines" />

      <form className="card" onSubmit={handleSubmit} noValidate>
        {serverError && (
          <p className="alert-error" role="alert">
            {serverError}
          </p>
        )}

        <div className="form-grid">
          <PatientSelect
            value={form.patientId}
            onChange={handleChange}
            error={errors.patientId}
          />
          <Input
            id="diagnosis"
            name="diagnosis"
            label="Diagnosis"
            placeholder="e.g. Viral fever"
            value={form.diagnosis}
            onChange={handleChange}
            error={errors.diagnosis}
          />
        </div>

        <h3 className="section-title">Medicines</h3>

        {medicines.map((m, index) => {
          const rowErrors = errors.medicines[m.id] || {};
          return (
            <div className="medicine-row" key={m.id}>
              <div className="medicine-row-head">
                <strong>Medicine {index + 1}</strong>
                {medicines.length > 1 && (
                  <button
                    type="button"
                    className="link-danger"
                    onClick={() => removeMedicine(m.id)}
                  >
                    Remove
                  </button>
                )}
              </div>

              <div className="medicine-grid">
                <Input
                  id={`name-${m.id}`}
                  label="Name"
                  placeholder="Paracetamol"
                  value={m.name}
                  onChange={(e) => updateMedicine(m.id, "name", e.target.value)}
                  error={rowErrors.name}
                />
                <Input
                  id={`dosage-${m.id}`}
                  label="Dosage"
                  placeholder="500 mg"
                  value={m.dosage}
                  onChange={(e) => updateMedicine(m.id, "dosage", e.target.value)}
                  error={rowErrors.dosage}
                />

                <div className="form-group">
                  <label htmlFor={`frequency-${m.id}`}>Frequency</label>
                  <select
                    id={`frequency-${m.id}`}
                    className={rowErrors.frequency ? "input input-error" : "input"}
                    value={m.frequency}
                    onChange={(e) => updateMedicine(m.id, "frequency", e.target.value)}
                  >
                    <option value="">Select</option>
                    {FREQUENCIES.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                  {rowErrors.frequency && (
                    <span className="error-text">{rowErrors.frequency}</span>
                  )}
                </div>

                <Input
                  id={`duration-${m.id}`}
                  label="Duration"
                  placeholder="5 days"
                  value={m.duration}
                  onChange={(e) => updateMedicine(m.id, "duration", e.target.value)}
                />
                <Input
                  id={`instructions-${m.id}`}
                  label="Instructions"
                  placeholder="After meals"
                  value={m.instructions}
                  onChange={(e) => updateMedicine(m.id, "instructions", e.target.value)}
                />
              </div>
            </div>
          );
        })}

        <button type="button" className="btn-outline" onClick={addMedicine}>
          + Add medicine
        </button>

        <div className="form-grid" style={{ marginTop: "1.25rem" }}>
          <div className="form-group">
            <label htmlFor="advice">Advice</label>
            <textarea
              id="advice"
              name="advice"
              className="input"
              rows="3"
              placeholder="Rest, drink fluids..."
              value={form.advice}
              onChange={handleChange}
            />
          </div>

          <Input
            id="followUpDate"
            name="followUpDate"
            type="date"
            min={today}
            label="Follow-up date (optional)"
            value={form.followUpDate}
            onChange={handleChange}
            error={errors.followUpDate}
          />
        </div>

        <div className="form-actions">
          <button type="button" className="btn-outline" onClick={() => navigate("/prescriptions")}>
            Cancel
          </button>
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? "Saving..." : "Save prescription"}
          </button>
        </div>
      </form>
    </>
  );
}
