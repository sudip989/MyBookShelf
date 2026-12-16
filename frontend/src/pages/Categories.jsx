
import { useEffect, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  X,
  FolderOpen,
  Search,
  RefreshCw,
  Layers,
  Library,
} from "lucide-react";
import api from "../services/api";
import "./Categories.css";

function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");

  const [form, setForm] = useState({
    name: "",
    description: "",
  });

  const loadCategories = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await api.get("/categories/");
      const data = response.data;

      setCategories(
        Array.isArray(data) ? data : data.results || []
      );
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load categories. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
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
              `${field}: ${
                Array.isArray(messages)
                  ? messages.join(", ")
                  : messages
              }`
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
    if (
      !window.confirm(
        "Are you sure you want to delete this category?"
      )
    ) {
      return;
    }

    try {
      setDeletingId(id);
      setError("");

      await api.delete(`/categories/${id}/`);

      setCategories((previous) =>
        previous.filter((category) => category.id !== id)
      );
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to delete category."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const filteredCategories = categories.filter((category) =>
    `${category.name} ${category.description || ""}`
      .toLowerCase()
      .includes(search.trim().toLowerCase())
  );

  return (
    <div className="categories-page">
      <div className="categories-header">
        <div>
          <span className="categories-eyebrow">
            YOUR PERSONAL LIBRARY
          </span>
          <h1>Categories</h1>
          <p>
            Organize your books into meaningful collections.
          </p>
        </div>

        <div className="categories-header-actions">
          <button
            type="button"
            className="category-refresh-button"
            onClick={() => loadCategories(true)}
            disabled={loading || refreshing}
          >
            <RefreshCw
              size={17}
              className={refreshing ? "spinning" : ""}
            />
            Refresh
          </button>

          <button
            type="button"
            className="category-add-button"
            onClick={() => {
              resetForm();
              setShowForm(true);
            }}
          >
            <Plus size={18} />
            Add Category
          </button>
        </div>
      </div>

      {error && (
        <div className="categories-error">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError("")}
            aria-label="Close error"
          >
            <X size={17} />
          </button>
        </div>
      )}

      <div className="category-summary">
        <div className="category-summary-icon">
          <Layers size={23} />
        </div>
        <div>
          <span>Total Categories</span>
          <strong>{categories.length}</strong>
          <p>Collections in your library</p>
        </div>
      </div>

      {showForm && (
        <div className="category-form-card">
          <div className="category-form-header">
            <div>
              <span className="category-form-eyebrow">
                CATEGORY DETAILS
              </span>
              <h2>
                {editingId ? "Edit Category" : "Create Category"}
              </h2>
              <p>
                {editingId
                  ? "Update your category information."
                  : "Create a collection to organize your books."}
              </p>
            </div>

            <button
              type="button"
              className="category-close-button"
              onClick={resetForm}
              aria-label="Close form"
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="category-form-group">
              <label htmlFor="category-name">
                Category Name <span>*</span>
              </label>
              <input
                id="category-name"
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
              />
            </div>

            <div className="category-form-group">
              <label htmlFor="category-description">
                Description
              </label>
              <textarea
                id="category-description"
                value={form.description}
                onChange={(e) =>
                  setForm((previous) => ({
                    ...previous,
                    description: e.target.value,
                  }))
                }
                rows={4}
                placeholder="Describe what kind of books belong here..."
              />
            </div>

            <div className="category-form-actions">
              <button
                type="button"
                className="category-cancel-button"
                onClick={resetForm}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="category-save-button"
                disabled={saving}
              >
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

      <div className="categories-toolbar">
        <div>
          <h2>Your Collections</h2>
          <p>
            {categories.length}{" "}
            {categories.length === 1 ? "category" : "categories"} in
            your library
          </p>
        </div>

        <div className="category-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search categories..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Clear search"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="categories-loading">
          <RefreshCw size={29} className="spinning" />
          <p>Loading your categories...</p>
        </div>
      ) : categories.length === 0 ? (
        <div className="categories-empty">
          <div className="categories-empty-icon">
            <FolderOpen size={35} />
          </div>
          <h3>No categories yet</h3>
          <p>
            Create your first category to organize your library.
          </p>
          <button
            type="button"
            className="category-add-button"
            onClick={() => setShowForm(true)}
          >
            <Plus size={17} />
            Create First Category
          </button>
        </div>
      ) : filteredCategories.length === 0 ? (
        <div className="categories-empty">
          <div className="categories-empty-icon">
            <Search size={32} />
          </div>
          <h3>No matching categories</h3>
          <p>Try another search term.</p>
          <button
            type="button"
            className="category-cancel-button"
            onClick={() => setSearch("")}
          >
            Clear Search
          </button>
        </div>
      ) : (
        <div className="categories-grid">
          {filteredCategories.map((category, index) => (
            <article className="category-card" key={category.id}>
              <div className="category-card-top">
                <div className="category-card-icon">
                  <FolderOpen size={25} />
                </div>
                <span className="category-card-number">
                  COLLECTION {String(index + 1).padStart(2, "0")}
                </span>
              </div>

              <h3>{category.name}</h3>

              <p className="category-card-description">
                {category.description ||
                  "No description provided for this collection."}
              </p>

              <div className="category-card-footer">
                <span className="category-card-id">
                  <Library size={14} />
                  ID #{category.id}
                </span>

                <div className="category-card-actions">
                  <button
                    type="button"
                    className="category-edit-button"
                    onClick={() => handleEdit(category)}
                    title="Edit category"
                  >
                    <Pencil size={15} />
                    Edit
                  </button>

                  <button
                    type="button"
                    className="category-delete-button"
                    onClick={() => handleDelete(category.id)}
                    disabled={deletingId === category.id}
                    title="Delete category"
                  >
                    <Trash2 size={15} />
                    {deletingId === category.id
                      ? "Deleting..."
                      : "Delete"}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export default Categories;
