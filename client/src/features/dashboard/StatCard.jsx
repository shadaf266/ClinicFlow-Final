import { Link } from "react-router-dom";

export default function StatCard({ label, value, icon, to, tone, loading }) {
  return (
    <Link to={to} className={tone ? `stat-card stat-${tone}` : "stat-card"}>
      <span className="stat-icon" aria-hidden="true">
        {icon}
      </span>
      <div>
        <p className="stat-label">{label}</p>
        <p className="stat-value">{loading ? "…" : value ?? "—"}</p>
      </div>
    </Link>
  );
}
