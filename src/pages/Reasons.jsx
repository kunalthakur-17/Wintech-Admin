// Why Join List page: add, edit, reorder, and delete reasons shown on the website homepage.
import { useEffect, useState } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { adminApi } from "../api.js";

const EMPTY = { title: "", detail: "", sort_order: 0 };

export default function Reasons() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const load = () => {
    adminApi
      .listReasons()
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
    try {
      const payload = { ...form, sort_order: Number(form.sort_order) || 0 };
      if (editingId) {
        await adminApi.updateReason(editingId, payload);
        setNotice("Reason updated.");
      } else {
        await adminApi.createReason(payload);
        setNotice("New reason added.");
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
    setForm({ title: item.title, detail: item.detail, sort_order: item.sort_order });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete "${title}"?`)) return;
    try {
      await adminApi.deleteReason(id);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <div className="page-top">
        <div>
          <h1>Why Join Wintech India</h1>
          <p>Add, edit, reorder, or remove points displayed on the homepage.</p>
        </div>
      </div>

      {notice && <div className="alert alert-success">{notice}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <form onSubmit={handleSubmit} className="card" style={{ marginBottom: "1.5rem" }}>
        <h3 style={{ marginBottom: "1rem" }}>
          {editingId ? "Edit Reason" : "Add New Reason"}
        </h3>
        <div className="form-grid">
          <div className="field">
            <label>Title</label>
            <input
              className="input"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g., Small Batch Sizes"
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
            <label>Description</label>
            <textarea
              className="textarea"
              required
              value={form.detail}
              onChange={(e) => setForm({ ...form, detail: e.target.value })}
            />
          </div>
        </div>
        <div className="row-actions" style={{ marginTop: "1rem" }}>
          <button type="submit" className="btn btn-accent">
            <Plus size={15} /> {editingId ? "Update Reason" : "Add Reason"}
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
              <th>Detail</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                <td>{item.sort_order}</td>
                <td><strong>{item.title}</strong></td>
                <td>{item.detail}</td>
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
