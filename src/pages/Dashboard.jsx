// Dashboard overview showing live database counts and quick links to every CMS section.
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ExternalLink, RefreshCw } from "lucide-react";
import { adminApi } from "../api.js";

export default function Dashboard({ websiteUrl }) {
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");

  const load = () => {
    adminApi
      .getSummary()
      .then((data) => {
        setSummary(data);
        setError("");
      })
      .catch((err) => setError(err.message));
  };

  useEffect(() => {
    load();
  }, []);

  const cards = summary
    ? [
        { label: "Total Applications", value: summary.applications_total, to: "/applications" },
        { label: "Pending Inquiries", value: summary.applications_pending, to: "/applications", color: "var(--orange-hover)" },
        { label: "Courses / Services", value: summary.services_count, to: "/services" },
        { label: "Why Join Reasons", value: summary.reasons_count, to: "/reasons" },
        { label: "Demo Videos", value: summary.demos_count, to: "/demos" },
        { label: "Events & Awards", value: summary.celebrations_count, to: "/celebrations" },
        { label: "Friend List Members", value: summary.friends_count, to: "/celebrations" },
        { label: "Uploaded Photos", value: summary.media_count, to: "/media" },
      ]
    : [];

  return (
    <div>
      <div className="page-top">
        <div>
          <h1>Admin Dashboard</h1>
          <p>Manage everything displayed on the main Wintech India website in real time.</p>
        </div>
        <div className="row-actions">
          <button type="button" className="btn btn-outline btn-sm" onClick={load}>
            <RefreshCw size={14} /> Refresh
          </button>
          <a href={websiteUrl} target="_blank" rel="noreferrer" className="btn btn-primary btn-sm">
            Preview Website <ExternalLink size={14} />
          </a>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="alert alert-info">
        <span>
          <strong>How it works:</strong> Any edit or new item saved in this Admin CMS is stored in
          the FastAPI SQLite database and shows immediately on the main website (
          <code>{websiteUrl}</code>). Add authentication before public deployment.
        </span>
      </div>

      {!summary ? (
        <div className="card">Loading summary…</div>
      ) : (
        <div className="grid-4" style={{ marginBottom: "1.75rem" }}>
          {cards.map((c) => (
            <Link key={c.label} to={c.to} className="stat-card" style={{ display: "block" }}>
              <div className="stat-num" style={c.color ? { color: c.color } : undefined}>
                {c.value}
              </div>
              <div className="stat-label">{c.label}</div>
            </Link>
          ))}
        </div>
      )}

      <div className="grid-3">
        <div className="card">
          <h3>Edit Site Content & Branding</h3>
          <p style={{ color: "var(--text-muted)", fontSize: "0.88rem", margin: "0.45rem 0 1rem" }}>
            Update hero headline, founder info, mission statement, phone/email/timings, logo, and
            hero event photo.
          </p>
          <Link to="/settings" className="btn btn-outline btn-sm">
            Open Site Settings <ArrowRight size={14} />
          </Link>
        </div>

        <div className="card">
          <h3>Add Courses, Videos & Events</h3>
          <p style={{ color: "var(--text-muted)", fontSize: "0.88rem", margin: "0.45rem 0 1rem" }}>
            Publish new courses, add YouTube or Facebook demos, and update Teacher&apos;s Day,
            awards, and alumni names.
          </p>
          <Link to="/services" className="btn btn-outline btn-sm">
            Manage Courses <ArrowRight size={14} />
          </Link>
        </div>

        <div className="card">
          <h3>Upload Real Photos</h3>
          <p style={{ color: "var(--text-muted)", fontSize: "0.88rem", margin: "0.45rem 0 1rem" }}>
            Upload new Wintech India photos to the backend media library and assign them to the
            logo, hero banner, or courses.
          </p>
          <Link to="/media" className="btn btn-outline btn-sm">
            Open Photos & Media <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </div>
  );
}
