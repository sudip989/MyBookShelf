
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  BookOpen,
  FolderOpen,
  Clock,
  Target,
  LogOut,
  Library,
  User,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

function Sidebar() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const links = [
    { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/books", label: "My Books", icon: BookOpen },
    { to: "/categories", label: "Categories", icon: FolderOpen },
    { to: "/reading-sessions", label: "Reading Tracker", icon: Clock },
    { to: "/reading-goal", label: "Daily Goal", icon: Target },
    { to: "/profile", label: "My Profile", icon: User },
  ];

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <aside style={styles.sidebar}>
      <div style={styles.brand}>
        <Library size={27} />
        <span>MyBookShelf</span>
      </div>

      <p style={styles.section}>MENU</p>

      <nav style={styles.nav}>
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            style={({ isActive }) => ({
              ...styles.link,
              ...(isActive ? styles.active : {}),
            })}
          >
            <Icon size={19} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <button onClick={handleLogout} style={styles.logout}>
        <LogOut size={19} />
        <span>Logout</span>
      </button>
    </aside>
  );
}

const styles = {
  sidebar: {
    width: 245,
    minWidth: 245,
    minHeight: "100vh",
    background: "#0f172a",
    color: "white",
    padding: "25px 15px",
    boxSizing: "border-box",
    display: "flex",
    flexDirection: "column",
  },

  brand: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    fontSize: 20,
    fontWeight: 700,
    padding: "5px 10px 35px",
  },

  section: {
    color: "#94a3b8",
    fontSize: 11,
    fontWeight: 700,
    paddingLeft: 12,
    letterSpacing: 1,
  },

  nav: {
    display: "grid",
    gap: 8,
  },

  link: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    padding: "12px",
    borderRadius: 8,
    color: "#cbd5e1",
    textDecoration: "none",
    fontSize: 14,
    transition: "background 0.2s ease",
  },

  active: {
    background: "#4f46e5",
    color: "white",
  },

  logout: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    padding: 12,
    marginTop: "auto",
    background: "#1e293b",
    border: 0,
    borderRadius: 8,
    color: "white",
    cursor: "pointer",
    fontSize: 14,
  },
};

export default Sidebar;
