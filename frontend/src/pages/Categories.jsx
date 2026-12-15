
import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, X, FolderOpen } from "lucide-react";
import api from "../services/api";

function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    name: "",
    description: "",
  });

  const loadCategories = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/categories/");
      const data = response.data;

      setCategories(Array.isArray(data) ? data : data.results || []);
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to load categories.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const resetForm = () => {
    setForm({ name: "", description: "" });
    setEditingId(null);
    setShowForm(false);
    setError("");
  };

  const handleEdit = (category) => {
    setEditingId(category.id);
    setForm({
      name: category.name || "",
      description: category.description || "",
    });
    setShowForm(true);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      if (editingId) {
        await api.patch(`/categories/${editingId}/`, form);
      } else {
        await api.post("/categories/", form);
      }

      resetForm();
      await loadCategories();
    } catch (err) {
      const responseData = err.response?.data;

      if (responseData && typeof responseData === "object") {
        setError(
          Object.entries(responseData)
            .map(([field, messages]) =>
              `${field}: ${Array.isArray(messages) ? messages.join(", ") : messages}`
            )
            .join(" | ")
        );
      } else {
        setError("Unable to save category.");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this category?")) {
      return;
    }

    try {
      await api.delete(`/categories/${id}/`);
      setCategories((previous) =>
        previous.filter((category) => category.id !== id)
      );
    } catch (err) {
      const message =
        err.response?.data?.detail || "Unable to delete category.";
      setError(message);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.heading}>Categories</h1>
          <p style={styles.subtitle}>
            Organize your books into meaningful groups.
          </p>
        </div>

        <button
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
          style={styles.addButton}
        >
          <Plus size={18} /> Add Category
        </button>
      </div>

      {error && <div style={styles.error}>{error}</div>}

      {showForm && (
        <div style={styles.formCard}>
          <div style={styles.formHeader}>
            <h2>{editingId ? "Edit Category" : "Create Category"}</h2>
            <button onClick={resetForm} style={styles.closeButton}>
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <label style={styles.label}>Category Name *</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) =>
                setForm((previous) => ({
                  ...previous,
                  name: e.target.value,
                }))
              }
              required
              maxLength={100}
              placeholder="Example: Programming"
              style={styles.input}
            />

            <label style={styles.label}>Description</label>
            <textarea
              value={form.description}
              onChange={(e) =>
                setForm((previous) => ({
                  ...previous,
                  description: e.target.value,
                }))
              }
              rows="3"
              placeholder="Describe this category..."
              style={styles.input}
            />

            <div style={styles.formActions}>
              <button type="button" onClick={resetForm} style={styles.cancel}>
                Cancel
              </button>
              <button type="submit" disabled={saving} style={styles.save}>
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Update Category"
                    : "Create Category"}
              </button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <p>Loading categories...</p>
      ) : categories.length === 0 ? (
        <div style={styles.empty}>
          <FolderOpen size={45} color="#94a3b8" />
          <h3>No categories yet</h3>
          <p>Create your first category to organize your library.</p>
        </div>
      ) : (
        <div style={styles.grid}>
          {categories.map((category) => (
            <div key={category.id} style={styles.card}>
              <div style={styles.cardIcon}>
                <FolderOpen size={25} />
              </div>

              <h3 style={styles.categoryName}>{category.name}</h3>

              <p style={styles.description}>
                {category.description || "No description provided."}
              </p>

              <div style={styles.actions}>
                <button
                  onClick={() => handleEdit(category)}
                  style={styles.editButton}
                >
                  <Pencil size={15} /> Edit
                </button>

                <button
                  onClick={() => handleDelete(category.id)}
                  style={styles.deleteButton}
                >
                  <Trash2 size={15} /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    padding: "30px",
    background: "#f8fafc",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "15px",
    flexWrap: "wrap",
    marginBottom: "25px",
  },
  heading: { margin: 0, color: "#0f172a", fontSize: "28px" },
  subtitle: { color: "#64748b", marginTop: "7px" },
  addButton: {
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    background: "#4f46e5",
    color: "white",
    border: "none",
    padding: "11px 16px",
    borderRadius: "8px",
    cursor: "pointer",
  },
  formCard: {
    maxWidth: "650px",
    background: "white",
    padding: "22px",
    border: "1px solid #e2e8f0",
    borderRadius: "12px",
    marginBottom: "25px",
  },
  formHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "15px",
  },
  closeButton: {
    background: "transparent",
    border: "none",
    cursor: "pointer",
    color: "#64748b",
  },
  label: {
    display: "block",
    marginBottom: "8px",
    marginTop: "15px",
    color: "#334155",
    fontWeight: "600",
    fontSize: "14px",
  },
  input: {
    width: "100%",
    boxSizing: "border-box",
    padding: "11px",
    border: "1px solid #cbd5e1",
    borderRadius: "7px",
    fontSize: "14px",
  },
  formActions: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "10px",
    marginTop: "18px",
  },
  cancel: {
    padding: "10px 15px",
    border: "1px solid #cbd5e1",
    background: "white",
    borderRadius: "7px",
    cursor: "pointer",
  },
  save: {
    padding: "10px 15px",
    border: "none",
    background: "#4f46e5",
    color: "white",
    borderRadius: "7px",
    cursor: "pointer",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))",
    gap: "20px",
  },
  card: {
    background: "white",
    border: "1px solid #e2e8f0",
    borderRadius: "12px",
    padding: "20px",
  },
  cardIcon: {
    display: "inline-flex",
    padding: "12px",
    background: "#eef2ff",
    color: "#4f46e5",
    borderRadius: "9px",
  },
  categoryName: { color: "#0f172a", marginBottom: "7px" },
  description: {
    color: "#64748b",
    fontSize: "14px",
    minHeight: "40px",
  },
  actions: { display: "flex", gap: "10px", marginTop: "18px" },
  editButton: {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    padding: "8px 12px",
    background: "#eef2ff",
    color: "#4338ca",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
  },
  deleteButton: {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    padding: "8px 12px",
    background: "#fee2e2",
    color: "#b91c1c",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
  },
  empty: {
    background: "white",
    padding: "55px 20px",
    borderRadius: "12px",
    textAlign: "center",
    color: "#64748b",
  },
  error: {
    background: "#fee2e2",
    color: "#b91c1c",
    padding: "12px",
    borderRadius: "7px",
    marginBottom: "18px",
  },
};

export default Categories;
