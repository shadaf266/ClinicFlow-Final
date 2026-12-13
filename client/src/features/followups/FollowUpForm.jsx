import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import PageHeader from "../../components/layout/PageHeader";
import Input from "../../components/common/Input";
import PatientSelect from "../../components/common/PatientSelect";
import * as followupService from "../../services/followupService";
import getErrorMessage from "../../utils/getErrorMessage";
import "../../assets/styles/clinical.css";

export default function FollowUpForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);
  const today = new Date().toISOString().split("T")[0];

  const [form, setForm] = useState({
    patientId: "",
    followUpDate: "",
    reason: "",
    notes: "",
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loadingData, setLoadingData] = useState(isEdit);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    let ignore = false;

    followupService
      .getFollowUp(id)
      .then((f) => {
        if (ignore) return;
        setForm({
          patientId: typeof f.patient === "object" ? f.patient._id : f.patient,
          followUpDate: f.followUpDate.slice(0, 10),
          reason: f.reason,
          notes: f.notes || "",
        });
      })
      .catch((err) => !ignore && setServerError(getErrorMessage(err)))
      .finally(() => !ignore && setLoadingData(false));

    return () => {
      ignore = true;
    };
  }, [id, isEdit]);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const validate = () => {
    const newErrors = {};
    if (!form.patientId) newErrors.patientId = "Select a patient";
    if (!form.followUpDate) newErrors.followUpDate = "Date is required";
    else if (form.followUpDate < today) {
      newErrors.followUpDate = "Date cannot be in the past. Pick a new date.";
    }
    if (!form.reason.trim()) newErrors.reason = "Reason is required";
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = validate();
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setSaving(true);
    setServerError("");
    try {
      const payload = {
        followUpDate: form.followUpDate,
        reason: form.reason.trim(),
        notes: form.notes,
      };

      if (isEdit) {
        await followupService.updateFollowUp(id, payload);
      } else {
        await followupService.createFollowUp({ ...payload, patient: form.patientId });
      }
      navigate("/followups");
    } catch (err) {
      setServerError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageHeader
        title={isEdit ? "Edit Follow-up" : "New Follow-up"}
        subtitle={isEdit ? "Reschedule or update details" : "Schedule the next visit"}
      />

      <form className="card" onSubmit={handleSubmit} noValidate>
        {serverError && (
          <p className="alert-error" role="alert">
            {serverError}
          </p>
        )}

        <fieldset disabled={loadingData} style={{ border: 0, padding: 0, margin: 0 }}>
          <div className="form-grid">
            <PatientSelect
              value={form.patientId}
              onChange={handleChange}
              error={errors.patientId}
              disabled={isEdit}
            />
            <Input
              id="followUpDate"
              name="followUpDate"
              type="date"
              min={today}
              label="Follow-up date"
              value={form.followUpDate}
              onChange={handleChange}
              error={errors.followUpDate}
            />
          </div>

          <Input
            id="reason"
            name="reason"
            label="Reason"
            placeholder="e.g. Review blood report"
            value={form.reason}
            onChange={handleChange}
            error={errors.reason}
          />

          <div className="form-group">
            <label htmlFor="notes">Notes</label>
            <textarea
              id="notes"
              name="notes"
              className="input"
              rows="3"
              value={form.notes}
              onChange={handleChange}
            />
          </div>
        </fieldset>

        <div className="form-actions">
          <button type="button" className="btn-outline" onClick={() => navigate("/followups")}>
            Cancel
          </button>
          <button type="submit" className="btn-primary" disabled={saving || loadingData}>
            {saving ? "Saving..." : isEdit ? "Update follow-up" : "Save follow-up"}
          </button>
        </div>
      </form>
    </>
  );
}
