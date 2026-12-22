import { useCallback, useEffect, useRef, useState } from "react";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from "react-router-dom";

import Sidebar from "./components/Sidebar";
import Activity from "./pages/Activity";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Projects from "./pages/Projects";
import Signup from "./pages/Signup";
import Tasks from "./pages/Tasks";
import api, { getApiErrorMessage } from "./services/api";

import "./App.css";

const getTokenExpiration = (token) => {
  try {
    const encodedPayload = token.split(".")[1];
    if (!encodedPayload) return null;

    const base64 = encodedPayload
      .replace(/-/g, "+")
      .replace(/_/g, "/")
      .padEnd(Math.ceil(encodedPayload.length / 4) * 4, "=");
    const claims = JSON.parse(window.atob(base64));
    const expiration = Number(claims.exp);

    return Number.isFinite(expiration) ? expiration * 1000 : null;
  } catch {
    return null;
  }
};

function App() {
  const [user, setUser] = useState(null);
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [activities, setActivities] = useState([]);
  const [serverStatus, setServerStatus] = useState({
    online: false,
    cosmosDb: false,
    keyVault: false,
    environment: "unknown",
  });
  const [isInitializing, setIsInitializing] = useState(true);
  const [isWorkspaceLoading, setIsWorkspaceLoading] = useState(false);
  const [appError, setAppError] = useState("");
  const [appSuccess, setAppSuccess] = useState("");
  const sessionVersion = useRef(0);

  const clearSession = useCallback((message = "") => {
    sessionVersion.current += 1;
    localStorage.removeItem("token");
    setUser(null);
    setProjects([]);
    setTasks([]);
    setActivities([]);
    setIsWorkspaceLoading(false);
    setIsInitializing(false);
    setAppError(message);
    setAppSuccess("");
  }, []);

  const loadWorkspaceData = useCallback(async () => {
    const requestVersion = sessionVersion.current;
    setIsWorkspaceLoading(true);

    try {
      const [projectsResponse, tasksResponse, activityResponse] =
        await Promise.all([
          api.get("/projects"),
          api.get("/tasks"),
          api.get("/activity"),
        ]);

      if (requestVersion !== sessionVersion.current) return;

      setProjects(projectsResponse.data.projects);
      setTasks(tasksResponse.data.tasks);
      setActivities(activityResponse.data.activities);
      setAppError("");
      setAppSuccess("");
    } catch (error) {
      if (requestVersion !== sessionVersion.current) return;

      setProjects([]);
      setTasks([]);
      setActivities([]);
      if (error.response?.status !== 401) {
        setAppError(
          getApiErrorMessage(error, "Unable to load your workspace.")
        );
      }
    } finally {
      if (requestVersion === sessionVersion.current) {
        setIsWorkspaceLoading(false);
      }
    }
  }, []);

  const refreshActivity = async () => {
    const requestVersion = sessionVersion.current;

    try {
      const response = await api.get("/activity");
      if (requestVersion === sessionVersion.current) {
        setActivities(response.data.activities);
      }
    } catch (error) {
      if (
        requestVersion === sessionVersion.current &&
        error.response?.status !== 401
      ) {
        setAppError(
          getApiErrorMessage(error, "Unable to refresh activity history.")
        );
      }
    }
  };

  const establishSession = async ({ token, user: authenticatedUser }) => {
    sessionVersion.current += 1;
    localStorage.setItem("token", token);
    setUser(authenticatedUser);
    setProjects([]);
    setTasks([]);
    setActivities([]);
    setAppError("");
    setAppSuccess("");
    await loadWorkspaceData();
  };

  const handleLogin = async (credentials) => {
    const response = await api.post("/auth/login", credentials);
    await establishSession(response.data);
  };

  const handleSignup = async (details) => {
    const response = await api.post("/auth/signup", details);
    await establishSession(response.data);
  };

  const handleLogout = () => {
    clearSession();
  };

  const handleAddProject = async (projectData) => {
    const requestVersion = sessionVersion.current;
    setAppSuccess("");
    const response = await api.post("/projects", projectData);
    if (requestVersion !== sessionVersion.current) return;

    setProjects((current) => [response.data.project, ...current]);
    setAppError("");
    setAppSuccess("Project created successfully.");
    await refreshActivity();
  };

  const handleUpdateProject = async (id, projectData) => {
    const requestVersion = sessionVersion.current;
    setAppSuccess("");
    const response = await api.put(`/projects/${id}`, projectData);
    if (requestVersion !== sessionVersion.current) return;

    setProjects((current) =>
      current.map((project) =>
        project.id === id ? response.data.project : project
      )
    );
    setAppError("");
    setAppSuccess("Project updated successfully.");
    await refreshActivity();
  };

  const handleDeleteProject = async (id) => {
    const requestVersion = sessionVersion.current;
    setAppSuccess("");
    await api.delete(`/projects/${id}`);
    if (requestVersion !== sessionVersion.current) return;

    setProjects((current) => current.filter((project) => project.id !== id));
    setTasks((current) =>
      current.filter((task) => task.project_id !== id)
    );
    setAppError("");
    setAppSuccess("Project deleted successfully.");
    await refreshActivity();
  };

  const handleAddTask = async (taskData) => {
    const requestVersion = sessionVersion.current;
    setAppSuccess("");
    const response = await api.post("/tasks", taskData);
    if (requestVersion !== sessionVersion.current) return;

    setTasks((current) => [response.data.task, ...current]);
    setAppError("");
    setAppSuccess("Task created successfully.");
    await refreshActivity();
  };

  const handleUpdateTask = async (id, taskData) => {
    const requestVersion = sessionVersion.current;
    setAppSuccess("");
    const response = await api.put(`/tasks/${id}`, taskData);
    if (requestVersion !== sessionVersion.current) return;

    setTasks((current) =>
      current.map((task) =>
        task.id === id ? response.data.task : task
      )
    );
    setAppError("");
    setAppSuccess("Task updated successfully.");
    await refreshActivity();
  };

  const handleDeleteTask = async (id) => {
    const requestVersion = sessionVersion.current;
    setAppSuccess("");
    await api.delete(`/tasks/${id}`);
    if (requestVersion !== sessionVersion.current) return;

    setTasks((current) => current.filter((task) => task.id !== id));
    setAppError("");
    setAppSuccess("Task deleted successfully.");
    await refreshActivity();
  };

  useEffect(() => {
    const handleUnauthorized = () => {
      clearSession("Your session has expired. Please sign in again.");
    };

    window.addEventListener("taskflow:unauthorized", handleUnauthorized);
    return () =>
      window.removeEventListener(
        "taskflow:unauthorized",
        handleUnauthorized
      );
  }, [clearSession]);

  useEffect(() => {
    let active = true;

    const restoreSession = async () => {
      if (!localStorage.getItem("token")) {
        setIsInitializing(false);
        return;
      }

      try {
        const response = await api.get("/auth/me");
        if (!active) return;

        setUser(response.data.user);
        await loadWorkspaceData();
      } catch (error) {
        if (active && error.response?.status !== 401) {
          setAppError(
            getApiErrorMessage(error, "Unable to restore your session.")
          );
        }
      } finally {
        if (active) setIsInitializing(false);
      }
    };

    restoreSession();
    return () => {
      active = false;
    };
  }, [loadWorkspaceData]);

  useEffect(() => {
    const checkTokenExpiration = () => {
      const token = localStorage.getItem("token");
      if (!token) return;

      const expiration = getTokenExpiration(token);
      if (expiration !== null && expiration <= Date.now()) {
        clearSession("Your session has expired. Please sign in again.");
      }
    };

    checkTokenExpiration();
    const timer = window.setInterval(checkTokenExpiration, 10000);
    return () => window.clearInterval(timer);
  }, [clearSession]);

  useEffect(() => {
    let active = true;

    const loadHealth = async () => {
      try {
        const response = await api.get("/health");
        if (active) setServerStatus(response.data);
      } catch (error) {
        if (!active) return;

        const health = error.response?.data || {};
        setServerStatus({
          online: Boolean(health.online),
          cosmosDb: Boolean(health.cosmosDb),
          keyVault: Boolean(health.keyVault),
          environment: health.environment || "unknown",
        });
      }
    };

    loadHealth();
    const timer = window.setInterval(loadHealth, 30000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  return (
    <BrowserRouter>
      {isInitializing ? (
        <div className="app-loading" role="status">
          Restoring your session...
        </div>
      ) : !user ? (
        <Routes>
          <Route
            path="/login"
            element={
              <Login
                onLogin={handleLogin}
                initialError={appError}
              />
            }
          />
          <Route
            path="/signup"
            element={
              <Signup
                onSignup={handleSignup}
                initialError={appError}
              />
            }
          />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      ) : (
        <div className="app-layout">
          <Sidebar user={user} onLogout={handleLogout} />
          <main className="main-content">
            {appError && (
              <div className="app-error-banner" role="alert">
                {appError}
              </div>
            )}
            {appSuccess && (
              <div className="app-success-banner" role="status">
                {appSuccess}
              </div>
            )}
            {isWorkspaceLoading && (
              <p className="workspace-loading" role="status">
                Loading your workspace...
              </p>
            )}
            <Routes>
              <Route
                path="/"
                element={
                  <Dashboard
                    user={user}
                    projects={projects}
                    tasks={tasks}
                    serverStatus={serverStatus}
                  />
                }
              />
              <Route
                path="/projects"
                element={
                  <Projects
                    projects={projects}
                    tasks={tasks}
                    onAddProject={handleAddProject}
                    onUpdateProject={handleUpdateProject}
                    onDeleteProject={handleDeleteProject}
                    onUpdateTask={handleUpdateTask}
                  />
                }
              />
              <Route
                path="/tasks"
                element={
                  <Tasks
                    projects={projects}
                    tasks={tasks}
                    onAddTask={handleAddTask}
                    onUpdateTask={handleUpdateTask}
                    onDeleteTask={handleDeleteTask}
                  />
                }
              />
              <Route
                path="/activity"
                element={<Activity activities={activities} />}
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      )}
    </BrowserRouter>
  );
}

export default App;
