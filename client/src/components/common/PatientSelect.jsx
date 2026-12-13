import usePatients from "../../hooks/usePatients";

export default function PatientSelect({ value, onChange, error, disabled = false }) {
  const { patients, loading, error: loadError } = usePatients();

  return (
    <div className="form-group">
      <label htmlFor="patientId">Patient</label>
      <select
        id="patientId"
        name="patientId"
        className={error ? "input input-error" : "input"}
        value={value}
        onChange={onChange}
        disabled={loading || disabled}
      >
        <option value="">{loading ? "Loading patients..." : "Select patient"}</option>
        {patients.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}
          </option>
        ))}
      </select>
      {(error || loadError) && <span className="error-text">{error || loadError}</span>}
    </div>
  );
}
