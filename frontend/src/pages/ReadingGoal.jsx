
import { useEffect, useState } from "react";
import {
  Target,
  BookOpen,
  CheckCircle,
  Save,
  RefreshCw,
  TrendingUp,
} from "lucide-react";
import api from "../services/api";
import "./ReadingGoal.css";

async function fetchAllPages(endpoint) {
  let url = endpoint;
  let results = [];

  while (url) {
    const response = await api.get(url);
    const data = response.data;

    if (Array.isArray(data)) {
      results = results.concat(data);
      break;
    }

    results = results.concat(data.results || []);
    url = data.next;
  }

  return results;
}

function getLocalDate() {
  const today = new Date();

  return [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");
}

function ReadingGoal() {
  const [goal, setGoal] = useState({ daily_page_target: 30 });
  const [pagesReadToday, setPagesReadToday] = useState(0);
  const [target, setTarget] = useState("30");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadGoal = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");
      setMessage("");

      const [goalResponse, sessions] = await Promise.all([
        api.get("/reading-goal/"),
        fetchAllPages("/reading-sessions/"),
      ]);

      const data = goalResponse.data;
      const todayPages = sessions
        .filter((session) => session.reading_date === getLocalDate())
        .reduce(
          (total, session) => total + Number(session.pages_read || 0),
          0
        );

      setGoal(data);
      setTarget(String(data.daily_page_target));
      setPagesReadToday(todayPages);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load your reading goal. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadGoal();
  }, []);

  const saveGoal = async (e) => {
    e.preventDefault();

    const value = Number(target);

    if (!Number.isInteger(value) || value < 1 || value > 10000) {
      setError("Enter a daily target between 1 and 10,000 pages.");
      setMessage("");
      return;
    }

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const response = await api.put("/reading-goal/", {
        daily_page_target: value,
      });

      setGoal(response.data);
      setTarget(String(response.data.daily_page_target));
      setMessage("Your daily reading goal has been updated.");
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
    return (
      <div className="reading-goal-loading">
        <div className="goal-spinner" />
        <p>Loading your reading goal...</p>
      </div>
    );
  }

  const dailyTarget = Number(goal.daily_page_target || 0);

  const percentage =
    dailyTarget > 0
      ? Math.min(100, Math.round((pagesReadToday / dailyTarget) * 100))
      : 0;

  const remaining = Math.max(0, dailyTarget - pagesReadToday);

  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="reading-goal-page">
      <div className="reading-goal-header">
        <div>
          <span className="goal-eyebrow">YOUR READING JOURNEY</span>
          <h1>Daily Reading Goal</h1>
          <p>Build a daily reading habit, one page at a time.</p>
        </div>

        <button
          className="goal-refresh-btn"
          onClick={() => loadGoal(true)}
          disabled={refreshing || saving}
          type="button"
        >
          <RefreshCw
            size={17}
            className={refreshing ? "spinning" : ""}
          />
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {error && (
        <div className="goal-alert goal-alert-error" role="alert">
          {error}
        </div>
      )}

      {message && (
        <div className="goal-alert goal-alert-success" role="status">
          <CheckCircle size={18} />
          {message}
        </div>
      )}

      <section className="goal-progress-card">
        <div className="goal-card-heading">
          <div className="goal-heading-icon">
            <Target size={25} />
          </div>

          <div>
            <h2>Today's Progress</h2>
            <p>{today}</p>
          </div>
        </div>

        <div className="goal-progress-content">
          <div
            className="goal-progress-ring"
            style={{
              background: `conic-gradient(#4f46e5 ${percentage * 3.6}deg, #e9eaf5 0deg)`,
            }}
          >
            <div className="goal-progress-ring-inner">
              <strong>{percentage}%</strong>
              <span>Completed</span>
            </div>
          </div>

          <div className="goal-progress-message">
            <span className="goal-status-label">
              <TrendingUp size={16} />
              DAILY PERFORMANCE
            </span>

            <h3>
              {remaining === 0
                ? "Goal accomplished!"
                : remaining <= 10
                  ? "You're almost there!"
                  : "Keep turning pages!"}
            </h3>

            <p>
              You've read <strong>{pagesReadToday}</strong> out of{" "}
              <strong>{dailyTarget}</strong> pages today.
              {remaining > 0
                ? ` Just ${remaining} more pages to reach your goal.`
                : " You've completed your daily reading target."}
            </p>

            <div className="goal-progress-bar">
              <div
                className="goal-progress-bar-fill"
                style={{ width: `${percentage}%` }}
              />
            </div>

            <span className="goal-progress-caption">
              {pagesReadToday} pages read · {remaining} remaining
            </span>
          </div>
        </div>

        {remaining === 0 && (
          <div className="goal-achieved">
            <CheckCircle size={19} />
            Congratulations! You've achieved today's reading goal!
          </div>
        )}
      </section>

      <section className="goal-stats-grid">
        <div className="goal-stat-card">
          <div className="goal-stat-icon pages-icon">
            <BookOpen size={22} />
          </div>
          <div>
            <span>Pages Read</span>
            <h3>{pagesReadToday}</h3>
            <p>Today's reading</p>
          </div>
        </div>

        <div className="goal-stat-card">
          <div className="goal-stat-icon target-icon">
            <Target size={22} />
          </div>
          <div>
            <span>Daily Target</span>
            <h3>{dailyTarget}</h3>
            <p>Your daily goal</p>
          </div>
        </div>

        <div className="goal-stat-card">
          <div className="goal-stat-icon remaining-icon">
            <CheckCircle size={22} />
          </div>
          <div>
            <span>Pages Remaining</span>
            <h3>{remaining}</h3>
            <p>To complete your goal</p>
          </div>
        </div>
      </section>

      <section className="goal-settings-card">
        <div className="goal-settings-heading">
          <div className="goal-settings-icon">
            <Target size={22} />
          </div>
          <div>
            <h2>Update Daily Target</h2>
            <p>Set a realistic target and stay consistent.</p>
          </div>
        </div>

        <form onSubmit={saveGoal} className="goal-settings-form">
          <div className="goal-input-group">
            <label htmlFor="daily-page-target">
              Daily page target
            </label>

            <input
              id="daily-page-target"
              type="number"
              min="1"
              max="10000"
              required
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              disabled={saving}
              placeholder="Enter number of pages"
            />

            <small>Choose between 1 and 10,000 pages per day.</small>
          </div>

          <button
            type="submit"
            className="goal-save-btn"
            disabled={saving}
          >
            <Save size={18} />
            {saving ? "Saving..." : "Save Goal"}
          </button>
        </form>
      </section>
    </div>
  );
}

export default ReadingGoal;
