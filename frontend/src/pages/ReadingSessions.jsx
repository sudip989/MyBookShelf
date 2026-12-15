
import { useEffect, useState } from "react";
import {
  Plus,
  BookOpen,
  Clock,
  CalendarDays,
  Trash2,
  X,
  Pencil,
  Search,
  RefreshCw,
  BookMarked,
  Timer,
} from "lucide-react";
import api from "../services/api";
import "./ReadingSessions.css";

const getLocalDate = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const emptyForm = () => ({
  book: "",
  pages_read: "",
  duration_minutes: "",
  reading_date: getLocalDate(),
  notes: "",
});

const fetchAllPages = async (url) => {
  let results = [];
  let nextUrl = url;

  while (nextUrl) {
    const response = await api.get(nextUrl);
    const data = response.data;

    if (Array.isArray(data)) {
      results = [...results, ...data];
      nextUrl = null;
    } else {
      results = [...results, ...(data.results || [])];
      nextUrl = data.next;
    }
  }

  return results;
};

const formatDuration = (minutes) => {
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  if (hours === 0) return `${remainingMinutes} min`;
  if (remainingMinutes === 0) return `${hours} hr`;

  return `${hours} hr ${remainingMinutes} min`;
};

const formatDate = (dateString) => {
  if (!dateString) return "Date unavailable";

  const date = new Date(`${dateString}T00:00:00`);

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

function ReadingSessions() {
  const [sessions, setSessions] = useState([]);
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingSession, setEditingSession] = useState(null);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(emptyForm());

  const loadData = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const [sessionData, bookData] = await Promise.all([
        fetchAllPages("/reading-sessions/"),
        fetchAllPages("/books/"),
      ]);

      setSessions(sessionData);
      setBooks(bookData);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load reading information."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const getErrorMessage = (err) => {
    const responseData = err.response?.data;

    if (responseData && typeof responseData === "object") {
      return Object.entries(responseData)
        .map(([field, messages]) => {
          const message = Array.isArray(messages)
            ? messages.join(", ")
            : typeof messages === "object"
              ? JSON.stringify(messages)
              : messages;

          return `${field}: ${message}`;
        })
        .join(" | ");
    }

    return "Something went wrong. Please try again.";
  };

  const openAddForm = () => {
    setEditingSession(null);
    setForm(emptyForm());
    setError("");
    setShowForm(true);
  };

  const openEditForm = (session) => {
    const bookId =
      typeof session.book === "object"
        ? session.book?.id
        : session.book;

    setEditingSession(session);
    setForm({
      book: String(bookId || ""),
      pages_read: String(session.pages_read || ""),
      duration_minutes: String(session.duration_minutes || ""),
      reading_date: session.reading_date || getLocalDate(),
      notes: session.notes || "",
    });

    setError("");
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingSession(null);
    setForm(emptyForm());
    setError("");
  };

  const selectedBook = books.find(
    (book) => book.id === Number(form.book)
  );

  const currentBookPage = Number(selectedBook?.current_page || 0);
  const totalBookPages = Number(selectedBook?.total_pages || 0);

  const oldSessionPages = editingSession
    ? Number(editingSession.pages_read || 0)
    : 0;

  const remainingPages = selectedBook
    ? Math.max(
        0,
        totalBookPages - currentBookPage + oldSessionPages
      )
    : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();

    const pagesRead = Number(form.pages_read);
    const duration = Number(form.duration_minutes);

    if (pagesRead < 1 || duration < 1) {
      setError("Pages read and duration must be greater than zero.");
      return;
    }

    if (selectedBook && pagesRead > remainingPages) {
      setError(
        `Pages read cannot exceed the remaining ${remainingPages} pages of this book.`
      );
      return;
    }

    setSaving(true);
    setError("");

    const payload = {
      book: Number(form.book),
      pages_read: pagesRead,
      duration_minutes: duration,
      reading_date: form.reading_date,
      notes: form.notes,
    };

    try {
      if (editingSession) {
        await api.patch(
          `/reading-sessions/${editingSession.id}/`,
          payload
        );
      } else {
        await api.post("/reading-sessions/", payload);
      }

      closeForm();
      await loadData();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const deleteSession = async (id) => {
    if (!window.confirm("Delete this reading session?")) {
      return;
    }

    try {
      setDeletingId(id);
      setError("");

      await api.delete(`/reading-sessions/${id}/`);
      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to delete reading session."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const getBookTitle = (session) => {
    if (session.book_title) {
      return session.book_title;
    }

    if (typeof session.book === "object") {
      return session.book?.title || "Book";
    }

    const book = books.find(
      (item) => item.id === Number(session.book)
    );

    return book?.title || "Book";
  };

  const totalPages = sessions.reduce(
    (total, session) =>
      total + Number(session.pages_read || 0),
    0
  );

  const totalMinutes = sessions.reduce(
    (total, session) =>
      total + Number(session.duration_minutes || 0),
    0
  );

  const today = getLocalDate();

  const todayPages = sessions
    .filter((session) => session.reading_date === today)
    .reduce(
      (total, session) =>
        total + Number(session.pages_read || 0),
      0
    );

  const filteredSessions = sessions.filter((session) =>
    `${getBookTitle(session)} ${session.notes || ""} ${
      session.reading_date || ""
    }`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div className="reading-loading">
        <div className="reading-spinner" />
        <p>Loading reading sessions...</p>
      </div>
    );
  }

  return (
    <div className="reading-page">
      <div className="reading-header">
        <div>
          <span className="reading-eyebrow">YOUR READING JOURNEY</span>
          <h1>Reading Tracker</h1>
          <p>Track your reading activity and build a consistent habit.</p>
        </div>

        <div className="reading-header-actions">
          <button
            className="reading-refresh-button"
            onClick={() => loadData(true)}
            disabled={refreshing}
          >
            <RefreshCw
              size={17}
              className={refreshing ? "reading-spinning" : ""}
            />
            Refresh
          </button>

          <button
            className="reading-add-button"
            onClick={openAddForm}
          >
            <Plus size={18} />
            Record Reading
          </button>
        </div>
      </div>

      {error && (
        <div className="reading-error">
          <span>{error}</span>
          <button
            onClick={() => setError("")}
            aria-label="Close error"
          >
            <X size={17} />
          </button>
        </div>
      )}

      <div className="reading-stats-grid">
        <div className="reading-stat-card">
          <div className="reading-stat-icon purple">
            <BookOpen size={23} />
          </div>
          <div>
            <p>Total Pages Read</p>
            <h2>{totalPages.toLocaleString("en-IN")}</h2>
            <span>Across all sessions</span>
          </div>
        </div>

        <div className="reading-stat-card">
          <div className="reading-stat-icon cyan">
            <Clock size={23} />
          </div>
          <div>
            <p>Total Reading Time</p>
            <h2>{formatDuration(totalMinutes)}</h2>
            <span>Time spent reading</span>
          </div>
        </div>

        <div className="reading-stat-card">
          <div className="reading-stat-icon green">
            <CalendarDays size={23} />
          </div>
          <div>
            <p>Reading Sessions</p>
            <h2>{sessions.length}</h2>
            <span>Total recorded sessions</span>
          </div>
        </div>

        <div className="reading-stat-card">
          <div className="reading-stat-icon orange">
            <BookMarked size={23} />
          </div>
          <div>
            <p>Pages Read Today</p>
            <h2>{todayPages}</h2>
            <span>Today's reading activity</span>
          </div>
        </div>
      </div>

      {showForm && (
        <div className="reading-form-card">
          <div className="reading-form-header">
            <div>
              <h2>
                {editingSession
                  ? "Edit Reading Session"
                  : "Record Reading Session"}
              </h2>
              <p>
                Keep track of your reading progress.
              </p>
            </div>

            <button
              onClick={closeForm}
              className="reading-close-button"
              type="button"
              aria-label="Close form"
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="reading-form-group">
              <label htmlFor="reading-book">Select Book *</label>

              <select
                id="reading-book"
                name="book"
                value={form.book}
                onChange={handleChange}
                required
                disabled={Boolean(editingSession)}
              >
                <option value="">Choose a book</option>

                {books.map((book) => (
                  <option key={book.id} value={book.id}>
                    {book.title}
                  </option>
                ))}
              </select>

              {editingSession && (
                <small>
                  The book cannot be changed when editing a session.
                </small>
              )}
            </div>

            {selectedBook && (
              <div className="reading-book-info">
                <div>
                  <span>Total pages</span>
                  <strong>{totalBookPages}</strong>
                </div>
                <div>
                  <span>Current pages read</span>
                  <strong>{currentBookPage}</strong>
                </div>
                <div>
                  <span>Pages available</span>
                  <strong>{remainingPages}</strong>
                </div>
              </div>
            )}

            <div className="reading-form-row">
              <div className="reading-form-group">
                <label htmlFor="reading-pages">Pages Read *</label>
                <input
                  id="reading-pages"
                  type="number"
                  name="pages_read"
                  value={form.pages_read}
                  onChange={handleChange}
                  min="1"
                  max={selectedBook ? remainingPages : undefined}
                  required
                  placeholder="Example: 25"
                />
              </div>

              <div className="reading-form-group">
                <label htmlFor="reading-duration">
                  Duration (minutes) *
                </label>
                <input
                  id="reading-duration"
                  type="number"
                  name="duration_minutes"
                  value={form.duration_minutes}
                  onChange={handleChange}
                  min="1"
                  required
                  placeholder="Example: 45"
                />
              </div>
            </div>

            <div className="reading-form-group">
              <label htmlFor="reading-date">Reading Date *</label>
              <input
                id="reading-date"
                type="date"
                name="reading_date"
                value={form.reading_date}
                onChange={handleChange}
                required
              />
            </div>

            <div className="reading-form-group">
              <label htmlFor="reading-notes">Notes</label>
              <textarea
                id="reading-notes"
                name="notes"
                value={form.notes}
                onChange={handleChange}
                rows={4}
                placeholder="What did you read today?"
              />
            </div>

            <div className="reading-form-actions">
              <button
                type="button"
                className="reading-cancel-button"
                onClick={closeForm}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="reading-submit-button"
                disabled={saving || books.length === 0}
              >
                {saving
                  ? "Saving..."
                  : editingSession
                    ? "Update Session"
                    : "Save Reading Session"}
              </button>
            </div>

            {books.length === 0 && (
              <p className="reading-help">
                Add a book to your library before recording a session.
              </p>
            )}
          </form>
        </div>
      )}

      <div className="reading-history-header">
        <div>
          <h2>Reading History</h2>
          <p>
            {filteredSessions.length} of {sessions.length} sessions
          </p>
        </div>

        <div className="reading-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search book or notes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              aria-label="Clear search"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      {sessions.length === 0 ? (
        <div className="reading-empty">
          <div className="reading-empty-icon">
            <BookOpen size={35} />
          </div>
          <h3>No reading sessions yet</h3>
          <p>Record your first reading session to track your progress.</p>
          <button
            className="reading-add-button"
            onClick={openAddForm}
          >
            <Plus size={17} />
            Record First Session
          </button>
        </div>
      ) : filteredSessions.length === 0 ? (
        <div className="reading-empty">
          <Search size={35} />
          <h3>No matching sessions</h3>
          <p>Try another book title or search term.</p>
          <button
            className="reading-cancel-button"
            onClick={() => setSearch("")}
          >
            Clear Search
          </button>
        </div>
      ) : (
        <div className="reading-history-list">
          {filteredSessions.map((session) => (
            <div className="reading-session-card" key={session.id}>
              <div className="reading-session-icon">
                <BookOpen size={24} />
              </div>

              <div className="reading-session-content">
                <div className="reading-session-title-row">
                  <h3>{getBookTitle(session)}</h3>
                  <span className="reading-session-date">
                    <CalendarDays size={14} />
                    {formatDate(session.reading_date)}
                  </span>
                </div>

                <div className="reading-session-details">
                  <span>
                    <BookMarked size={15} />
                    {session.pages_read} pages
                  </span>
                  <span>
                    <Timer size={15} />
                    {formatDuration(
                      Number(session.duration_minutes || 0)
                    )}
                  </span>
                </div>

                {session.notes && (
                  <p className="reading-session-notes">
                    {session.notes}
                  </p>
                )}
              </div>

              <div className="reading-session-actions">
                <button
                  onClick={() => openEditForm(session)}
                  title="Edit session"
                  aria-label="Edit session"
                  disabled={deletingId === session.id}
                >
                  <Pencil size={17} />
                </button>

                <button
                  onClick={() => deleteSession(session.id)}
                  title="Delete session"
                  aria-label="Delete session"
                  disabled={deletingId === session.id}
                >
                  <Trash2 size={17} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ReadingSessions;
