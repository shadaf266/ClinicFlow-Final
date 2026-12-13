import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PageHeader from "../../components/layout/PageHeader";
import Pagination from "../../components/tables/Pagination";
import { getPrescriptions } from "../../services/prescriptionService";
import formatDate from "../../utils/formatDate";
import getErrorMessage from "../../utils/getErrorMessage";
import getPatientName from "../../utils/getPatientName";
import "../../assets/styles/clinical.css";

const LIMIT = 10;

export default function PrescriptionList() {
  const [page, setPage] = useState(1);
  const [prescriptions, setPrescriptions] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      setLoading(true);
      try {
        const data = await getPrescriptions({ page, limit: LIMIT });
        if (ignore) return;
        setPrescriptions(data.prescriptions);
        setPagination(data.pagination);
        setError("");
      } catch (err) {
        if (!ignore) setError(getErrorMessage(err));
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    load();
    return () => {
      ignore = true;
    };
  }, [page]);

  return (
    <>
      <PageHeader
        title="Prescriptions"
        subtitle="Prescription history"
        action={
          <Link to="/prescriptions/new" className="btn-primary">
            + New prescription
          </Link>
        }
      />

      {error && (
        <p className="alert-error" role="alert">
          {error}
        </p>
      )}

      <div className="card table-wrap">
        {loading ? (
          <p className="empty-state">Loading...</p>
        ) : prescriptions.length === 0 ? (
          <p className="empty-state">No prescriptions yet.</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Patient</th>
                <th>Diagnosis</th>
                <th>Medicines</th>
                <th>Doctor</th>
              </tr>
            </thead>
            <tbody>
              {prescriptions.map((p) => (
                <tr key={p._id}>
                  <td>{formatDate(p.createdAt)}</td>
                  <td>{getPatientName(p.patient)}</td>
                  <td>{p.diagnosis}</td>
                  <td>{p.medicines.map((m) => m.name).join(", ")}</td>
                  <td>{p.doctor?.name || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <Pagination page={pagination.page} pages={pagination.pages} onChange={setPage} />
      </div>
    </>
  );
}
