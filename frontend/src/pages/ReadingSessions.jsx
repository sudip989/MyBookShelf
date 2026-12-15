
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Plus,
  BookOpen,
  Clock,
  CalendarDays,
  Trash2,
  X,
} from "lucide-react";
import api from "../services/api";

function ReadingSessions() {
  const [sessions, setSessions] = useState([]);
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    book: "",
    pages_read: "",
    duration_minutes: "",
    reading_date: new Date().toISOString().slice(0, 10),
    notes: "",
  });

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const [sessionResponse, bookResponse] = await Promise.all([
        api.get("/reading-sessions/"),
        api.get("/books/"),
      ]);

      const sessionData = sessionResponse.data;
      const bookData = bookResponse.data;

      setSessions(
        Array.isArray(sessionData)
          ? sessionData
          : sessionData.results || []
      );

      setBooks(
        Array.isArray(bookData)
          ? bookData
          : bookData.results || []
      );
    } catch (err) {
      setError(
        err.response?.data?.detail || "Unable to load reading information."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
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
      await api.post("/reading-sessions/", {
        ...form,
        pages_read: Number(form.pages_read),
        duration_minutes: Number(form.duration_minutes),
        book: Number(form.book),
      });

      setForm({
        book: "",
        pages_read: "",
        duration_minutes: "",
        reading_date: new Date().toISOString().slice(0, 10),
        notes: "",
      });

      setShowForm(false);
      await loadData();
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
        setError("Unable to save reading session.");
      }
    } finally {
      setSaving(false);
    }
  };

  const deleteSession = async (id) => {
    if (!window.confirm("Delete this reading session?")) {
      return;
    }

    try {
      await api.delete(`/reading-sessions/${id}/`);
      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.detail || "Unable to delete reading session."
      );
    }
  };

  const getBookTitle = (session) => {
    if (session.book_title) return session.book_title;

    if (typeof session.book === "object") {
      return session.book?.title || "Book";
    }

    const book = books.find(
      (item) => item.id === Number(session.book)
    );

    return book?.title || "Book";
  };

  const totalPages = sessions.reduce(
    (total, session) => total + Number(session.pages_read || 0),
    0
  );

  const totalMinutes = sessions.reduce(
    (total, session) => total + Number(session.duration_minutes || 0),
    0
  );

  const formatDuration = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;

    if (hours === 0) return `${remainingMinutes} min`;
    if (remainingMinutes === 0) return `${hours} hr`;

    return `${hours} hr ${remainingMinutes} min`;
  };

  if (loading) {
    return <p style={{ padding: "30px" }}>Loading reading sessions...</p>;
  }

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.heading}>Reading Tracker</h1>
          <p style={styles.subtitle}>
            Record your reading activity and build a consistent habit.
          </p>
        </div>

        <button
          onClick={() => {
            setError("");
            setShowForm(true);
          }}
          style={styles.addButton}
        >
          <Plus size={18} /> Record Reading
        </button>
      </div>

      {error && <div style={styles.error}>{error}</div>}

      <div style={styles.statsGrid}>
        <div style={styles.statCard}>
          <BookOpen color="#4f46e5" size={25} />
          <p>Total Pages Read</p>
          <h2>{totalPages}</h2>
        </div>

        <div style={styles.statCard}>
          <Clock color="#0891b2" size={25} />
          <p>Total Reading Time</p>
          <h2>{formatDuration(totalMinutes)}</h2>
        </div>

        <div style={styles.statCard}>
          <CalendarDays color="#16a34a" size={25} />
          <p>Reading Sessions</p>
          <h2>{sessions.length}</h2>
        </div>
      </div>

      {showForm && (
        <div style={styles.formCard}>
          <div style={styles.formHeader}>
            <h2>Record Reading Session</h2>
            <button
              onClick={() => setShowForm(false)}
              style={styles.closeButton}
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <label style={styles.label}>Select Book *</label>
            <select
              name="book"
              value={form.book}
              onChange={handleChange}
              required
              style={styles.input}
            >
              <option value="">Choose a book</option>
              {books.map((book) => (
                <option key={book.id} value={book.id}>
                  {book.title}
                </option>
              ))}
            </select>

            <div style={styles.columns}>
              <div style={styles.field}>
                <label style={styles.label}>Pages Read *</label>
                <input
                  type="number"
                  name="pages_read"
                  value={form.pages_read}
                  onChange={handleChange}
                  min="1"
                  required
                  style={styles.input}
                  placeholder="Example: 25"
                />
              </div>

              <div style={styles.field}>
                <label style={styles.label}>Duration (minutes) *</label>
                <input
                  type="number"
                  name="duration_minutes"
                  value={form.duration_minutes}
                  onChange={handleChange}
                  min="1"
                  required
                  style={styles.input}
                  placeholder="Example: 45"
                />
              </div>
            </div>

            <label style={styles.label}>Reading Date *</label>
            <input
              type="date"
              name="reading_date"
              value={form.reading_date}
              onChange={handleChange}
              required
              style={styles.input}
            />

            <label style={styles.label}>Notes</label>
            <textarea
              name="notes"
              value={form.notes}
              onChange={handleChange}
              rows="3"
              style={styles.input}
              placeholder="What did you read today?"
            />

            <button
              type="submit"
              disabled={saving || books.length === 0}
              style={styles.submit}
            >
              {saving ? "Saving..." : "Save Reading Session"}
            </button>

            {books.length === 0 && (
              <p style={styles.help}>
                Add a book to your library before recording a session.
              </p>
            )}
          </form>
        </div>
      )}

      <div style={styles.historyHeader}>
        <h2>Reading History</h2>
        <span>{sessions.length} sessions</span>
      </div>

      {sessions.length === 0 ? (
        <div style={styles.empty}>
          <BookOpen size={45} color="#94a3b8" />
          <h3>No reading sessions yet</h3>
          <p>Record your first reading session to track your progress.</p>
        </div>
      ) : (
        <div style={styles.historyList}>
          {sessions.map((session) => (
            <div key={session.id} style={styles.sessionCard}>
              <div style={styles.sessionIcon}>
                <BookOpen size={23} />
              </div>

              <div style={styles.sessionInfo}>
                <h3>{getBookTitle(session)}</h3>
                <p>
                  <CalendarDays size={14} />
                  {session.reading_date}
                </p>
                <p>
                  <BookOpen size={14} />
                  {session.pages_read} pages read
                </p>
                <p>
                  <Clock size={14} />
                  {formatDuration(Number(session.duration_minutes || 0))}
                </p>

                {session.notes && (
                  <p style={styles.notes}>{session.notes}</p>
                )}
              </div>

              <button
                onClick={() => deleteSession(session.id)}
                style={styles.deleteButton}
                title="Delete session"
              >
                <Trash2 size={17} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    padding: "30px",
    background: "#f8fafc",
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
    padding: "11px 16px",
    background: "#4f46e5",
    color: "white",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
  },
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
    gap: "18px",
    marginBottom: "25px",
  },
  statCard: {
    background: "white",
    padding: "20px",
    borderRadius: "11px",
    border: "1px solid #e2e8f0",
  },
  formCard: {
    background: "white",
    padding: "24px",
    borderRadius: "12px",
    border: "1px solid #e2e8f0",
    maxWidth: "700px",
    marginBottom: "30px",
  },
  formHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "18px",
  },
  closeButton: {
    border: "none",
    background: "transparent",
    cursor: "pointer",
    color: "#64748b",
  },
  label: {
    display: "block",
    marginBottom: "8px",
    marginTop: "14px",
    fontWeight: "600",
    color: "#334155",
    fontSize: "14px",
  },
  input: {
    display: "block",
    width: "100%",
    boxSizing: "border-box",
    padding: "11px",
    border: "1px solid #cbd5e1",
    borderRadius: "7px",
    background: "white",
    fontSize: "14px",
  },
  columns: { display: "flex", gap: "15px", flexWrap: "wrap" },
  field: { flex: "1 1 200px" },
  submit: {
    width: "100%",
    marginTop: "20px",
    padding: "12px",
    background: "#4f46e5",
    color: "white",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600",
  },
  help: { color: "#b45309", fontSize: "13px" },
  historyHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "15px",
    color: "#0f172a",
  },
  historyList: { display: "grid", gap: "14px" },
  sessionCard: {
    display: "flex",
    alignItems: "flex-start",
    gap: "15px",
    background: "white",
    padding: "20px",
    borderRadius: "11px",
    border: "1px solid #e2e8f0",
  },
  sessionIcon: {
    padding: "12px",
    background: "#eef2ff",
    color: "#4f46e5",
    borderRadius: "9px",
  },
  sessionInfo: { flex: 1 },
  notes: { color: "#475569", fontSize: "14px" },
  deleteButton: {
    border: "none",
    background: "#fee2e2",
    color: "#b91c1c",
    padding: "9px",
    borderRadius: "7px",
    cursor: "pointer",
  },
  empty: {
    textAlign: "center",
    padding: "50px 20px",
    background: "white",
    borderRadius: "12px",
    color: "#64748b",
  },
  error: {
    padding: "12px",
    background: "#fee2e2",
    color: "#b91c1c",
    borderRadius: "7px",
    marginBottom: "18px",
  },
};

export default ReadingSessions;
