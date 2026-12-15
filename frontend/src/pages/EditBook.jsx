
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Upload, BookOpen, X } from "lucide-react";
import api from "../services/api";
import "./BookForm.css";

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
  const [existingCover, setExistingCover] = useState("");
  const [preview, setPreview] = useState("");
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
        setExistingCover(book.cover_image || "");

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
          err.response?.data?.detail ||
            "Unable to load book information."
        );
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [id]);

  useEffect(() => {
    if (!coverImage) {
      setPreview("");
      return;
    }

    const imageUrl = URL.createObjectURL(coverImage);
    setPreview(imageUrl);

    return () => URL.revokeObjectURL(imageUrl);
  }, [coverImage]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size cannot exceed 5 MB.");
      e.target.value = "";
      return;
    }

    setError("");
    setCoverImage(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (Number(form.current_page) > Number(form.total_pages)) {
      setError("Current page cannot exceed total pages.");
      return;
    }

    setSaving(true);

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
              `${field}: ${
                Array.isArray(messages)
                  ? messages.join(", ")
                  : messages
              }`
            )
            .join(" | ")
        );
      } else {
        setError("Unable to update book. Please try again.");
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="book-form-loading">
        Loading book information...
      </div>
    );
  }

  if (error && !form.title && !form.author) {
    return (
      <div className="book-form-page">
        <div className="book-form-error">{error}</div>
        <Link to="/books" className="book-form-back">
          <ArrowLeft size={18} /> Back to Books
        </Link>
      </div>
    );
  }

  return (
    <div className="book-form-page">
      <Link to={`/books/${id}`} className="book-form-back">
        <ArrowLeft size={18} />
        Back to Book Details
      </Link>

      <div className="book-form-card">
        <div className="book-form-heading">
          <div className="book-form-icon">
            <BookOpen size={25} />
          </div>
          <h1>Edit Book</h1>
          <p>Update your book information.</p>
        </div>

        {error && <div className="book-form-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="book-form-section">
            <h3>Basic Information</h3>

            <div className="book-form-field">
              <label htmlFor="title">Book Title *</label>
              <input
                id="title"
                name="title"
                value={form.title}
                onChange={handleChange}
                required
              />
            </div>

            <div className="book-form-field">
              <label htmlFor="author">Author *</label>
              <input
                id="author"
                name="author"
                value={form.author}
                onChange={handleChange}
                required
              />
            </div>

            <div className="book-form-grid">
              <div className="book-form-field">
                <label htmlFor="isbn">ISBN</label>
                <input
                  id="isbn"
                  name="isbn"
                  value={form.isbn}
                  onChange={handleChange}
                />
              </div>

              <div className="book-form-field">
                <label htmlFor="category">Category</label>
                <select
                  id="category"
                  name="category"
                  value={form.category}
                  onChange={handleChange}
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
          </div>

          <div className="book-form-section">
            <h3>Reading Information</h3>

            <div className="book-form-grid">
              <div className="book-form-field">
                <label htmlFor="total_pages">Total Pages *</label>
                <input
                  id="total_pages"
                  type="number"
                  name="total_pages"
                  value={form.total_pages}
                  onChange={handleChange}
                  min="1"
                  required
                />
              </div>

              <div className="book-form-field">
                <label htmlFor="current_page">Current Page</label>
                <input
                  id="current_page"
                  type="number"
                  name="current_page"
                  value={form.current_page}
                  onChange={handleChange}
                  min="0"
                  max={form.total_pages || undefined}
                />
              </div>
            </div>

            <div className="book-form-grid">
              <div className="book-form-field">
                <label htmlFor="status">Reading Status</label>
                <select
                  id="status"
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                >
                  <option value="WANT_TO_READ">Want to Read</option>
                  <option value="READING">Reading</option>
                  <option value="COMPLETED">Completed</option>
                </select>
              </div>

              <div className="book-form-field">
                <label htmlFor="rating">Rating</label>
                <select
                  id="rating"
                  name="rating"
                  value={form.rating}
                  onChange={handleChange}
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

            <div className="book-form-field">
              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                name="description"
                value={form.description}
                onChange={handleChange}
                rows="4"
              />
            </div>
          </div>

          <div className="book-form-section">
            <h3>Book Cover</h3>

            {(preview || existingCover) && (
              <div className="book-image-preview">
                <img
                  src={preview || existingCover}
                  alt="Book cover"
                />
                {preview && (
                  <button
                    type="button"
                    onClick={() => setCoverImage(null)}
                    aria-label="Remove selected replacement image"
                  >
                    <X size={17} />
                  </button>
                )}
              </div>
            )}

            <label className="book-upload-box" htmlFor="cover_image">
              <Upload size={25} />
              <strong>
                {coverImage
                  ? coverImage.name
                  : "Choose a replacement cover"}
              </strong>
              <span>PNG, JPG or WEBP · Maximum 5 MB</span>
              <input
                id="cover_image"
                type="file"
                accept="image/*"
                onChange={handleImageChange}
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="book-form-submit"
          >
            {saving ? "Updating Book..." : "Save Changes"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default EditBook;
