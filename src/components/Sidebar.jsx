import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  FolderKanban,
  ListTodo,
  Activity,
  LogOut,
  Layers,
} from "lucide-react";

function Sidebar({ user, onLogout }) {
  const links = [
    { path: "/", name: "Dashboard", icon: LayoutDashboard },
    { path: "/projects", name: "Projects", icon: FolderKanban },
    { path: "/tasks", name: "Tasks", icon: ListTodo },
    { path: "/activity", name: "Activity", icon: Activity },
  ];

  return (
    <aside className="sidebar">
      <div className="brand">
        <Layers size={28} />
        <h2>TaskFlow</h2>
      </div>

      <p className="sidebar-subtitle">
        Project Management
      </p>

      <nav className="sidebar-nav">
        {links.map(({ path, name, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === "/"}
            className={({ isActive }) =>
              `nav-link ${isActive ? "active" : ""}`
            }
          >
            <Icon size={20} />
            <span>{name}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <div className="user-profile">
          <div className="avatar">
            {user?.name?.charAt(0).toUpperCase() || "U"}
          </div>

          <div>
            <strong>{user?.name || "Guest User"}</strong>
            <p>My Workspace</p>
          </div>
        </div>

        <button
          className="logout-btn"
          onClick={onLogout}
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;