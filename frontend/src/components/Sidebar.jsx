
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
        <div className="sidebar-brand-icon">
          <Library size={23} strokeWidth={2.2} />
        </div>

        <div className="sidebar-brand-text">
          <span className="sidebar-brand-name">MyBookShelf</span>
          <span className="sidebar-brand-caption">YOUR PERSONAL LIBRARY</span>
        </div>

        <button
          className="sidebar-close"
          onClick={onNavigate}
          aria-label="Close navigation"
        >
          <X size={21} />
        </button>
      </div>

      <div className="sidebar-menu">
        <p className="sidebar-section">MAIN MENU</p>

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
              <Icon size={19} strokeWidth={1.9} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="sidebar-bottom">
        <div className="sidebar-library-note">
          <BookOpen size={19} />
          <div>
            <strong>Keep reading!</strong>
            <span>Every page is progress.</span>
          </div>
        </div>

        <button className="sidebar-logout" onClick={handleLogout}>
          <LogOut size={19} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
