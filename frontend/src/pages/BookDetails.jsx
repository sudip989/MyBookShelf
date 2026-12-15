
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, BookOpen, Edit, Trash2 } from "lucide-react";
import api from "../services/api";

function BookDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadBook = async () => {
      try {
        const response = await api.get(`/books/${id}/`);
        setBook(response.data);
      } catch (err) {
        setError(
          err.response?.data?.detail || "Unable to load book details."
        );
      } finally {
        setLoading(false);
      }
    };

    loadBook();
  }, [id]);

  const deleteBook = async () => {
    if (!window.confirm("Are you sure you want to delete this book?")) {
      return;
    }

    try {
      await api.delete(`/books/${id}/`);
      navigate("/books");
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to delete this book.");
    }
  };

  if (loading) {
    return <p style={{ padding: "30px" }}>Loading book details...</p>;
  }

  if (error || !book) {
    return (
      <div style={styles.page}>
        <p style={styles.error}>{error || "Book not found."}</p>
        <Link to="/books" style={styles.backLink}>
          <ArrowLeft size={18} /> Back to Books
        </Link>
      </div>
    );
  }

  const progress = Math.min(100, book.progress_percentage || 0);

  const statusLabels = {
    WANT_TO_READ: "Want to Read",
    READING: "Currently Reading",
    COMPLETED: "Completed",
  };

  return (
    <div style={styles.page}>
      <Link to="/books" style={styles.backLink}>
        <ArrowLeft size={18} /> Back to Books
      </Link>

      <div style={styles.card}>
        <div style={styles.coverSection}>
          {book.cover_image ? (
            <img
              src={book.cover_image}
              alt={book.title}
              style={styles.cover}
            />
          ) : (
            <div style={styles.placeholder}>
              <BookOpen size={65} />
              <span>No Cover Available</span>
            </div>
          )}
        </div>

        <div style={styles.content}>
          <span style={styles.status}>
            {statusLabels[book.status] || book.status}
          </span>

          <h1 style={styles.title}>{book.title}</h1>
          <p style={styles.author}>By {book.author}</p>

          <div style={styles.details}>
            <p><strong>ISBN:</strong> {book.isbn || "Not provided"}</p>
            <p><strong>Total Pages:</strong> {book.total_pages}</p>
            <p><strong>Current Page:</strong> {book.current_page}</p>
            <p><strong>Pages Remaining:</strong> {book.pages_remaining}</p>
            <p><strong>Rating:</strong> {book.rating ? `${book.rating}/5` : "Not rated"}</p>
            <p>
              <strong>Category:</strong>{" "}
              {book.category_name || book.category?.name || "Uncategorized"}
            </p>
          </div>

          <div style={styles.progressSection}>
            <div style={styles.progressHeading}>
              <strong>Reading Progress</strong>
              <strong>{progress}%</strong>
            </div>

            <div style={styles.track}>
              <div
                style={{ ...styles.fill, width: `${progress}%` }}
              />
            </div>
          </div>

          <div style={styles.description}>
            <h3>Description</h3>
            <p>{book.description || "No description available."}</p>
          </div>

          <div style={styles.actions}>
            <Link to={`/books/${id}/edit`} style={styles.editButton}>
              <Edit size={17} /> Edit Book
            </Link>

            <button onClick={deleteBook} style={styles.deleteButton}>
              <Trash2 size={17} /> Delete Book
            </button>
          </div>
        </div>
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
  card: {
    maxWidth: "1000px",
    margin: "0 auto",
    background: "white",
    border: "1px solid #e2e8f0",
    borderRadius: "13px",
    overflow: "hidden",
    display: "grid",
    gridTemplateColumns: "minmax(220px, 320px) 1fr",
  },
  coverSection: {
    background: "#f1f5f9",
    minHeight: "400px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "20px",
  },
  cover: {
    width: "100%",
    maxHeight: "430px",
    objectFit: "contain",
  },
  placeholder: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
    alignItems: "center",
    color: "#94a3b8",
  },
  content: { padding: "30px" },
  status: {
    display: "inline-block",
    background: "#eef2ff",
    color: "#4338ca",
    borderRadius: "20px",
    padding: "6px 11px",
    fontSize: "13px",
  },
  title: { color: "#0f172a", marginBottom: "5px" },
  author: { color: "#64748b", marginTop: "0" },
  details: {
    marginTop: "25px",
    color: "#475569",
    lineHeight: "1.6",
  },
  progressSection: { marginTop: "25px" },
  progressHeading: {
    display: "flex",
    justifyContent: "space-between",
    marginBottom: "10px",
    color: "#334155",
  },
  track: {
    height: "10px",
    background: "#e2e8f0",
    borderRadius: "10px",
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    background: "#4f46e5",
    borderRadius: "10px",
  },
  description: {
    marginTop: "25px",
    color: "#475569",
    lineHeight: "1.6",
  },
  actions: {
    display: "flex",
    gap: "12px",
    flexWrap: "wrap",
    marginTop: "25px",
  },
  editButton: {
    display: "inline-flex",
    alignItems: "center",
    gap: "7px",
    background: "#4f46e5",
    color: "white",
    padding: "11px 15px",
    borderRadius: "7px",
    textDecoration: "none",
  },
  deleteButton: {
    display: "inline-flex",
    alignItems: "center",
    gap: "7px",
    background: "#fee2e2",
    color: "#b91c1c",
    border: "none",
    padding: "11px 15px",
    borderRadius: "7px",
    cursor: "pointer",
  },
  error: { color: "#dc2626" },
};

export default BookDetails;
