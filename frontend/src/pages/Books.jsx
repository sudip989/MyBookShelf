
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Plus,
  Search,
  BookOpen,
  Trash2,
  Eye,
  Edit,
  RefreshCw,
  Library,
  CheckCircle,
  Filter,
  BookMarked,
} from "lucide-react";

import api from "../services/api";
import "./Books.css";

function Books() {
  const location = useLocation();

  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadBooks = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      let nextUrl = "/books/";
      let allBooks = [];

      while (nextUrl) {
        const response = await api.get(nextUrl);
        const data = response.data;

        if (Array.isArray(data)) {
          allBooks = [...allBooks, ...data];
          nextUrl = null;
        } else {
          allBooks = [...allBooks, ...(data.results || [])];
          nextUrl = data.next;
        }
      }

      setBooks(allBooks);
    } catch (err) {
      console.error("Books loading error:", err);
      setError(
        err.response?.data?.detail ||
          "Unable to load books. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBooks();
  }, [loadBooks, location.key]);

  useEffect(() => {
    const handleFocus = () => loadBooks();

    window.addEventListener("focus", handleFocus);
    return () => window.removeEventListener("focus", handleFocus);
  }, [loadBooks]);

  const deleteBook = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this book?"
    );

    if (!confirmed) return;

    try {
      await api.delete(`/books/${id}/`);
      setBooks((previous) =>
        previous.filter((book) => book.id !== id)
      );
    } catch (err) {
      alert(
        err.response?.data?.detail ||
          "Unable to delete this book."
      );
    }
  };

  const statusLabel = {
    WANT_TO_READ: "Want to Read",
    READING: "Currently Reading",
    COMPLETED: "Completed",
  };

  const getProgress = (book) => {
    const totalPages = Number(book.total_pages || 0);
    const currentPage = Number(book.current_page || 0);

    if (totalPages <= 0) return 0;

    return Math.min(
      100,
      Math.max(0, (currentPage / totalPages) * 100)
    );
  };

  const getBookStatus = (book) => {
    const totalPages = Number(book.total_pages || 0);
    const currentPage = Number(book.current_page || 0);

    if (totalPages > 0 && currentPage >= totalPages) {
      return "COMPLETED";
    }

    if (currentPage > 0) {
      return "READING";
    }

    return book.status || "WANT_TO_READ";
  };

  const completedBooks = books.filter(
    (book) => getBookStatus(book) === "COMPLETED"
  ).length;

  const readingBooks = books.filter(
    (book) => getBookStatus(book) === "READING"
  ).length;

  const wantToReadBooks = books.filter(
    (book) => getBookStatus(book) === "WANT_TO_READ"
  ).length;

  const filteredBooks = useMemo(() => {
    const query = search.trim().toLowerCase();

    return books.filter((book) => {
      const matchesSearch =
        book.title?.toLowerCase().includes(query) ||
        book.author?.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "ALL" ||
        getBookStatus(book) === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [books, search, statusFilter]);

  if (loading && books.length === 0) {
    return (
      <div className="books-loading">
        <RefreshCw className="loading-icon" size={30} />
        <p>Loading your library...</p>
      </div>
    );
  }

  return (
    <div className="books-page">
      <div className="books-header">
        <div>
          <span className="books-eyebrow">YOUR COLLECTION</span>
          <h1>My Books</h1>
          <p>
            Manage your collection and keep your reading journey on track.
          </p>
        </div>

        <Link to="/books/add" className="books-add-button">
          <Plus size={19} />
          Add New Book
        </Link>
      </div>

      <div className="books-summary">
        <div className="summary-item">
          <div className="summary-icon summary-icon-navy">
            <Library size={23} />
          </div>
          <div>
            <span>Total Books</span>
            <h2>{books.length}</h2>
            <p>In your library</p>
          </div>
        </div>

        <div className="summary-item">
          <div className="summary-icon summary-icon-teal">
            <BookMarked size={23} />
          </div>
          <div>
            <span>Currently Reading</span>
            <h2>{readingBooks}</h2>
            <p>Books in progress</p>
          </div>
        </div>

        <div className="summary-item">
          <div className="summary-icon summary-icon-green">
            <CheckCircle size={23} />
          </div>
          <div>
            <span>Completed Books</span>
            <h2>{completedBooks}</h2>
            <p>Successfully finished</p>
          </div>
        </div>

        <div className="summary-item">
          <div className="summary-icon summary-icon-amber">
            <BookOpen size={23} />
          </div>
          <div>
            <span>Want to Read</span>
            <h2>{wantToReadBooks}</h2>
            <p>Books in your reading list</p>
          </div>
        </div>
      </div>

      <div className="books-toolbar">
        <div className="books-search">
          <Search size={19} />
          <input
            type="text"
            placeholder="Search by book title or author..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="clear-search"
              aria-label="Clear search"
            >
              ×
            </button>
          )}
        </div>

        <div className="books-filter">
          <Filter size={17} />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter books by status"
          >
            <option value="ALL">All Books</option>
            <option value="WANT_TO_READ">Want to Read</option>
            <option value="READING">Currently Reading</option>
            <option value="COMPLETED">Completed</option>
          </select>
        </div>

        <button
          type="button"
          onClick={loadBooks}
          className="books-refresh-button"
          disabled={loading}
        >
          <RefreshCw
            size={16}
            className={loading ? "loading-icon" : ""}
          />
          Refresh
        </button>
      </div>

      <div className="books-toolbar-info">
        <span>
          Showing <strong>{filteredBooks.length}</strong> of{" "}
          <strong>{books.length}</strong> books
        </span>

        {(search || statusFilter !== "ALL") && (
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setStatusFilter("ALL");
            }}
          >
            Clear filters
          </button>
        )}
      </div>

      {error && (
        <div className="books-error">
          <p>{error}</p>
          <button
            type="button"
            onClick={loadBooks}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Retry
          </button>
        </div>
      )}

      {!error && filteredBooks.length === 0 && (
        <div className="books-empty">
          <div className="empty-icon">
            <BookOpen size={35} />
          </div>

          <h3>
            {search || statusFilter !== "ALL"
              ? "No matching books found"
              : "Your library is waiting"}
          </h3>

          <p>
            {search || statusFilter !== "ALL"
              ? "Try changing your search or filter."
              : "Add your first book and start building your personal library."}
          </p>

          {search || statusFilter !== "ALL" ? (
            <button
              type="button"
              className="books-add-button"
              onClick={() => {
                setSearch("");
                setStatusFilter("ALL");
              }}
            >
              Clear Filters
            </button>
          ) : (
            <Link to="/books/add" className="books-add-button">
              <Plus size={18} />
              Add Your First Book
            </Link>
          )}
        </div>
      )}

      {!error && filteredBooks.length > 0 && (
        <div className="books-grid">
          {filteredBooks.map((book) => {
            const progress = getProgress(book);
            const currentStatus = getBookStatus(book);

            return (
              <article className="book-card" key={book.id}>
                <div className="book-cover-container">
                  {book.cover_image ? (
                    <img
                      src={book.cover_image}
                      alt={`Cover of ${book.title}`}
                      className="book-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="book-cover-placeholder">
                      <BookOpen size={46} />
                      <span>No Cover Available</span>
                    </div>
                  )}

                  <span
                    className={`book-status status-${currentStatus.toLowerCase()}`}
                  >
                    {statusLabel[currentStatus] || currentStatus}
                  </span>
                </div>

                <div className="book-card-body">
                  <h3 className="book-title" title={book.title}>
                    {book.title}
                  </h3>

                  <p className="book-author">
                    By {book.author || "Unknown Author"}
                  </p>

                  <div className="book-progress-info">
                    <span>Reading Progress</span>
                    <strong>{progress.toFixed(0)}%</strong>
                  </div>

                  <div
                    className="book-progress-track"
                    role="progressbar"
                    aria-valuenow={progress}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${book.title} reading progress`}
                  >
                    <div
                      className="book-progress-fill"
                      style={{ width: `${progress}%` }}
                    />
                  </div>

                  <p className="book-pages">
                    {book.current_page || 0} / {book.total_pages || 0} pages
                  </p>

                  {currentStatus === "COMPLETED" && (
                    <p className="book-completed-message">
                      <CheckCircle size={15} />
                      All pages completed!
                    </p>
                  )}

                  <div className="book-actions">
                    <Link
                      to={`/books/${book.id}`}
                      className="book-view-button"
                    >
                      <Eye size={16} />
                      View Details
                    </Link>

                    <Link
                      to={`/books/${book.id}/edit`}
                      className="book-edit-button"
                      aria-label={`Edit ${book.title}`}
                      title="Edit book"
                    >
                      <Edit size={17} />
                    </Link>

                    <button
                      type="button"
                      onClick={() => deleteBook(book.id)}
                      className="book-delete-button"
                      aria-label={`Delete ${book.title}`}
                      title="Delete book"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default Books;
