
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

function Dashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = async () => {
    try {
      setLoading(true);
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
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div style={styles.center}>
        <RefreshCw size={30} className="spin" />
        <p>Loading your library...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={styles.center}>
        <p style={{ color: "#dc2626" }}>{error}</p>
        <button style={styles.retryButton} onClick={fetchDashboard}>
          Try Again
        </button>
      </div>
    );
  }

  const books = dashboard.book_statistics;
  const reading = dashboard.reading_statistics;
  const goal = dashboard.daily_reading_goal;
  const insights = dashboard.library_insights;

  const statistics = [
    {
      title: "Total Books",
      value: books.total_books,
      icon: <BookOpen size={25} />,
      color: "#4f46e5",
      background: "#eef2ff",
    },
    {
      title: "Currently Reading",
      value: books.currently_reading,
      icon: <BookMarked size={25} />,
      color: "#d97706",
      background: "#fffbeb",
    },
    {
      title: "Completed Books",
      value: books.completed_books,
      icon: <BookCheck size={25} />,
      color: "#059669",
      background: "#ecfdf5",
    },
    {
      title: "Want to Read",
      value: books.want_to_read,
      icon: <BookPlus size={25} />,
      color: "#7c3aed",
      background: "#f5f3ff",
    },
  ];

  const monthlyData = dashboard.monthly_statistics || [];
  const activity = dashboard.recent_activity || [];

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <div>
          <h1 style={styles.title}>MyBookShelf Dashboard</h1>
          <p style={styles.subtitle}>
            Welcome to your personal reading space.
          </p>
        </div>

        <button style={styles.refreshButton} onClick={fetchDashboard}>
          <RefreshCw size={17} />
          Refresh
        </button>
      </header>

      <section style={styles.statsGrid}>
        {statistics.map((item) => (
          <div style={styles.statCard} key={item.title}>
            <div
              style={{
                ...styles.iconBox,
                color: item.color,
                background: item.background,
              }}
            >
              {item.icon}
            </div>

            <div>
              <p style={styles.statTitle}>{item.title}</p>
              <h2 style={styles.statValue}>{item.value}</h2>
            </div>
          </div>
        ))}
      </section>

      <section style={styles.middleGrid}>
        <div style={styles.card}>
          <div style={styles.cardHeading}>
            <Target color="#4f46e5" size={22} />
            <h2>Daily Reading Goal</h2>
          </div>

          <div style={styles.goalNumbers}>
            <h2>{goal.pages_read_today}</h2>
            <span>/ {goal.target_pages} pages</span>
          </div>

          <div style={styles.progressBackground}>
            <div
              style={{
                ...styles.progressFill,
                width: `${Math.min(goal.progress_percentage, 100)}%`,
              }}
            />
          </div>

          <p style={styles.mutedText}>
            {goal.progress_percentage}% completed
          </p>

          <p style={styles.goalMessage}>
            {goal.remaining_pages > 0
              ? `${goal.remaining_pages} pages remaining to reach today's goal.`
              : "Congratulations! You completed today's reading goal."}
          </p>
        </div>

        <div style={styles.card}>
          <div style={styles.cardHeading}>
            <Clock color="#d97706" size={22} />
            <h2>Reading Statistics</h2>
          </div>

          <div style={styles.readingStat}>
            <span>Total Pages Read</span>
            <strong>{reading.total_pages_read}</strong>
          </div>

          <div style={styles.readingStat}>
            <span>Reading Time</span>
            <strong>{reading.total_reading_minutes} min</strong>
          </div>

          <div style={styles.readingStat}>
            <span>Total Hours</span>
            <strong>{reading.total_reading_hours} hrs</strong>
          </div>
        </div>
      </section>

      <section style={styles.middleGrid}>
        <div style={styles.card}>
          <div style={styles.cardHeading}>
            <TrendingUp color="#059669" size={22} />
            <h2>Monthly Reading Activity</h2>
          </div>

          {monthlyData.length > 0 ? (
            <div style={{ width: "100%", height: 260 }}>
              <ResponsiveContainer>
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Bar
                    dataKey="pages_read"
                    fill="#4f46e5"
                    radius={[5, 5, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div style={styles.emptyState}>
              <TrendingUp size={35} color="#9ca3af" />
              <p>No monthly reading activity available yet.</p>
              <span>Start recording reading sessions to see your progress.</span>
            </div>
          )}
        </div>

        <div style={styles.card}>
          <div style={styles.cardHeading}>
            <Star color="#eab308" size={22} />
            <h2>Library Insights</h2>
          </div>

          <div style={styles.insightValue}>
            <span>Completion Rate</span>
            <strong>{insights.completion_rate}%</strong>
          </div>

          <div style={styles.insightValue}>
            <span>Average Rating</span>
            <strong>{insights.average_rating} / 5</strong>
          </div>

          <p style={styles.insightMessage}>
            Keep reading and recording your sessions to build your reading
            statistics.
          </p>
        </div>
      </section>

      <section style={styles.card}>
        <div style={styles.cardHeading}>
          <BookOpen color="#4f46e5" size={22} />
          <h2>Recent Reading Activity</h2>
        </div>

        {activity.length > 0 ? (
          <div style={styles.activityList}>
            {activity.map((item, index) => (
              <div style={styles.activityItem} key={item.id || index}>
                <div>
                  <strong>{item.book_title || item.book || "Reading session"}</strong>
                  <p style={styles.mutedText}>
                    {item.reading_date || ""}
                  </p>
                </div>

                <span>{item.pages_read || 0} pages</span>
              </div>
            ))}
          </div>
        ) : (
          <div style={styles.emptyState}>
            <BookOpen size={35} color="#9ca3af" />
            <p>No recent reading activity.</p>
            <span>Your reading sessions will appear here.</span>
          </div>
        )}
      </section>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f8fafc",
    padding: "30px",
    color: "#1f2937",
    boxSizing: "border-box",
  },

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "15px",
    marginBottom: "30px",
  },

  title: {
    fontSize: "28px",
    margin: 0,
    color: "#111827",
  },

  subtitle: {
    color: "#6b7280",
    marginTop: "8px",
  },

  refreshButton: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "10px 16px",
    background: "#4f46e5",
    color: "white",
    border: "none",
    borderRadius: "7px",
    cursor: "pointer",
  },

  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
    gap: "18px",
    marginBottom: "22px",
  },

  statCard: {
    background: "white",
    padding: "22px",
    borderRadius: "12px",
    display: "flex",
    alignItems: "center",
    gap: "16px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.04)",
  },

  iconBox: {
    width: "52px",
    height: "52px",
    borderRadius: "10px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },

  statTitle: {
    color: "#6b7280",
    fontSize: "13px",
    margin: 0,
  },

  statValue: {
    fontSize: "26px",
    margin: "7px 0 0",
  },

  middleGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
    gap: "20px",
    marginBottom: "22px",
  },

  card: {
    background: "white",
    padding: "24px",
    borderRadius: "12px",
    marginBottom: "22px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.04)",
    minWidth: 0,
  },

  cardHeading: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    marginBottom: "22px",
  },

  goalNumbers: {
    display: "flex",
    alignItems: "baseline",
    gap: "8px",
  },

  progressBackground: {
    width: "100%",
    height: "12px",
    background: "#e5e7eb",
    borderRadius: "20px",
    overflow: "hidden",
    marginTop: "15px",
  },

  progressFill: {
    height: "100%",
    background: "#4f46e5",
    borderRadius: "20px",
    transition: "width 0.4s ease",
  },

  mutedText: {
    color: "#9ca3af",
    fontSize: "13px",
  },

  goalMessage: {
    color: "#4b5563",
    fontSize: "14px",
  },

  readingStat: {
    display: "flex",
    justifyContent: "space-between",
    padding: "13px 0",
    borderBottom: "1px solid #f3f4f6",
  },

  emptyState: {
    textAlign: "center",
    padding: "25px 10px",
    color: "#6b7280",
  },

  insightValue: {
    display: "flex",
    justifyContent: "space-between",
    padding: "15px 0",
    borderBottom: "1px solid #f3f4f6",
  },

  insightMessage: {
    marginTop: "20px",
    color: "#6b7280",
    fontSize: "14px",
    lineHeight: 1.6,
  },

  activityList: {
    display: "flex",
    flexDirection: "column",
  },

  activityItem: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "12px",
    padding: "15px 0",
    borderBottom: "1px solid #f3f4f6",
  },

  retryButton: {
    padding: "10px 20px",
    background: "#4f46e5",
    color: "white",
    border: "none",
    borderRadius: "7px",
    cursor: "pointer",
  },

  center: {
    minHeight: "80vh",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    gap: "12px",
  },
};

export default Dashboard;
