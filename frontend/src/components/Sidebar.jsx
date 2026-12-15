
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
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

function Sidebar({ mobileOpen, onNavigate }) {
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
    onNavigate?.();
    navigate("/login");
  };

  return (
    <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
      <div className="sidebar-brand">
        <Library size={27} />
        <span>MyBookShelf</span>

        <button
          className="sidebar-close"
          onClick={onNavigate}
          aria-label="Close navigation"
        >
          <X size={22} />
        </button>
      </div>

      <p className="sidebar-section">MENU</p>

      <nav className="sidebar-nav">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onNavigate}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? "sidebar-link-active" : ""}`
            }
          >
            <Icon size={19} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <button className="sidebar-logout" onClick={handleLogout}>
        <LogOut size={19} />
        <span>Logout</span>
      </button>
    </aside>
  );
}

export default Sidebar;
