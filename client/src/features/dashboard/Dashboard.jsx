import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PageHeader from "../../components/layout/PageHeader";
import StatCard from "./StatCard";
import useAuth from "../../hooks/useAuth";
import { getDashboardStats } from "../../services/dashboardService";
import getErrorMessage from "../../utils/getErrorMessage";
import "../../assets/styles/clinical.css";
import "../../assets/styles/dashboard.css";

const CARDS = [
  { key: "patients", label: "Total patients", icon: "🧑‍⚕️", to: "/patients" },
  { key: "todayAppointments", label: "Today's appointments", icon: "📅", to: "/appointments" },
  { key: "pendingAppointments", label: "Pending appointments", icon: "⏳", to: "/appointments" },
  { key: "monthlyRevenue", label: "Monthly revenue", icon: "₹", to: "/billing", money: true },
  {
    key: "pendingFollowUps",
    label: "Upcoming follow-ups",
    icon: "🔁",
    to: "/followups",
    roles: ["admin", "doctor"],
  },
  {
    key: "overdueFollowUps",
    label: "Overdue follow-ups",
    icon: "⚠️",
    to: "/followups",
    tone: "danger",
    roles: ["admin", "doctor"],
  },
];

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    getDashboardStats()
      .then((data) => !ignore && setStats(data))
      .catch((err) => !ignore && setError(getErrorMessage(err)))
      .finally(() => !ignore && setLoading(false));

    return () => {
      ignore = true;
    };
  }, []);

  const cards = CARDS.filter((c) => !c.roles || c.roles.includes(user.role));
  const isClinical = ["admin", "doctor"].includes(user.role);

  return (
    <>
      <PageHeader title="Dashboard" subtitle={`Welcome back, ${user.name}`} />

      {error && (
        <p className="alert-error" role="alert">
          {error}
        </p>
      )}

      <section className="stat-grid" aria-label="Clinic overview">
        {cards.map((c) => (
          <StatCard
            key={c.key}
            label={c.label}
            icon={c.icon}
            to={c.to}
            tone={c.tone}
            loading={loading}
            value={c.money && stats?.[c.key] != null ? `₹${Number(stats[c.key]).toLocaleString("en-IN")}` : stats?.[c.key]}
          />
        ))}
      </section>

      {isClinical && (
        <div className="quick-actions">
          <Link to="/prescriptions/new" className="btn-primary">
            + New prescription
          </Link>
          <Link to="/followups/new" className="btn-outline">
            + New follow-up
          </Link>
        </div>
      )}
    </>
  );
}
