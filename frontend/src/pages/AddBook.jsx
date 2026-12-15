
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Upload, BookOpen, X } from "lucide-react";
import api from "../services/api";
import "./BookForm.css";

function AddBook() {
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [coverImage, setCoverImage] = useState(null);
  const [preview, setPreview] = useState("");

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
    <div className="book-form-page">
      <Link to="/books" className="book-form-back">
        <ArrowLeft size={18} />
        Back to Books
      </Link>

      <div className="book-form-card">
        <div className="book-form-heading">
          <div className="book-form-icon">
            <BookOpen size={25} />
          </div>
          <h1>Add New Book</h1>
          <p>Add a new book to your personal library.</p>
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
                maxLength={200}
                placeholder="Enter book title"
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
                placeholder="Enter author name"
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
                  placeholder="Enter ISBN"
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
                  <option value="">Select category</option>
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
                  placeholder="Total pages"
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
                placeholder="Write a short description..."
              />
            </div>
          </div>

          <div className="book-form-section">
            <h3>Book Cover</h3>

            <label className="book-upload-box" htmlFor="cover_image">
              <Upload size={25} />
              <strong>
                {coverImage ? coverImage.name : "Choose a cover image"}
              </strong>
              <span>PNG, JPG or WEBP · Maximum 5 MB</span>
              <input
                id="cover_image"
                type="file"
                accept="image/*"
                onChange={handleImageChange}
              />
            </label>

            {preview && (
              <div className="book-image-preview">
                <img src={preview} alt="Book cover preview" />
                <button
                  type="button"
                  onClick={() => setCoverImage(null)}
                  aria-label="Remove selected image"
                >
                  <X size={17} />
                </button>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={saving}
            className="book-form-submit"
          >
            {saving ? "Saving Book..." : "Add Book to Library"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default AddBook;
