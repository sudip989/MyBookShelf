
import { useEffect, useState } from "react";
import {
  BookOpen,
  BookCheck,
  BookMarked,
  BookPlus,
  Clock,
  Target,
  TrendingUp,
  Star,
  RefreshCw,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import api from "../services/api";
import "./Dashboard.css";

function Dashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchDashboard = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await api.get("/dashboard/");
      setDashboard(response.data);
    } catch (err) {
      console.error("Dashboard error:", err);
      setError(
        err.response?.data?.detail ||
          "Unable to load dashboard. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="dashboard-loading">
        <RefreshCw size={30} className="dashboard-spinner" />
        <p>Loading your library...</p>
      </div>
    );
  }

  if (error && !dashboard) {
    return (
      <div className="dashboard-error-page">
        <div className="dashboard-error-message">{error}</div>
        <button
          className="dashboard-retry-button"
          onClick={() => fetchDashboard()}
        >
          <RefreshCw size={16} />
          Try Again
        </button>
      </div>
    );
  }

  if (!dashboard) return null;

  const books = dashboard.book_statistics || {};
  const reading = dashboard.reading_statistics || {};
  const goal = dashboard.daily_reading_goal || {};
  const insights = dashboard.library_insights || {};

  const statistics = [
    {
      title: "Total Books",
      value: books.total_books ?? 0,
      icon: BookOpen,
      color: "#243B53",
      background: "#EAF0F5",
    },
    {
      title: "Currently Reading",
      value: books.currently_reading ?? 0,
      icon: BookMarked,
      color: "#B7791F",
      background: "#FFF7E6",
    },
    {
      title: "Completed Books",
      value: books.completed_books ?? 0,
      icon: BookCheck,
      color: "#3D8B75",
      background: "#EAF4F0",
    },
    {
      title: "Want to Read",
      value: books.want_to_read ?? 0,
      icon: BookPlus,
      color: "#64748B",
      background: "#F1F5F9",
    },
  ];

  const monthlyData = dashboard.monthly_statistics || [];
  const activity = dashboard.recent_activity || [];

  const pagesRead = Number(goal.pages_read_today) || 0;
  const targetPages = Number(goal.target_pages) || 0;
  const goalProgress = Math.min(
    100,
    Math.max(0, Number(goal.progress_percentage) || 0)
  );
  const remainingPages = Math.max(
    0,
    Number(goal.remaining_pages) || 0
  );

  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <div>
          <p className="dashboard-eyebrow">YOUR PERSONAL LIBRARY</p>
          <h1>Welcome to MyBookShelf</h1>
          <p className="dashboard-subtitle">
            Keep track of your books and celebrate your reading progress.
          </p>
        </div>

        <button
          className="dashboard-refresh-button"
          onClick={() => fetchDashboard(true)}
          disabled={refreshing}
        >
          <RefreshCw
            size={17}
            className={refreshing ? "dashboard-spinner" : ""}
          />
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </header>

      {error && (
        <div className="dashboard-error-message">
          {error}
          <button onClick={() => fetchDashboard(true)}>Retry</button>
        </div>
      )}

      <section className="dashboard-stats-grid">
        {statistics.map((item) => {
          const Icon = item.icon;

          return (
            <div className="dashboard-stat-card" key={item.title}>
              <div
                className="dashboard-stat-icon"
                style={{
                  color: item.color,
                  background: item.background,
                }}
              >
                <Icon size={23} />
              </div>

              <div className="dashboard-stat-info">
                <p>{item.title}</p>
                <h2>{item.value}</h2>
              </div>
            </div>
          );
        })}
      </section>

      <section className="dashboard-middle-grid">
        <div className="dashboard-card">
          <div className="dashboard-card-heading">
            <div className="dashboard-heading-icon goal-icon">
              <Target size={21} />
            </div>
            <div>
              <h2>Daily Reading Goal</h2>
              <p>Your daily reading progress</p>
            </div>
          </div>

          <div className="dashboard-goal-numbers">
            <strong>{pagesRead}</strong>
            <span>/ {targetPages} pages</span>
          </div>

          <div className="dashboard-progress-track">
            <div
              className="dashboard-progress-fill"
              style={{ width: `${goalProgress}%` }}
            />
          </div>

          <div className="dashboard-goal-footer">
            <span>{goalProgress}% completed</span>
            <span>{remainingPages} pages left</span>
          </div>

          <p className="dashboard-goal-message">
            {remainingPages > 0
              ? `${remainingPages} more pages to reach today's goal.`
              : "Congratulations! You completed today's reading goal."}
          </p>
        </div>

        <div className="dashboard-card">
          <div className="dashboard-card-heading">
            <div className="dashboard-heading-icon reading-icon">
              <Clock size={21} />
            </div>
            <div>
              <h2>Reading Statistics</h2>
              <p>Your overall reading activity</p>
            </div>
          </div>

          <div className="dashboard-reading-stat">
            <span>Total Pages Read</span>
            <strong>{reading.total_pages_read ?? 0}</strong>
          </div>

          <div className="dashboard-reading-stat">
            <span>Reading Time</span>
            <strong>{reading.total_reading_minutes ?? 0} min</strong>
          </div>

          <div className="dashboard-reading-stat">
            <span>Total Hours</span>
            <strong>{reading.total_reading_hours ?? 0} hrs</strong>
          </div>
        </div>
      </section>

      <section className="dashboard-middle-grid dashboard-chart-grid">
        <div className="dashboard-card">
          <div className="dashboard-card-heading">
            <div className="dashboard-heading-icon activity-icon">
              <TrendingUp size={21} />
            </div>
            <div>
              <h2>Monthly Reading Activity</h2>
              <p>Pages read each month</p>
            </div>
          </div>

          {monthlyData.length > 0 ? (
            <div className="dashboard-chart">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={monthlyData}
                  margin={{ top: 10, right: 10, left: -15, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#E2E8F0"
                  />
                  <XAxis
                    dataKey="month"
                    tick={{ fill: "#64748B", fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: "#64748B", fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: "#EAF4F0" }}
                    contentStyle={{
                      borderRadius: "10px",
                      border: "1px solid #E2E8F0",
                      boxShadow: "0 4px 12px rgba(15,23,42,0.06)",
                    }}
                  />
                  <Bar
                    dataKey="pages_read"
                    name="Pages Read"
                    fill="#3D8B75"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={45}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="dashboard-empty-state">
              <TrendingUp size={35} />
              <p>No monthly reading activity available yet.</p>
              <span>
                Start recording reading sessions to see your progress.
              </span>
            </div>
          )}
        </div>

        <div className="dashboard-card">
          <div className="dashboard-card-heading">
            <div className="dashboard-heading-icon insight-icon">
              <Star size={21} />
            </div>
            <div>
              <h2>Library Insights</h2>
              <p>Your library performance</p>
            </div>
          </div>

          <div className="dashboard-insight-value">
            <div>
              <span>Completion Rate</span>
              <strong>{insights.completion_rate ?? 0}%</strong>
            </div>
          </div>

          <div className="dashboard-insight-value">
            <div>
              <span>Average Rating</span>
              <strong>{insights.average_rating ?? 0} / 5</strong>
            </div>
          </div>

          <p className="dashboard-insight-message">
            Keep reading and recording your sessions to build your reading
            statistics.
          </p>
        </div>
      </section>

      <section className="dashboard-card dashboard-activity-card">
        <div className="dashboard-card-heading">
          <div className="dashboard-heading-icon activity-icon">
            <BookOpen size={21} />
          </div>
          <div>
            <h2>Recent Reading Activity</h2>
            <p>Your latest reading sessions</p>
          </div>
        </div>

        {activity.length > 0 ? (
          <div className="dashboard-activity-list">
            {activity.map((item, index) => (
              <div
                className="dashboard-activity-item"
                key={item.id || index}
              >
                <div className="dashboard-activity-book-icon">
                  <BookOpen size={19} />
                </div>

                <div className="dashboard-activity-info">
                  <strong>
                    {item.book_title || item.book || "Reading session"}
                  </strong>
                  <span>{item.reading_date || ""}</span>
                </div>

                <span className="dashboard-pages-badge">
                  {item.pages_read || 0} pages
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="dashboard-empty-state">
            <BookOpen size={35} />
            <p>No recent reading activity.</p>
            <span>Your reading sessions will appear here.</span>
          </div>
        )}
      </section>
    </div>
  );
}

export default Dashboard;
