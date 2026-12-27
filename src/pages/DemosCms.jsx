// Demo Videos CMS page: add, edit, and delete video lessons and student stories (auto-extracts YouTube IDs).
import { useEffect, useState } from "react";
import { ExternalLink, Pencil, Plus, Trash2, X } from "lucide-react";
import { adminApi } from "../api.js";

const EMPTY = {
  title: "",
  platform: "",
  url: "",
  category: "",
  sort_order: 0,
};

export default function DemosCms() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const load = () => {
    adminApi
      .listDemos()
      .then(setItems)
      .catch((err) => setError(err.message));
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setNotice("");
    setError("");
    const payload = { ...form, sort_order: Number(form.sort_order) || 0 };
    try {
      if (editingId) {
        await adminApi.updateDemo(editingId, payload);
        setNotice("Demo video updated.");
      } else {
        await adminApi.createDemo(payload);
        setNotice("New demo video added.");
      }
      setForm(EMPTY);
      setEditingId(null);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const startEdit = (item) => {
    setEditingId(item.id);
    setForm({
      title: item.title,
      platform: item.platform,
      url: item.url,
      category: item.category,
      sort_order: item.sort_order,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete video "${title}"?`)) return;
    try {
      await adminApi.deleteDemo(id);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <div className="page-top">
        <div>
          <h1>Demo Videos</h1>
          <p>Add or manage YouTube lessons and Facebook student testimonials. YouTube IDs are extracted automatically.</p>
        </div>
      </div>

      {notice && <div className="alert alert-success">{notice}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <form onSubmit={handleSubmit} className="card" style={{ marginBottom: "1.5rem" }}>
        <h3 style={{ marginBottom: "1rem" }}>{editingId ? "Edit Video" : "Add New Video"}</h3>
        <div className="form-grid">
          <div className="field full">
            <label>Video Title</label>
            <input
              className="input"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g., How to Speak Confidently on Stage"
            />
          </div>
          <div className="field">
            <label>Platform</label>
            <input
              type="text"
              className="input"
              required
              value={form.platform}
              onChange={(e) => setForm({ ...form, platform: e.target.value })}
              placeholder="e.g., youtube, facebook, gdrive"
            />
          </div>
          <div className="field">
            <label>Category</label>
            <input
              type="text"
              className="input"
              required
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              placeholder="e.g., lesson, testimonial"
            />
          </div>
          <div className="field">
            <label>Video URL</label>
            <input
              className="input"
              type="url"
              required
              value={form.url}
              onChange={(e) => setForm({ ...form, url: e.target.value })}
              placeholder="https://www.youtube.com/watch?v=..."
            />
          </div>
          <div className="field">
            <label>Display Order</label>
            <input
              type="number"
              className="input"
              value={form.sort_order}
              onChange={(e) => setForm({ ...form, sort_order: e.target.value })}
            />
          </div>
        </div>

        <div className="row-actions" style={{ marginTop: "1rem" }}>
          <button type="submit" className="btn btn-accent">
            <Plus size={15} /> {editingId ? "Update Video" : "Add Video"}
          </button>
          {editingId && (
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => {
                setEditingId(null);
                setForm(EMPTY);
              }}
            >
              <X size={15} /> Cancel
            </button>
          )}
        </div>
      </form>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Title</th>
              <th>Platform</th>
              <th>Category</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((v) => (
              <tr key={v.id}>
                <td>{v.sort_order}</td>
                <td>
                  <strong>{v.title}</strong>
                  <div className="cell-sub">
                    <a href={v.url} target="_blank" rel="noreferrer" style={{ color: "var(--teal)" }}>
                      Open link <ExternalLink size={11} />
                    </a>
                  </div>
                </td>
                <td><span className="badge badge-info">{v.platform}</span></td>
                <td><span className={`badge ${v.category === "lesson" ? "badge-teal" : "badge-accent"}`}>{v.category}</span></td>
                <td>
                  <div className="row-actions">
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => startEdit(v)}>
                      <Pencil size={13} /> Edit
                    </button>
                    <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(v.id, v.title)}>
                      <Trash2 size={13} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
