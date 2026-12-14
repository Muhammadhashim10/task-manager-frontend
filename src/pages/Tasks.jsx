
import { useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  ListTodo,
  X,
} from "lucide-react";
import { getApiErrorMessage } from "../services/api";

const initialForm = {
  title: "",
  description: "",
  project_id: "",
  priority: "Medium",
  status: "To Do",
  due_date: "",
};

function Tasks({
  projects = [],
  tasks = [],
  onAddTask,
  onUpdateTask,
  onDeleteTask,
}) {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(initialForm);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [projectFilter, setProjectFilter] = useState("All");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
    setShowForm(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.title.trim() || !form.project_id) {
      setError("Task title and project are required.");
      return;
    }

    const project = projects.find(
      (p) => String(p.id) === String(form.project_id)
    );

    if (!project) {
      setError("Select a project you own.");
      return;
    }

    const taskData = {
      ...form,
      title: form.title.trim(),
      description: form.description.trim(),
      project_id: project.id,
      due_date: form.due_date || null,
    };

    setSaving(true);
    try {
      if (editingId !== null) {
        await onUpdateTask(editingId, taskData);
      } else {
        await onAddTask(taskData);
      }

      resetForm();
    } catch (requestError) {
      setError(
        getApiErrorMessage(requestError, "Unable to save the task.")
      );
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (task) => {
    setEditingId(task.id);

    setForm({
      title: task.title,
      description: task.description || "",
      project_id: String(task.project_id),
      priority: task.priority,
      status: task.status,
      due_date: task.due_date
        ? task.due_date.slice(0, 10)
        : "",
    });

    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this task?")) {
      setError("");
      setDeletingId(id);
      try {
        await onDeleteTask(id);

        if (editingId === id) {
          resetForm();
        }
      } catch (requestError) {
        setError(
          getApiErrorMessage(requestError, "Unable to delete the task.")
        );
      } finally {
        setDeletingId(null);
      }
    }
  };

  const filteredTasks = tasks.filter((task) => {
    const matchesSearch = task.title
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "All" ||
      task.status === statusFilter;

    const matchesPriority =
      priorityFilter === "All" ||
      task.priority === priorityFilter;

    const matchesProject =
      projectFilter === "All" ||
      String(task.project_id) === projectFilter;

    return (
      matchesSearch &&
      matchesStatus &&
      matchesPriority &&
      matchesProject
    );
  });

  return (
    <div className="tasks-page">
      <div className="page-header header-actions">
        <div>
          <h1>Tasks</h1>
          <p>Organize and track your project tasks.</p>
        </div>

        <button
          className="primary-btn"
          disabled={projects.length === 0}
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
        >
          <Plus size={18} />
          New Task
        </button>
      </div>

      {error && (
        <div className="error-message" role="alert">
          {error}
        </div>
      )}

      {projects.length === 0 && (
        <div className="content-card">
          <p>
            Please create a project before adding tasks.
          </p>
        </div>
      )}

      {showForm && (
        <div className="content-card">
          <div className="form-header">
            <h2>
              {editingId !== null
                ? "Edit Task"
                : "Create Task"}
            </h2>

            <button
              className="icon-btn"
              onClick={resetForm}
              aria-label="Close form"
              disabled={saving}
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Task Title</label>

              <input
                type="text"
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="Enter task title"
                maxLength={200}
                required
              />
            </div>

            <div className="form-group">
              <label>Description</label>

              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Describe the task..."
                rows={3}
              />
            </div>

            <div className="form-grid">
              <div className="form-group">
                <label>Project</label>

                <select
                  name="project_id"
                  value={form.project_id}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Project</option>

                  {projects.map((project) => (
                    <option
                      key={project.id}
                      value={project.id}
                    >
                      {project.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Priority</label>

                <select
                  name="priority"
                  value={form.priority}
                  onChange={handleChange}
                >
                  <option>Low</option>
                  <option>Medium</option>
                  <option>High</option>
                </select>
              </div>

              <div className="form-group">
                <label>Status</label>

                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                >
                  <option>To Do</option>
                  <option>In Progress</option>
                  <option>Completed</option>
                </select>
              </div>

              <div className="form-group">
                <label>Due Date</label>

                <input
                  type="date"
                  name="due_date"
                  value={form.due_date}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="secondary-btn"
                onClick={resetForm}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="primary-btn"
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : editingId !== null
                    ? "Update Task"
                    : "Create Task"}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="content-card">
        <div className="filters">
          <div className="search-box">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search tasks..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={projectFilter}
            onChange={(e) =>
              setProjectFilter(e.target.value)
            }
          >
            <option value="All">All Projects</option>

            {projects.map((project) => (
              <option
                key={project.id}
                value={project.id}
              >
                {project.name}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value)
            }
          >
            <option value="All">All Statuses</option>
            <option>To Do</option>
            <option>In Progress</option>
            <option>Completed</option>
          </select>

          <select
            value={priorityFilter}
            onChange={(e) =>
              setPriorityFilter(e.target.value)
            }
          >
            <option value="All">All Priorities</option>
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
          </select>
        </div>

        {filteredTasks.length === 0 ? (
          <div className="empty-state">
            <ListTodo size={48} />
            <h3>No tasks found</h3>
            <p>Create a task or change your filters.</p>
          </div>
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
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredTasks.map((task) => (
                  <tr key={task.id}>
                    <td>
                      <strong>{task.title}</strong>

                      {task.description && (
                        <p className="task-description">
                          {task.description}
                        </p>
                      )}
                    </td>

                    <td>
                      {projects.find(
                        (p) => p.id === task.project_id
                      )?.name || "Unknown"}
                    </td>

                    <td>
                      <span
                        className={`priority ${task.priority.toLowerCase()}`}
                      >
                        {task.priority}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`status ${task.status
                          .toLowerCase()
                          .replaceAll(" ", "-")}`}
                      >
                        {task.status}
                      </span>
                    </td>

                    <td>
                      {task.due_date
                        ? task.due_date.slice(0, 10)
                        : "Not set"}
                    </td>

                    <td>
                      <div className="card-actions">
                        <button
                          className="icon-btn"
                          title="Edit task"
                          onClick={() => handleEdit(task)}
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          className="icon-btn danger"
                          title="Delete task"
                          onClick={() =>
                            handleDelete(task.id)
                          }
                          disabled={deletingId === task.id}
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Tasks;
