
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import api from "../services/api";

function EditBook() {
  const { id } = useParams();
  const navigate = useNavigate();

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

  const [categories, setCategories] = useState([]);
  const [coverImage, setCoverImage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadData = async () => {
      try {
        const [bookResponse, categoryResponse] = await Promise.all([
          api.get(`/books/${id}/`),
          api.get("/categories/"),
        ]);

        const book = bookResponse.data;
        const categoryData = categoryResponse.data;
        const categoryList = Array.isArray(categoryData)
          ? categoryData
          : categoryData.results || [];

        setCategories(categoryList);

        setForm({
          title: book.title || "",
          author: book.author || "",
          isbn: book.isbn || "",
          total_pages: book.total_pages ?? "",
          current_page: book.current_page ?? 0,
          status: book.status || "WANT_TO_READ",
          rating: book.rating ?? "",
          description: book.description || "",
          category: book.category?.id ?? book.category ?? "",
        });
      } catch (err) {
        setError(
          err.response?.data?.detail || "Unable to load book information."
        );
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [id]);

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

      await api.patch(`/books/${id}/`, data);
      navigate(`/books/${id}`);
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
        setError("Unable to update book.");
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p style={{ padding: "30px" }}>Loading book...</p>;
  }

  return (
    <div style={styles.page}>
      <Link to={`/books/${id}`} style={styles.backLink}>
        <ArrowLeft size={18} /> Back to Book Details
      </Link>

      <div style={styles.card}>
        <h1>Edit Book</h1>
        <p style={styles.subtitle}>Update your book information.</p>

        {error && <div style={styles.error}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <label style={styles.label}>Book Title *</label>
          <input
            name="title"
            value={form.title}
            onChange={handleChange}
            required
            style={styles.input}
          />

          <label style={styles.label}>Author *</label>
          <input
            name="author"
            value={form.author}
            onChange={handleChange}
            required
            style={styles.input}
          />

          <div style={styles.columns}>
            <div style={styles.field}>
              <label style={styles.label}>ISBN</label>
              <input
                name="isbn"
                value={form.isbn}
                onChange={handleChange}
                style={styles.input}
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
                <option value="">Uncategorized</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div style={styles.columns}>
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

          <div style={styles.columns}>
            <div style={styles.field}>
              <label style={styles.label}>Status</label>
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
              <label style={styles.label}>Rating</label>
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

          <label style={styles.label}>Description</label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            rows="4"
            style={styles.input}
          />

          <label style={styles.label}>Replace Cover Image (optional)</label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setCoverImage(e.target.files?.[0] || null)}
            style={styles.file}
          />

          <button type="submit" disabled={saving} style={styles.button}>
            {saving ? "Updating..." : "Save Changes"}
          </button>
        </form>
      </div>
    </div>
  );
}

const styles = {
  page: { minHeight: "100vh", background: "#f8fafc", padding: "30px" },
  backLink: {
    display: "inline-flex",
    alignItems: "center",
    gap: "7px",
    color: "#4f46e5",
    textDecoration: "none",
    marginBottom: "20px",
  },
  card: {
    maxWidth: "750px",
    margin: "0 auto",
    padding: "30px",
    background: "white",
    border: "1px solid #e2e8f0",
    borderRadius: "12px",
  },
  subtitle: { color: "#64748b", marginBottom: "25px" },
  columns: { display: "flex", gap: "15px", flexWrap: "wrap" },
  field: { flex: "1 1 200px" },
  label: {
    display: "block",
    fontWeight: "600",
    fontSize: "14px",
    color: "#334155",
    marginBottom: "8px",
    marginTop: "15px",
  },
  input: {
    display: "block",
    width: "100%",
    boxSizing: "border-box",
    padding: "11px",
    border: "1px solid #cbd5e1",
    borderRadius: "7px",
    marginBottom: "15px",
    background: "white",
  },
  file: { display: "block", margin: "12px 0 22px" },
  button: {
    width: "100%",
    padding: "13px",
    background: "#4f46e5",
    color: "white",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600",
  },
  error: {
    background: "#fee2e2",
    color: "#b91c1c",
    padding: "12px",
    borderRadius: "7px",
    marginBottom: "18px",
  },
};

export default EditBook;
