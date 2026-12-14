
import { useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Sidebar from "./components/Sidebar";
import Dashboard from "./pages/Dashboard";
import Projects from "./pages/Projects";
import Tasks from "./pages/Tasks";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Activity from "./pages/Activity";

import "./App.css";

function App() {
  // Temporary application state
  const [user, setUser] = useState(null);
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [activities, setActivities] = useState([]);

  const [serverStatus] = useState({
    online: false,
    database: false,
    server: "Not connected",
  });

  // Generate temporary unique IDs
  const generateId = () => crypto.randomUUID();

  // Activity logging
  const addActivity = (action) => {
    const activity = {
      id: generateId(),
      action,
      created_at: new Date().toISOString(),
    };

    setActivities((prev) => [activity, ...prev]);
  };

  // Temporary login for frontend testing
  const handleLogin = async ({ email, password }) => {
    if (
      email.toLowerCase() !== "demo@taskflow.com" ||
      password !== "Demo1234"
    ) {
      throw new Error(
        "Invalid demo credentials. Use demo@taskflow.com and Demo1234."
      );
    }

    const loggedInUser = {
      id: 1,
      name: "Demo User",
      email,
    };

    setUser(loggedInUser);
    addActivity("User logged in");
  };

  // Temporary signup for frontend testing
  const handleSignup = async ({ name, email }) => {
    const newUser = {
      id: generateId(),
      name,
      email,
    };

    setProjects([]);
    setTasks([]);
    setActivities([]);
    setUser(newUser);

    addActivity("Created a new demo account");
  };

  // Logout
  const handleLogout = () => {
    setUser(null);
    setProjects([]);
    setTasks([]);
    setActivities([]);

    localStorage.removeItem("token");
  };

  // ==========================
  // PROJECT MANAGEMENT
  // ==========================

  const handleAddProject = (projectData) => {
    const newProject = {
      id: generateId(),
      user_id: user.id,
      ...projectData,
      created_at: new Date().toISOString(),
    };

    setProjects((prev) => [newProject, ...prev]);

    addActivity(
      `Created project "${newProject.name}"`
    );
  };

  const handleUpdateProject = (id, projectData) => {
    setProjects((prev) =>
      prev.map((project) =>
        project.id === id
          ? { ...project, ...projectData }
          : project
      )
    );

    addActivity(
      `Updated project "${projectData.name}"`
    );
  };

  const handleDeleteProject = (id) => {
    const project = projects.find(
      (item) => item.id === id
    );

    setProjects((prev) =>
      prev.filter((item) => item.id !== id)
    );

    // Delete associated tasks
    setTasks((prev) =>
      prev.filter((task) => task.project_id !== id)
    );

    addActivity(
      `Deleted project "${project?.name || "Unknown"}"`
    );
  };

  // ==========================
  // TASK MANAGEMENT
  // ==========================

  const handleAddTask = (taskData) => {
    const newTask = {
      id: generateId(),
      ...taskData,
      created_at: new Date().toISOString(),
    };

    setTasks((prev) => [newTask, ...prev]);

    addActivity(
      `Created task "${newTask.title}"`
    );
  };

  const handleUpdateTask = (id, taskData) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id
          ? { ...task, ...taskData }
          : task
      )
    );

    addActivity(
      `Updated task "${taskData.title}"`
    );
  };

  const handleDeleteTask = (id) => {
    const task = tasks.find(
      (item) => item.id === id
    );

    setTasks((prev) =>
      prev.filter((item) => item.id !== id)
    );

    addActivity(
      `Deleted task "${task?.title || "Unknown"}"`
    );
  };

  // ==========================
  // APPLICATION ROUTES
  // ==========================

  return (
    <BrowserRouter>
      {!user ? (
        <Routes>
          <Route
            path="/login"
            element={
              <Login onLogin={handleLogin} />
            }
          />

          <Route
            path="/signup"
            element={
              <Signup onSignup={handleSignup} />
            }
          />

          <Route
            path="*"
            element={
              <Navigate to="/login" replace />
            }
          />
        </Routes>
      ) : (
        <div className="app-layout">
          <Sidebar
            user={user}
            onLogout={handleLogout}
          />

          <main className="main-content">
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
                element={
                  <Activity activities={activities} />
                }
              />

              <Route
                path="*"
                element={<Navigate to="/" replace />}
              />
            </Routes>
          </main>
        </div>
      )}
    </BrowserRouter>
  );
}

export default App;
