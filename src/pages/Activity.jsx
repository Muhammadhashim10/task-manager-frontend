
import { useState } from "react";
import {
  Activity as ActivityIcon,
  PlusCircle,
  Pencil,
  Trash2,
  LogIn,
  Clock,
  Search,
} from "lucide-react";

function Activity({ activities = [] }) {
  const [search, setSearch] = useState("");

  const getIcon = (action) => {
    const text = action.toLowerCase();

    if (text.includes("created")) {
      return PlusCircle;
    }

    if (text.includes("updated")) {
      return Pencil;
    }

    if (text.includes("deleted")) {
      return Trash2;
    }

    if (text.includes("logged in")) {
      return LogIn;
    }

    return ActivityIcon;
  };

  const getColor = (action) => {
    const text = action.toLowerCase();

    if (text.includes("created")) return "green";
    if (text.includes("updated")) return "blue";
    if (text.includes("deleted")) return "red";
    if (text.includes("logged in")) return "purple";

    return "orange";
  };

  const filteredActivities = activities
    .filter((item) =>
      item.action
        .toLowerCase()
        .includes(search.toLowerCase())
    )
    .sort(
      (a, b) =>
        new Date(b.created_at) -
        new Date(a.created_at)
    );

  return (
    <div className="activity-page">
      <div className="page-header">
        <h1>Activity History</h1>
        <p>Track recent actions across your workspace.</p>
      </div>

      <div className="content-card">
        <div className="header-actions">
          <h2>Recent Activity</h2>

          <div className="search-box">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search activity..."
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
            />
          </div>
        </div>

        {filteredActivities.length === 0 ? (
          <div className="empty-state">
            <ActivityIcon size={48} />

            <h3>No activity found</h3>

            <p>
              Your workspace actions will appear here.
            </p>
          </div>
        ) : (
          <div className="activity-list">
            {filteredActivities.map((item) => {
              const Icon = getIcon(item.action);
              const color = getColor(item.action);

              return (
                <div
                  className="activity-item"
                  key={item.id}
                >
                  <div className={`stat-icon ${color}`}>
                    <Icon size={21} />
                  </div>

                  <div className="activity-details">
                    <strong>{item.action}</strong>

                    <div className="activity-time">
                      <Clock size={14} />

                      <span>
                        {new Date(
                          item.created_at
                        ).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="activity-footer">
          Showing {filteredActivities.length} of{" "}
          {activities.length} activities
        </div>
      </div>
    </div>
  );
}

export default Activity;
