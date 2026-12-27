// Courses / Services CMS page: add, edit, and delete programs, highlights, icons, and photos.
import { useEffect, useState } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { adminApi, assetUrl } from "../api.js";

const EMPTY = {
  slug: "",
  title: "",
  short_description: "",
  description: "",
  highlightsText: "",
  image_url: "",
  icon: "mic",
  sort_order: 0,
};

export default function ServicesCms() {
  const [items, setItems] = useState([]);
  const [media, setMedia] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const load = () => {
    Promise.all([adminApi.listServices(), adminApi.listMedia()])
      .then(([svcs, files]) => {
        setItems(svcs);
        setMedia(files);
      })
      .catch((err) => setError(err.message));
  };

  useEffect(() => {
    load();
  }, []);

  const autoSlug = (title) =>
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setNotice("");
    setError("");
    const payload = {
      slug: (form.slug || autoSlug(form.title)).trim(),
      title: form.title.trim(),
      short_description: form.short_description.trim(),
      description: form.description.trim(),
      highlights: form.highlightsText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean),
      image_url: form.image_url || null,
      icon: form.icon,
      sort_order: Number(form.sort_order) || 0,
    };

    try {
      if (editingId) {
        await adminApi.updateService(editingId, payload);
        setNotice("Course updated on the main website.");
      } else {
        await adminApi.createService(payload);
        setNotice("New course published on the main website.");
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
      slug: item.slug,
      title: item.title,
      short_description: item.short_description,
      description: item.description,
      highlightsText: (item.highlights || []).join("\n"),
      image_url: item.image_url || "",
      icon: item.icon || "mic",
      sort_order: item.sort_order || 0,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete course "${title}"?`)) return;
    try {
      await adminApi.deleteService(id);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <div className="page-top">
        <div>
          <h1>Courses & Services</h1>
          <p>Create, edit, or remove programs displayed in the navbar, homepage, and Services pages.</p>
        </div>
      </div>

      {notice && <div className="alert alert-success">{notice}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <form onSubmit={handleSubmit} className="card" style={{ marginBottom: "1.5rem" }}>
        <h3 style={{ marginBottom: "1rem" }}>{editingId ? "Edit Course" : "Add New Course"}</h3>
        <div className="form-grid">
          <div className="field">
            <label>Course Title</label>
            <input
              className="input"
              required
              value={form.title}
              onChange={(e) => {
                const title = e.target.value;
                setForm((prev) => ({
                  ...prev,
                  title,
                  slug: editingId ? prev.slug : autoSlug(title),
                }));
              }}
              placeholder="e.g., IELTS Preparation"
            />
          </div>
          <div className="field">
            <label>URL Slug (lowercase letters, numbers, hyphens)</label>
            <input
              className="input"
              required
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              placeholder="ielts-preparation"
            />
          </div>
          <div className="field">
            <label>Icon</label>
            <input
              type="text"
              className="input"
              value={form.icon}
              onChange={(e) => setForm({ ...form, icon: e.target.value })}
              placeholder="e.g., mic, book, briefcase, sparkles, graduation"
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
          <div className="field full">
            <label>Short Summary (shown on homepage cards)</label>
            <input
              className="input"
              required
              value={form.short_description}
              onChange={(e) => setForm({ ...form, short_description: e.target.value })}
            />
          </div>
          <div className="field full">
            <label>Full Course Description</label>
            <textarea
              className="textarea"
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
          <div className="field full">
            <label>Highlights / What You Will Learn (one bullet per line)</label>
            <textarea
              className="textarea"
              value={form.highlightsText}
              onChange={(e) => setForm({ ...form, highlightsText: e.target.value })}
              placeholder={"Daily speaking rounds\nMock interviews\nPronunciation practice"}
            />
          </div>
          <div className="field full">
            <label>Course Photo URL (Optional)</label>
            <div className="media-picker-row">
              {form.image_url && <img src={assetUrl(form.image_url)} alt="Course" className="preview-thumb" />}
              <input
                type="text"
                className="input"
                value={form.image_url}
                onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                placeholder="e.g., /uploads/wintech-stage-event.jpg"
              />
            </div>
            {media.length > 0 && (
              <small>Uploaded files: {media.map((m) => m.url).join(", ")}</small>
            )}
          </div>
        </div>

        <div className="row-actions" style={{ marginTop: "1rem" }}>
          <button type="submit" className="btn btn-accent">
            <Plus size={15} /> {editingId ? "Update Course" : "Add Course"}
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
              <th>Course</th>
              <th>Summary</th>
              <th>Photo</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                <td>{item.sort_order}</td>
                <td>
                  <strong>{item.title}</strong>
                  <div className="cell-sub">/{item.slug}</div>
                </td>
                <td>{item.short_description}</td>
                <td>
                  {item.image_url ? (
                    <img src={assetUrl(item.image_url)} alt={item.title} className="preview-thumb" />
                  ) : (
                    <span className="cell-sub">None</span>
                  )}
                </td>
                <td>
                  <div className="row-actions">
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => startEdit(item)}>
                      <Pencil size={13} /> Edit
                    </button>
                    <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(item.id, item.title)}>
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
