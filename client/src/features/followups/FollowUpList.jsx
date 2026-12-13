import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import PageHeader from "../../components/layout/PageHeader";
import StatusBadge from "../../components/common/StatusBadge";
import Pagination from "../../components/tables/Pagination";
import useAuth from "../../hooks/useAuth";
import * as followupService from "../../services/followupService";
import formatDate from "../../utils/formatDate";
import getErrorMessage from "../../utils/getErrorMessage";
import getPatientName from "../../utils/getPatientName";
import "../../assets/styles/clinical.css";

const TABS = [
  { key: "pending", label: "Upcoming" },
  { key: "overdue", label: "Overdue" },
  { key: "completed", label: "Completed" },
  { key: "cancelled", label: "Cancelled" },
];

const LIMIT = 10;

export default function FollowUpList() {
  const { user } = useAuth();
  const [tab, setTab] = useState("pending");
  const [page, setPage] = useState(1);
  const [followUps, setFollowUps] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1 });
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const requestId = useRef(0);

  const load = useCallback(async () => {
    const id = ++requestId.current;
    setLoading(true);
    try {
      const [list, counts] = await Promise.all([
        followupService.getFollowUps({ status: tab, page, limit: LIMIT }),
        followupService.getSummary(),
      ]);
      if (id !== requestId.current) return; // a newer request replaced this one

      // Last item on a later page was removed: go back one page
      if (list.followUps.length === 0 && page > 1) {
        setPage(page - 1);
        return;
      }

      setFollowUps(list.followUps);
      setPagination(list.pagination);
      setSummary(counts);
      setError("");
    } catch (err) {
      if (id === requestId.current) setError(getErrorMessage(err));
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  }, [tab, page]);

  useEffect(() => {
    load();
  }, [load]);

  const changeTab = (key) => {
    setTab(key);
    setPage(1);
  };

  const changeStatus = async (id, status) => {
    try {
      await followupService.updateStatus(id, status);
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this follow-up permanently?")) return;
    try {
      await followupService.deleteFollowUp(id);
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <>
      <PageHeader
        title="Follow-ups"
        subtitle="Track patient follow-up visits"
        action={
          <Link to="/followups/new" className="btn-primary">
            + New follow-up
          </Link>
        }
      />

      <div className="tabs" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={tab === t.key}
            className={tab === t.key ? "tab tab-active" : "tab"}
            onClick={() => changeTab(t.key)}
          >
            {t.label} ({summary[t.key] ?? 0})
          </button>
        ))}
      </div>

      {error && (
        <p className="alert-error" role="alert">
          {error}
        </p>
      )}

      <div className="card table-wrap">
        {loading ? (
          <p className="empty-state">Loading...</p>
        ) : followUps.length === 0 ? (
          <p className="empty-state">No {tab} follow-ups.</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Patient</th>
                <th>Date</th>
                <th>Reason</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {followUps.map((f) => {
                const open = f.status === "pending";
                return (
                  <tr key={f._id}>
                    <td>{getPatientName(f.patient)}</td>
                    <td>{formatDate(f.followUpDate)}</td>
                    <td>{f.reason}</td>
                    <td>
                      <StatusBadge status={f.displayStatus} />
                    </td>
                    <td>
                      <div className="row-actions">
                        {open && (
                          <>
                            <Link
                              to={`/followups/${f._id}/edit`}
                              className="btn-outline btn-sm"
                            >
                              Edit
                            </Link>
                            <button
                              type="button"
                              className="btn-outline btn-sm"
                              onClick={() => changeStatus(f._id, "completed")}
                            >
                              Complete
                            </button>
                            <button
                              type="button"
                              className="btn-outline btn-sm btn-danger"
                              onClick={() => changeStatus(f._id, "cancelled")}
                            >
                              Cancel
                            </button>
                          </>
                        )}
                        {!open && (
                          <button
                            type="button"
                            className="btn-outline btn-sm"
                            onClick={() => changeStatus(f._id, "pending")}
                          >
                            Reopen
                          </button>
                        )}
                        {user.role === "admin" && (
                          <button
                            type="button"
                            className="btn-outline btn-sm btn-danger"
                            onClick={() => handleDelete(f._id)}
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
        <Pagination page={pagination.page} pages={pagination.pages} onChange={setPage} />
      </div>
    </>
  );
}
