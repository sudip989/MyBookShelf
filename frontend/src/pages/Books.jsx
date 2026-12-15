
import { useCallback, useEffect, useState } from "react";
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
} from "lucide-react";

import api from "../services/api";
import "./Books.css";

function Books() {
  const location = useLocation();

  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch every page of books from the backend.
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

  // Load books when the page opens or route changes.
  useEffect(() => {
    loadBooks();
  }, [loadBooks, location.key]);

  // Refresh when returning to the browser tab.
  useEffect(() => {
    const handleFocus = () => {
      loadBooks();
    };

    window.addEventListener("focus", handleFocus);

    return () => {
      window.removeEventListener("focus", handleFocus);
    };
  }, [loadBooks]);

  // Delete a book.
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

  // Calculate reading progress.
  const getProgress = (book) => {
    const totalPages = Number(book.total_pages || 0);
    const currentPage = Number(book.current_page || 0);

    if (totalPages <= 0) return 0;

    const percentage = (currentPage / totalPages) * 100;

    return Math.min(100, Math.max(0, percentage));
  };

  // Determine the current book status consistently.
  const getBookStatus = (book) => {
    const totalPages = Number(book.total_pages || 0);
    const currentPage = Number(book.current_page || 0);

    if (
      totalPages > 0 &&
      currentPage >= totalPages
    ) {
      return "COMPLETED";
    }

    if (currentPage > 0) {
      return "READING";
    }

    return book.status || "WANT_TO_READ";
  };

  // Search books.
  const filteredBooks = books.filter((book) => {
    const query = search.trim().toLowerCase();

    return (
      book.title?.toLowerCase().includes(query) ||
      book.author?.toLowerCase().includes(query)
    );
  });

  // Count completed books using the same status logic as the cards.
  const completedBooks = books.filter(
    (book) => getBookStatus(book) === "COMPLETED"
  ).length;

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
          <h1>My Books</h1>
          <p>
            Manage and track your personal book collection.
          </p>
        </div>

        <Link to="/books/add" className="books-add-button">
          <Plus size={19} />
          Add Book
        </Link>
      </div>

      <div className="books-summary">
        <div className="books-summary-icon">
          <Library size={25} />
        </div>

        <div>
          <h2>{books.length}</h2>
          <p>Total Books in Your Library</p>
        </div>

        <div className="books-completed-summary">
          <CheckCircle size={22} />
          <div>
            <h2>{completedBooks}</h2>
            <p>Completed Books</p>
          </div>
        </div>
      </div>

      <div className="books-toolbar">
        <div className="books-search">
          <Search size={19} />

          <input
            type="text"
            placeholder="Search by title or author..."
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

        <span className="books-result-count">
          Showing {filteredBooks.length} of {books.length} books
        </span>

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
          <BookOpen size={48} />

          <h3>
            {search
              ? "No matching books found"
              : "Your library is empty"}
          </h3>

          <p>
            {search
              ? "Try searching with another title or author."
              : "Add your first book and start building your library."}
          </p>

          {search ? (
            <button
              type="button"
              className="books-add-button"
              onClick={() => setSearch("")}
            >
              Clear Search
            </button>
          ) : (
            <Link
              to="/books/add"
              className="books-add-button"
            >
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
                      <BookOpen size={48} />
                      <span>No Cover Available</span>
                    </div>
                  )}
                </div>

                <div className="book-card-body">
                  <span
                    className={`book-status status-${currentStatus.toLowerCase()}`}
                  >
                    {statusLabel[currentStatus] || currentStatus}
                  </span>

                  <h3
                    className="book-title"
                    title={book.title}
                  >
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
                      style={{
                        width: `${progress}%`,
                      }}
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
                      View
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
