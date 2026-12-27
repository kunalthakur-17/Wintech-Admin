// Applications page: search, filter by status, edit statuses inline, and delete student inquiries.
import { useCallback, useEffect, useState } from "react";
import { RefreshCw, Trash2 } from "lucide-react";
import { adminApi } from "../api.js";

export default function Applications() {
  const [items, setItems] = useState([]);
  const [statusDrafts, setStatusDrafts] = useState({});
  const [stats, setStats] = useState({ total: 0, pending: 0, contacted: 0, enrolled: 0, archived: 0 });
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [list, summary] = await Promise.all([
        adminApi.listApplications({ status: statusFilter.trim() || undefined, search: search.trim() || undefined }),
        adminApi.getApplicationStats(),
      ]);
      setItems(list);
      setStatusDrafts(Object.fromEntries(list.map((a) => [a.id, a.status])));
      setStats(summary);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    load();
  }, [load]);

  const handleStatus = async (id, nextStatus) => {
    const cleaned = (nextStatus || "").trim();
    if (!cleaned) return;
    try {
      const updated = await adminApi.updateApplicationStatus(id, { status: cleaned });
      setItems((prev) => prev.map((a) => (a.id === id ? updated : a)));
      setStatusDrafts((prev) => ({ ...prev, [id]: updated.status }));
      setStats(await adminApi.getApplicationStats());
      setError("");
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete application from ${name}?`)) return;
    try {
      await adminApi.deleteApplication(id);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <div className="page-top">
        <div>
          <h1>Student Applications</h1>
          <p>Review online admission inquiries submitted from the main website.</p>
        </div>
        <button type="button" className="btn btn-outline btn-sm" onClick={load}>
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="grid-4" style={{ marginBottom: "1.25rem" }}>
        <div className="stat-card">
          <div className="stat-num">{stats.total}</div>
          <div className="stat-label">Total</div>
        </div>
        <div className="stat-card">
          <div className="stat-num" style={{ color: "var(--orange-hover)" }}>{stats.pending}</div>
          <div className="stat-label">Pending</div>
        </div>
        <div className="stat-card">
          <div className="stat-num" style={{ color: "var(--info)" }}>{stats.contacted}</div>
          <div className="stat-label">Contacted</div>
        </div>
        <div className="stat-card">
          <div className="stat-num" style={{ color: "var(--success)" }}>{stats.enrolled}</div>
          <div className="stat-label">Enrolled</div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: "1.25rem" }}>
        <div className="row-actions" style={{ alignItems: "center" }}>
          <input
            type="search"
            className="input"
            style={{ maxWidth: "280px" }}
            placeholder="Search name, father, or phone…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <input
            type="text"
            className="input"
            style={{ maxWidth: "240px" }}
            placeholder="Filter status (e.g., pending)"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="card">Loading applications…</div>
      ) : items.length === 0 ? (
        <div className="card" style={{ color: "var(--text-muted)" }}>
          No applications yet. Inquiries submitted on the main website&apos;s Apply Online page will
          appear here automatically.
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Applicant</th>
                <th>Contact & Address</th>
                <th>Course & Qualification</th>
                <th>Status</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((a) => (
                <tr key={a.id}>
                  <td><strong>#WI-{String(a.id).padStart(4, "0")}</strong></td>
                  <td>
                    <strong>{a.name}</strong>
                    <div className="cell-sub">S/D of {a.fathers_name} • {a.gender}</div>
                  </td>
                  <td>
                    <div>{a.phone}</div>
                    {a.email && <div className="cell-sub">{a.email}</div>}
                    <div className="cell-sub">{a.address}, {a.state}, {a.country}</div>
                  </td>
                  <td>
                    <strong>{a.applying_for}</strong>
                    <div className="cell-sub">{a.qualification}</div>
                  </td>
                  <td><span className={`badge badge-${a.status}`}>{a.status}</span></td>
                  <td style={{ whiteSpace: "nowrap" }}>{new Date(a.created_at).toLocaleDateString()}</td>
                  <td>
                    <div className="row-actions">
                      <input
                        type="text"
                        className="input"
                        style={{ width: "125px", padding: "0.35rem 0.55rem", fontSize: "0.8rem" }}
                        value={statusDrafts[a.id] ?? a.status}
                        onChange={(e) =>
                          setStatusDrafts((prev) => ({ ...prev, [a.id]: e.target.value }))
                        }
                        onBlur={(e) => {
                          if (e.target.value.trim() && e.target.value.trim().toLowerCase() !== a.status.toLowerCase()) {
                            handleStatus(a.id, e.target.value);
                          }
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            handleStatus(a.id, e.currentTarget.value);
                          }
                        }}
                        placeholder="pending"
                      />
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDelete(a.id, a.name)}
                        aria-label={`Delete ${a.name}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
