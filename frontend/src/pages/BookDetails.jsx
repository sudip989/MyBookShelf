
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  Edit,
  Trash2,
  Minus,
  Plus,
  Save,
  RefreshCw,
  Star,
} from "lucide-react";
import api from "../services/api";
import "./BookDetails.css";

function BookDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [book, setBook] = useState(null);
  const [pageDraft, setPageDraft] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadBook = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(`/books/${id}/`);
      setBook(response.data);
      setPageDraft(response.data.current_page);
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to load book details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBook();
  }, [id]);

  const updateDraft = (value) => {
    const page = Math.max(
      0,
      Math.min(Number(value) || 0, book.total_pages)
    );

    setPageDraft(page);
    setSuccess("");
  };

  const saveProgress = async () => {
    if (!book || saving || pageDraft === book.current_page) return;

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const response = await api.patch(`/books/${id}/`, {
        current_page: pageDraft,
      });

      setBook(response.data);
      setPageDraft(response.data.current_page);
      setSuccess("Reading progress updated successfully.");
    } catch (err) {
      const data = err.response?.data;
      setError(
        data?.current_page?.[0] ||
        data?.detail ||
        "Unable to update reading progress."
      );
    } finally {
      setSaving(false);
    }
  };

  const deleteBook = async () => {
    if (!window.confirm("Are you sure you want to delete this book?")) {
      return;
    }

    try {
      setDeleting(true);
      setError("");
      await api.delete(`/books/${id}/`);
      navigate("/books");
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to delete this book.");
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="book-details-loading">
        <RefreshCw size={22} className="book-details-spinner" />
        <p>Loading book details...</p>
      </div>
    );
  }

  if (error && !book) {
    return (
      <div className="book-details-page">
        <div className="book-details-error">{error}</div>
        <Link to="/books" className="book-details-back">
          <ArrowLeft size={18} /> Back to Books
        </Link>
      </div>
    );
  }

  if (!book) return null;

  const progress = Math.min(
    100,
    Math.max(0, Number(book.progress_percentage) || 0)
  );

  const statusLabels = {
    WANT_TO_READ: "Want to Read",
    READING: "Currently Reading",
    COMPLETED: "Completed",
  };

  const hasChanges = pageDraft !== book.current_page;

  return (
    <div className="book-details-page">
      <Link to="/books" className="book-details-back">
        <ArrowLeft size={18} />
        Back to Books
      </Link>

      {error && <div className="book-details-error">{error}</div>}
      {success && <div className="book-details-success">{success}</div>}

      <div className="book-details-card">
        <section className="book-details-cover-section">
          {book.cover_image ? (
            <img
              src={book.cover_image}
              alt={`${book.title} cover`}
              className="book-details-cover"
            />
          ) : (
            <div className="book-details-placeholder">
              <BookOpen size={65} />
              <span>No Cover Available</span>
            </div>
          )}
        </section>

        <section className="book-details-content">
          <div className="book-details-main-heading">
            <span className={`book-details-status ${book.status?.toLowerCase()}`}>
              {statusLabels[book.status] || book.status}
            </span>

            <h1>{book.title}</h1>
            <p className="book-details-author">By {book.author}</p>
          </div>

          <div className="book-details-rating">
            {book.rating ? (
              <>
                <Star size={17} fill="currentColor" />
                <strong>{book.rating}/5</strong>
                <span>Book rating</span>
              </>
            ) : (
              <span>Not rated yet</span>
            )}
          </div>

          <div className="book-details-information">
            <div>
              <span>ISBN</span>
              <strong>{book.isbn || "Not provided"}</strong>
            </div>
            <div>
              <span>Category</span>
              <strong>
                {book.category_name || book.category?.name || "Uncategorized"}
              </strong>
            </div>
            <div>
              <span>Total Pages</span>
              <strong>{book.total_pages}</strong>
            </div>
            <div>
              <span>Current Page</span>
              <strong>{book.current_page}</strong>
            </div>
            <div>
              <span>Pages Remaining</span>
              <strong>{book.pages_remaining}</strong>
            </div>
          </div>

          <section className="book-details-progress">
            <div className="book-details-progress-heading">
              <h3>Reading Progress</h3>
              <strong>{progress.toFixed(1)}%</strong>
            </div>

            <div
              className="book-details-progress-track"
              role="progressbar"
              aria-label="Reading progress"
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="book-details-progress-fill"
                style={{ width: `${progress}%` }}
              />
            </div>

            <p>
              {book.current_page} of {book.total_pages} pages completed
            </p>
          </section>

          <section className="book-details-quick-update">
            <div className="book-details-section-heading">
              <h3>Update Reading Progress</h3>
              <p>Choose the page you have reached.</p>
            </div>

            <div className="book-details-page-controls">
              <button
                type="button"
                className="book-details-counter"
                disabled={pageDraft <= 0 || saving}
                onClick={() => updateDraft(pageDraft - 1)}
                aria-label="Decrease current page"
              >
                <Minus size={18} />
              </button>

              <div className="book-details-page-value">
                <strong>{pageDraft}</strong>
                <span>/ {book.total_pages} pages</span>
              </div>

              <button
                type="button"
                className="book-details-counter"
                disabled={pageDraft >= book.total_pages || saving}
                onClick={() => updateDraft(pageDraft + 1)}
                aria-label="Increase current page"
              >
                <Plus size={18} />
              </button>
            </div>

            <input
              type="range"
              min="0"
              max={book.total_pages}
              value={pageDraft}
              disabled={saving}
              onChange={(e) => updateDraft(e.target.value)}
              className="book-details-slider"
              aria-label="Current reading page"
            />

            <div className="book-details-slider-labels">
              <span>Page 0</span>
              <span>Page {book.total_pages}</span>
            </div>

            <button
              type="button"
              onClick={saveProgress}
              disabled={!hasChanges || saving}
              className="book-details-save-button"
            >
              {saving ? (
                <RefreshCw size={17} className="book-details-spinner" />
              ) : (
                <Save size={17} />
              )}
              {saving ? "Saving..." : "Save Progress"}
            </button>

            {pageDraft === book.total_pages && (
              <div className="book-details-completion-message">
                <BookOpen size={17} />
                <span>
                  Your final page is selected. Saving will mark this book as
                  Completed.
                </span>
              </div>
            )}
          </section>

          <section className="book-details-description">
            <h3>Description</h3>
            <p>{book.description || "No description available."}</p>
          </section>

          <div className="book-details-actions">
            <Link to={`/books/${id}/edit`} className="book-details-edit-button">
              <Edit size={17} />
              Edit Book
            </Link>

            <button
              type="button"
              onClick={deleteBook}
              disabled={deleting}
              className="book-details-delete-button"
            >
              <Trash2 size={17} />
              {deleting ? "Deleting..." : "Delete Book"}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

export default BookDetails;
