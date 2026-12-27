// Celebrations CMS page: manage events, awards (with custom type text), and the student friend list.
import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { adminApi } from "../api.js";

export default function CelebrationsCms() {
  const [data, setData] = useState({ functions: [], awards: [], items: [], friend_items: [] });
  const [linkForm, setLinkForm] = useState({ title: "", kind: "", year_label: "", url: "" });
  const [friendName, setFriendName] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const load = () => {
    adminApi
      .getCelebrations()
      .then(setData)
      .catch((err) => setError(err.message));
  };

  useEffect(() => {
    load();
  }, []);

  const addLink = async (e) => {
    e.preventDefault();
    setNotice("");
    setError("");
    try {
      await adminApi.createCelebrationLink({ ...linkForm, sort_order: 0 });
      setLinkForm({ title: "", kind: "", year_label: "", url: "" });
      setNotice("Celebration / award item added.");
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const deleteLink = async (id, title) => {
    if (!window.confirm(`Delete "${title}"?`)) return;
    try {
      await adminApi.deleteCelebrationLink(id);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const addFriend = async (e) => {
    e.preventDefault();
    if (!friendName.trim()) return;
    setNotice("");
    setError("");
    try {
      await adminApi.createFriend({ name: friendName.trim(), sort_order: 0 });
      setFriendName("");
      setNotice("Friend added to the alumni list.");
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const deleteFriend = async (id, name) => {
    if (!window.confirm(`Remove "${name}" from friend list?`)) return;
    try {
      await adminApi.deleteFriend(id);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const allLinks = data.items && data.items.length > 0 ? data.items : [...data.functions, ...data.awards];

  return (
    <div>
      <div className="page-top">
        <div>
          <h1>Celebrations, Awards & Friend List</h1>
          <p>Manage events, special award winners, and the student friend list shown on the website.</p>
        </div>
      </div>

      {notice && <div className="alert alert-success">{notice}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <div className="grid-2" style={{ alignItems: "start", marginBottom: "1.5rem" }}>
        <form onSubmit={addLink} className="card">
          <h3 style={{ marginBottom: "1rem" }}>Add Function or Award Winner</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
            <div className="field">
              <label>Title</label>
              <input
                className="input"
                required
                value={linkForm.title}
                onChange={(e) => setLinkForm({ ...linkForm, title: e.target.value })}
                placeholder="e.g., Annual Function 2026"
              />
            </div>
            <div className="form-grid">
              <div className="field">
                <label>Type</label>
                <input
                  className="input"
                  required
                  value={linkForm.kind}
                  onChange={(e) => setLinkForm({ ...linkForm, kind: e.target.value })}
                  placeholder="e.g., Function, Award, Workshop"
                />
              </div>
              <div className="field">
                <label>Badge / Year Label</label>
                <input
                  className="input"
                  value={linkForm.year_label}
                  onChange={(e) => setLinkForm({ ...linkForm, year_label: e.target.value })}
                  placeholder="2025–2026"
                />
              </div>
            </div>
            <div className="field">
              <label>Photo or Video URL</label>
              <input
                className="input"
                type="url"
                required
                value={linkForm.url}
                onChange={(e) => setLinkForm({ ...linkForm, url: e.target.value })}
                placeholder="https://www.facebook.com/..."
              />
            </div>
            <button type="submit" className="btn btn-accent">
              <Plus size={15} /> Add Item
            </button>
          </div>
        </form>

        <form onSubmit={addFriend} className="card">
          <h3 style={{ marginBottom: "1rem" }}>Add Friend / Student Name</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
            <div className="field">
              <label>Full Name</label>
              <input
                className="input"
                required
                value={friendName}
                onChange={(e) => setFriendName(e.target.value)}
                placeholder="e.g., Priya Thakur"
              />
            </div>
            <button type="submit" className="btn btn-primary">
              <Plus size={15} /> Add to Friend List
            </button>
          </div>
        </form>
      </div>

      <div className="table-wrap" style={{ marginBottom: "1.5rem" }}>
        <table>
          <thead>
            <tr>
              <th>Type</th>
              <th>Title</th>
              <th>Label</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {allLinks.map((item) => (
              <tr key={item.id}>
                <td>
                  <span
                    className={`badge ${
                      item.kind.toLowerCase() === "function"
                        ? "badge-teal"
                        : item.kind.toLowerCase() === "award"
                        ? "badge-accent"
                        : "badge-info"
                    }`}
                  >
                    {item.kind}
                  </span>
                </td>
                <td><strong>{item.title}</strong></td>
                <td>{item.year_label || "—"}</td>
                <td>
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => deleteLink(item.id, item.title)}>
                    <Trash2 size={13} /> Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: "1rem" }}>Friend List ({data.friend_items.length})</h3>
        <div className="row-actions" style={{ gap: "0.6rem" }}>
          {data.friend_items.map((f) => (
            <span
              key={f.id}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.45rem",
                padding: "0.42rem 0.72rem",
                borderRadius: "999px",
                background: "var(--surface-muted)",
                border: "1px solid var(--border)",
                fontSize: "0.86rem",
                fontWeight: 500,
              }}
            >
              {f.name}
              <button
                type="button"
                onClick={() => deleteFriend(f.id, f.name)}
                aria-label={`Remove ${f.name}`}
                style={{
                  border: "none",
                  background: "transparent",
                  color: "var(--danger)",
                  cursor: "pointer",
                  padding: 0,
                  display: "grid",
                }}
              >
                <Trash2 size={13} />
              </button>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
