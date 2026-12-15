
import { useEffect, useState } from "react";
import { Target, BookOpen, CheckCircle, Save } from "lucide-react";
import api from "../services/api";

function ReadingGoal() {
  const [goal, setGoal] = useState({
    target_pages: 50,
    pages_read_today: 0,
    remaining_pages: 50,
    progress_percentage: 0,
  });

  const [target, setTarget] = useState("50");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadGoal = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/reading-goal/");
      const data = response.data;

      setGoal(data);
      setTarget(String(data.target_pages ?? 50));
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to load your reading goal."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGoal();
  }, []);

  const saveGoal = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");

    try {
      const response = await api.patch("/reading-goal/", {
        target_pages: Number(target),
      });

      setGoal((previous) => ({
        ...previous,
        ...response.data,
        target_pages: response.data.target_pages ?? Number(target),
      }));

      setMessage("Your daily reading goal has been updated.");
      await loadGoal();
    } catch (err) {
      const data = err.response?.data;
      setError(
        data && typeof data === "object"
          ? Object.entries(data)
              .map(([key, value]) =>
                `${key}: ${Array.isArray(value) ? value.join(", ") : value}`
              )
              .join(" | ")
          : "Unable to update your reading goal."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p style={{ padding: 30 }}>Loading your reading goal...</p>;
  }

  const percentage = Math.min(
    100,
    Math.max(0, Number(goal.progress_percentage || 0))
  );

  const completed = Number(goal.pages_read_today || 0);
  const remaining = Math.max(
    0,
    Number(goal.target_pages || 0) - completed
  );

  return (
    <div style={styles.page}>
      <h1 style={styles.heading}>Daily Reading Goal</h1>
      <p style={styles.subtitle}>
        Build a daily reading habit, one page at a time.
      </p>

      {error && <div style={styles.error}>{error}</div>}
      {message && <div style={styles.success}>{message}</div>}

      <div style={styles.mainCard}>
        <div style={styles.icon}>
          <Target size={32} />
        </div>

        <h2>Today's Progress</h2>
        <p style={styles.date}>
          {new Date().toLocaleDateString("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </p>

        <div style={styles.progressCircle}>
          <div style={styles.progressValue}>{percentage}%</div>
          <span>Completed</span>
        </div>

        <div style={styles.progressTrack}>
          <div
            style={{
              ...styles.progressFill,
              width: `${percentage}%`,
            }}
          />
        </div>

        <div style={styles.stats}>
          <div>
            <BookOpen size={21} color="#4f46e5" />
            <h2>{completed}</h2>
            <p>Pages read</p>
          </div>

          <div>
            <Target size={21} color="#0891b2" />
            <h2>{goal.target_pages}</h2>
            <p>Daily target</p>
          </div>

          <div>
            <CheckCircle size={21} color="#16a34a" />
            <h2>{remaining}</h2>
            <p>Pages remaining</p>
          </div>
        </div>

        {remaining === 0 && (
          <p style={styles.achieved}>
            Congratulations! You've achieved today's reading goal!
          </p>
        )}
      </div>

      <div style={styles.settingsCard}>
        <h2>Update Daily Target</h2>
        <p style={styles.subtitle}>
          Choose how many pages you want to read every day.
        </p>

        <form onSubmit={saveGoal}>
          <label style={styles.label}>Daily page target</label>
          <input
            type="number"
            min="1"
            max="10000"
            required
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            style={styles.input}
          />

          <button disabled={saving} style={styles.button}>
            <Save size={17} />
            {saving ? "Saving..." : "Save Goal"}
          </button>
        </form>
      </div>
    </div>
  );
}

const styles = {
  page: { minHeight: "100vh", padding: 30, background: "#f8fafc" },
  heading: { margin: 0, color: "#0f172a", fontSize: 28 },
  subtitle: { color: "#64748b", marginTop: 8 },
  mainCard: {
    maxWidth: 750,
    margin: "25px auto",
    padding: 30,
    textAlign: "center",
    background: "white",
    border: "1px solid #e2e8f0",
    borderRadius: 14,
  },
  icon: {
    display: "inline-flex",
    padding: 15,
    borderRadius: "50%",
    color: "#4f46e5",
    background: "#eef2ff",
  },
  date: { color: "#64748b" },
  progressCircle: {
    width: 150,
    height: 150,
    border: "9px solid #e0e7ff",
    borderRadius: "50%",
    margin: "25px auto",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    color: "#64748b",
  },
  progressValue: {
    fontSize: 36,
    fontWeight: 700,
    color: "#4f46e5",
  },
  progressTrack: {
    height: 12,
    background: "#e2e8f0",
    borderRadius: 20,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    background: "#4f46e5",
    borderRadius: 20,
    transition: "width 0.3s",
  },
  stats: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: 15,
    marginTop: 30,
  },
  settingsCard: {
    maxWidth: 750,
    margin: "25px auto",
    padding: 25,
    background: "white",
    border: "1px solid #e2e8f0",
    borderRadius: 14,
  },
  label: {
    display: "block",
    marginBottom: 8,
    fontWeight: 600,
    color: "#334155",
  },
  input: {
    width: "100%",
    boxSizing: "border-box",
    padding: 12,
    border: "1px solid #cbd5e1",
    borderRadius: 8,
  },
  button: {
    display: "inline-flex",
    alignItems: "center",
    gap: 8,
    marginTop: 15,
    padding: "12px 18px",
    background: "#4f46e5",
    color: "white",
    border: 0,
    borderRadius: 8,
    cursor: "pointer",
  },
  achieved: { color: "#15803d", fontWeight: 600, marginTop: 20 },
  error: { background: "#fee2e2", color: "#b91c1c", padding: 12, borderRadius: 8 },
  success: { background: "#dcfce7", color: "#166534", padding: 12, borderRadius: 8 },
};

export default ReadingGoal;
