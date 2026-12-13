import { useEffect, useState } from "react";
import api from "../services/api";

// Uses Aayushi's GET /patients. Adjust the mapping if her response differs.
const toList = (payload) =>
  Array.isArray(payload) ? payload : payload?.patients || payload?.items || [];

export default function usePatients() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    api
      .get("/patients", { params: { limit: 100 } })
      .then(({ data }) => {
        if (ignore) return;
        setPatients(
          toList(data.data).map((p) => ({
            id: p._id || p.id,
            name: p.name || p.fullName || "Unnamed patient",
          }))
        );
      })
      .catch(() => !ignore && setError("Could not load patients"))
      .finally(() => !ignore && setLoading(false));

    return () => {
      ignore = true;
    };
  }, []);

  return { patients, loading, error };
}
