
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Upload } from "lucide-react";
import api from "../services/api";

function AddBook() {
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    title: "",
    author: "",
    isbn: "",
    total_pages: "",
    current_page: 0,
    status: "WANT_TO_READ",
    rating: "",
    description: "",
    category: "",
  });

  const [coverImage, setCoverImage] = useState(null);

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const response = await api.get("/categories/");
        const data = response.data;
        setCategories(Array.isArray(data) ? data : data.results || []);
      } catch {
        setCategories([]);
      }
    };

    loadCategories();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      const data = new FormData();

      Object.entries(form).forEach(([key, value]) => {
        if (value !== "" && value !== null) {
          data.append(key, value);
        }
      });

      if (coverImage) {
        data.append("cover_image", coverImage);
      }

      await api.post("/books/", data);
      navigate("/books");
    } catch (err) {
      const responseData = err.response?.data;

      if (responseData && typeof responseData === "object") {
        const messages = Object.entries(responseData)
          .map(([field, messages]) => {
            const value = Array.isArray(messages)
              ? messages.join(", ")
              : String(messages);

            return `${field}: ${value}`;
          })
          .join(" | ");

        setError(messages || "Unable to add book.");
      } else {
        setError("Unable to add book. Please check your information.");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={styles.page}>
      <Link to="/books" style={styles.backLink}>
        <ArrowLeft size={18} /> Back to Books
      </Link>

      <div style={styles.formCard}>
        <h1 style={styles.heading}>Add New Book</h1>
        <p style={styles.subtitle}>
          Add a book to your personal library.
        </p>

        {error && <div style={styles.error}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div style={styles.field}>
            <label style={styles.label}>Book Title *</label>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              required
              style={styles.input}
              placeholder="Enter book title"
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Author *</label>
            <input
              name="author"
              value={form.author}
              onChange={handleChange}
              required
              style={styles.input}
              placeholder="Enter author name"
            />
          </div>

          <div style={styles.twoColumns}>
            <div style={styles.field}>
              <label style={styles.label}>ISBN</label>
              <input
                name="isbn"
                value={form.isbn}
                onChange={handleChange}
                style={styles.input}
                placeholder="Enter ISBN"
              />
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Category</label>
              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                style={styles.input}
              >
                <option value="">Select category</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div style={styles.twoColumns}>
            <div style={styles.field}>
              <label style={styles.label}>Total Pages *</label>
              <input
                type="number"
                name="total_pages"
                value={form.total_pages}
                onChange={handleChange}
                min="1"
                required
                style={styles.input}
              />
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Current Page</label>
              <input
                type="number"
                name="current_page"
                value={form.current_page}
                onChange={handleChange}
                min="0"
                style={styles.input}
              />
            </div>
          </div>

          <div style={styles.twoColumns}>
            <div style={styles.field}>
              <label style={styles.label}>Reading Status</label>
              <select
                name="status"
                value={form.status}
                onChange={handleChange}
                style={styles.input}
              >
                <option value="WANT_TO_READ">Want to Read</option>
                <option value="READING">Reading</option>
                <option value="COMPLETED">Completed</option>
              </select>
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Rating (1–5)</label>
              <select
                name="rating"
                value={form.rating}
                onChange={handleChange}
                style={styles.input}
              >
                <option value="">No rating</option>
                <option value="1">1 Star</option>
                <option value="2">2 Stars</option>
                <option value="3">3 Stars</option>
                <option value="4">4 Stars</option>
                <option value="5">5 Stars</option>
              </select>
            </div>
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Description</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows="4"
              style={styles.input}
              placeholder="Write a short description..."
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Book Cover Image</label>
            <label style={styles.uploadBox}>
              <Upload size={22} />
              <span>
                {coverImage ? coverImage.name : "Choose a cover image"}
              </span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) =>
                  setCoverImage(e.target.files?.[0] || null)
                }
                style={{ display: "none" }}
              />
            </label>
            <small style={styles.help}>
              Maximum image size: 5 MB.
            </small>
          </div>

          <button type="submit" disabled={saving} style={styles.submit}>
            {saving ? "Saving..." : "Add Book"}
          </button>
        </form>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f8fafc",
    padding: "30px",
  },
  backLink: {
    display: "inline-flex",
    alignItems: "center",
    gap: "7px",
    color: "#4f46e5",
    textDecoration: "none",
    marginBottom: "20px",
  },
  formCard: {
    maxWidth: "750px",
    margin: "0 auto",
    padding: "30px",
    background: "white",
    borderRadius: "13px",
    border: "1px solid #e2e8f0",
  },
  heading: { margin: 0, color: "#0f172a" },
  subtitle: { color: "#64748b", marginBottom: "25px" },
  field: { marginBottom: "19px", flex: 1 },
  label: {
    display: "block",
    marginBottom: "8px",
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
    outlineColor: "#4f46e5",
    background: "white",
  },
  twoColumns: {
    display: "flex",
    gap: "16px",
    flexWrap: "wrap",
  },
  uploadBox: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "17px",
    border: "1px dashed #94a3b8",
    borderRadius: "8px",
    color: "#475569",
    cursor: "pointer",
  },
  help: { color: "#64748b", display: "block", marginTop: "7px" },
  submit: {
    width: "100%",
    padding: "13px",
    background: "#4f46e5",
    color: "white",
    border: "none",
    borderRadius: "8px",
    fontSize: "15px",
    fontWeight: "600",
    cursor: "pointer",
  },
  error: {
    padding: "12px",
    background: "#fee2e2",
    color: "#b91c1c",
    borderRadius: "7px",
    marginBottom: "18px",
    fontSize: "14px",
  },
};

export default AddBook;
