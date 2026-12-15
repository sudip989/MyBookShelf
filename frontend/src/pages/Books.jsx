
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Search, BookOpen, Trash2, Eye } from "lucide-react";
import api from "../services/api";

function Books() {
  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadBooks = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/books/");
      const data = response.data;

      setBooks(Array.isArray(data) ? data : data.results || []);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to load books. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBooks();
  }, []);

  const deleteBook = async (id) => {
    if (!window.confirm("Are you sure you want to delete this book?")) {
      return;
    }

    try {
      await api.delete(`/books/${id}/`);
      setBooks((previous) => previous.filter((book) => book.id !== id));
    } catch (err) {
      alert(err.response?.data?.detail || "Unable to delete this book.");
    }
  };

  const filteredBooks = books.filter((book) => {
    const query = search.toLowerCase();

    return (
      book.title?.toLowerCase().includes(query) ||
      book.author?.toLowerCase().includes(query)
    );
  });

  const statusLabel = {
    WANT_TO_READ: "Want to Read",
    READING: "Reading",
    COMPLETED: "Completed",
  };

  if (loading) {
    return <p style={{ padding: "30px" }}>Loading your books...</p>;
  }

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.heading}>My Books</h1>
          <p style={styles.subtitle}>
            Manage your personal book collection.
          </p>
        </div>

        <Link to="/books/add" style={styles.addButton}>
          <Plus size={18} /> Add Book
        </Link>
      </div>

      <div style={styles.searchBox}>
        <Search size={19} color="#64748b" />
        <input
          type="text"
          placeholder="Search by book title or author..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={styles.searchInput}
        />
      </div>

      {error && <p style={styles.error}>{error}</p>}

      {filteredBooks.length === 0 ? (
        <div style={styles.empty}>
          <BookOpen size={42} color="#94a3b8" />
          <h3>No books found</h3>
          <p>Add a book to start building your library.</p>
          <Link to="/books/add" style={styles.addButton}>
            <Plus size={18} /> Add Your First Book
          </Link>
        </div>
      ) : (
        <div style={styles.grid}>
          {filteredBooks.map((book) => (
            <div key={book.id} style={styles.card}>
              {book.cover_image ? (
                <img
                  src={book.cover_image}
                  alt={book.title}
                  style={styles.cover}
                />
              ) : (
                <div style={styles.coverPlaceholder}>
                  <BookOpen size={42} />
                </div>
              )}

              <div style={styles.cardBody}>
                <h3 style={styles.bookTitle}>{book.title}</h3>
                <p style={styles.author}>By {book.author}</p>

                <span style={styles.status}>
                  {statusLabel[book.status] || book.status}
                </span>

                <p style={styles.progress}>
                  {book.current_page || 0} / {book.total_pages} pages
                </p>

                <div style={styles.progressTrack}>
                  <div
                    style={{
                      ...styles.progressFill,
                      width: `${Math.min(
                        100,
                        book.progress_percentage || 0
                      )}%`,
                    }}
                  />
                </div>

                <div style={styles.actions}>
                  <Link
                    to={`/books/${book.id}`}
                    style={styles.viewButton}
                  >
                    <Eye size={16} /> View
                  </Link>

                  <button
                    onClick={() => deleteBook(book.id)}
                    style={styles.deleteButton}
                    title="Delete book"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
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
    padding: "30px",
    background: "#f8fafc",
    minHeight: "100vh",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "15px",
    flexWrap: "wrap",
    marginBottom: "25px",
  },
  heading: { margin: 0, fontSize: "28px", color: "#0f172a" },
  subtitle: { color: "#64748b", marginTop: "7px" },
  addButton: {
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    background: "#4f46e5",
    color: "white",
    padding: "11px 17px",
    borderRadius: "8px",
    textDecoration: "none",
    border: "none",
    cursor: "pointer",
  },
  searchBox: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    background: "white",
    border: "1px solid #e2e8f0",
    borderRadius: "9px",
    padding: "12px",
    marginBottom: "25px",
    maxWidth: "500px",
  },
  searchInput: {
    border: "none",
    outline: "none",
    width: "100%",
    fontSize: "15px",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))",
    gap: "22px",
  },
  card: {
    background: "white",
    borderRadius: "12px",
    overflow: "hidden",
    border: "1px solid #e2e8f0",
  },
  cover: {
    width: "100%",
    height: "190px",
    objectFit: "contain",
    background: "#f1f5f9",
  },
  coverPlaceholder: {
    height: "190px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#94a3b8",
    background: "#f1f5f9",
  },
  cardBody: { padding: "17px" },
  bookTitle: { margin: "0 0 6px", color: "#0f172a" },
  author: { color: "#64748b", margin: "0 0 13px" },
  status: {
    display: "inline-block",
    background: "#eef2ff",
    color: "#4338ca",
    padding: "5px 9px",
    borderRadius: "20px",
    fontSize: "12px",
  },
  progress: { fontSize: "13px", color: "#64748b", marginBottom: "7px" },
  progressTrack: {
    height: "7px",
    background: "#e2e8f0",
    borderRadius: "10px",
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    background: "#4f46e5",
    borderRadius: "10px",
  },
  actions: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: "17px",
  },
  viewButton: {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    color: "#4f46e5",
    textDecoration: "none",
    fontSize: "14px",
  },
  deleteButton: {
    border: "none",
    background: "#fee2e2",
    color: "#dc2626",
    padding: "8px",
    borderRadius: "7px",
    cursor: "pointer",
  },
  empty: {
    textAlign: "center",
    background: "white",
    padding: "55px 20px",
    borderRadius: "12px",
    color: "#64748b",
  },
  error: { color: "#dc2626", marginBottom: "15px" },
};

export default Books;
