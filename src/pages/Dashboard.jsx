
import {
  FolderKanban,
  ListTodo,
  Clock,
  CheckCircle,
  KeyRound,
  Server,
  Database,
} from "lucide-react";

function Dashboard({
  user,
  projects = [],
  tasks = [],
  serverStatus = null,
}) {
  const completed = tasks.filter(
    (task) => task.status === "Completed"
  ).length;

  const pending = tasks.filter(
    (task) => task.status === "To Do"
  ).length;

  const inProgress = tasks.filter(
    (task) => task.status === "In Progress"
  ).length;

  const progress = tasks.length
    ? Math.round((completed / tasks.length) * 100)
    : 0;
  const recentTasks = [...tasks]
    .sort(
      (a, b) =>
        new Date(b.created_at) - new Date(a.created_at)
    )
    .slice(0, 5);

  const stats = [
    {
      title: "Total Projects",
      value: projects.length,
      icon: FolderKanban,
      color: "blue",
    },
    {
      title: "Total Tasks",
      value: tasks.length,
      icon: ListTodo,
      color: "purple",
    },
    {
      title: "Pending Tasks",
      value: pending,
      icon: Clock,
      color: "orange",
    },
    {
      title: "In Progress",
      value: inProgress,
      icon: Clock,
      color: "blue",
    },
    {
      title: "Completed Tasks",
      value: completed,
      icon: CheckCircle,
      color: "green",
    },
  ];

  return (
    <div className="dashboard">
      <div className="page-header">
        <h1>Dashboard</h1>
        <p>
          Welcome back, {user?.name || "User"}!
          Here is your workspace overview.
        </p>
      </div>

      <div className="stats-grid">
        {stats.map(({ title, value, icon: Icon, color }) => (
          <div className="stat-card" key={title}>
            <div className={`stat-icon ${color}`}>
              <Icon size={24} />
            </div>

            <div>
              <p>{title}</p>
              <h2>{value}</h2>
            </div>
          </div>
        ))}
      </div>

      <div className="content-card">
        <h2>Task Progress</h2>

        <div className="progress-info">
          <span>Overall Completion</span>
          <strong>{progress}%</strong>
        </div>

        <div className="progress-bar">
          <div
            className="progress-fill"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="progress-details">
          <span>To Do: {pending}</span>
          <span>In Progress: {inProgress}</span>
          <span>Completed: {completed}</span>
        </div>
      </div>

      <div className="content-card">
        <h2>Recent Tasks</h2>

        {tasks.length === 0 ? (
          <p className="empty-state">
            No tasks available. Create your first task.
          </p>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Task</th>
                  <th>Project</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Due Date</th>
                </tr>
              </thead>

              <tbody>
                {recentTasks.map((task) => (
                  <tr key={task.id}>
                    <td>{task.title}</td>

                    <td>
                      {projects.find(
                        (project) =>
                          project.id === task.project_id
                      )?.name || "Unknown"}
                    </td>

                    <td>
                      <span
                        className={`priority ${
                          task.priority.toLowerCase()
                        }`}
                      >
                        {task.priority}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`status ${
                          task.status
                            .toLowerCase()
                            .replaceAll(" ", "-")
                        }`}
                      >
                        {task.status}
                      </span>
                    </td>

                    <td>{task.due_date || "Not set"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="content-card">
        <h2>Infrastructure Status</h2>

        <div className="infrastructure-grid">
          <div className="infra-item">
            <Server size={24} />

            <div>
              <h3>Backend Server</h3>
              <p>Environment: {serverStatus?.environment || "unknown"}</p>
            </div>

            <span
              className={`connection-status ${
                serverStatus?.online ? "online" : "offline"
              }`}
            >
              {serverStatus?.online ? "Online" : "Offline"}
            </span>
          </div>

          <div className="infra-item">
            <Database size={24} />

            <div>
              <h3>Azure Cosmos DB</h3>
            </div>

            <span
              className={`connection-status ${
                serverStatus?.cosmosDb ? "online" : "offline"
              }`}
            >
              {serverStatus?.cosmosDb
                ? "Connected"
                : "Disconnected"}
            </span>
          </div>

          <div className="infra-item">
            <KeyRound size={24} />

            <div>
              <h3>Azure Key Vault</h3>
              <p>Application configuration</p>
            </div>

            <span
              className={`connection-status ${
                serverStatus?.keyVault ? "online" : "offline"
              }`}
            >
              {serverStatus?.keyVault ? "Ready" : "Unavailable"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
