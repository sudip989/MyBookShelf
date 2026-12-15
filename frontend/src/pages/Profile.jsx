
import { useEffect, useState } from "react";
import { User, Mail, Calendar, Shield } from "lucide-react";
import api from "../services/api";

function Profile() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const response = await api.get("/auth/me/");
        setUser(response.data);
      } catch (err) {
        setError("Unable to load your profile.");
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, []);

  if (loading) return <p style={styles.message}>Loading profile...</p>;
  if (error) return <p style={styles.error}>{error}</p>;
  if (!user) return null;

  const fullName =
    `${user.first_name || ""} ${user.last_name || ""}`.trim() ||
    user.username;

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <h1>My Profile</h1>
        <p>View your MyBookShelf account information.</p>
      </div>

      <div style={styles.card}>
        <div style={styles.avatar}>
          <User size={42} />
        </div>

        <h2>{fullName}</h2>
        <p style={styles.username}>@{user.username}</p>

        <div style={styles.divider} />

        <div style={styles.details}>
          <div style={styles.item}>
            <Mail size={20} />
            <div>
              <small>Email Address</small>
              <p>{user.email || "Not provided"}</p>
            </div>
          </div>

          <div style={styles.item}>
            <User size={20} />
            <div>
              <small>Username</small>
              <p>{user.username}</p>
            </div>
          </div>

          <div style={styles.item}>
            <Shield size={20} />
            <div>
              <small>Account Status</small>
              <p>{user.is_active ? "Active" : "Inactive"}</p>
            </div>
          </div>

          {user.date_joined && (
            <div style={styles.item}>
              <Calendar size={20} />
              <div>
                <small>Member Since</small>
                <p>{new Date(user.date_joined).toLocaleDateString()}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: { padding: "32px", color: "#1e293b" },
  header: { marginBottom: "28px" },
  card: {
    maxWidth: "650px",
    margin: "0 auto",
    padding: "35px",
    background: "#ffffff",
    borderRadius: "16px",
    boxShadow: "0 4px 18px rgba(0,0,0,0.06)",
    textAlign: "center",
  },
  avatar: {
    width: "90px",
    height: "90px",
    borderRadius: "50%",
    background: "#e0e7ff",
    color: "#4338ca",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    margin: "0 auto 18px",
  },
  username: { color: "#64748b", marginTop: "5px" },
  divider: { height: "1px", background: "#e2e8f0", margin: "28px 0" },
  details: { textAlign: "left", display: "grid", gap: "22px" },
  item: { display: "flex", alignItems: "center", gap: "15px", color: "#475569" },
  message: { padding: "30px" },
  error: { padding: "30px", color: "#dc2626" },
};

export default Profile;
