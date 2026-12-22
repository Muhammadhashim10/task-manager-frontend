
import { useState } from "react";
import {
  FolderKanban,
  Plus,
  Pencil,
  Trash2,
  Calendar,
  X,
} from "lucide-react";
import { getApiErrorMessage } from "../services/api";

function Projects({
  projects = [],
  tasks = [],
  onAddProject,
  onUpdateProject,
  onDeleteProject,
  onUpdateTask,
}) {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [updatingTaskIds, setUpdatingTaskIds] = useState(() => new Set());

  const resetForm = () => {
    setName("");
    setDescription("");
    setEditingId(null);
    setShowForm(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!name.trim()) {
      setError("Project name is required.");
      return;
    }

    const projectData = {
      name: name.trim(),
      description: description.trim(),
    };

    setSaving(true);
    try {
      if (editingId !== null) {
        await onUpdateProject(editingId, projectData);
      } else {
        await onAddProject(projectData);
      }

      resetForm();
    } catch (requestError) {
      setError(
        getApiErrorMessage(requestError, "Unable to save the project.")
      );
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (project) => {
    setEditingId(project.id);
    setName(project.name);
    setDescription(project.description || "");
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (
      window.confirm(
        "Delete this project and all its associated tasks?"
      )
    ) {
      setError("");
      setDeletingId(id);
      try {
        await onDeleteProject(id);

        if (editingId === id) {
          resetForm();
        }
      } catch (requestError) {
        setError(
          getApiErrorMessage(requestError, "Unable to delete the project.")
        );
      } finally {
        setDeletingId(null);
      }
    }
  };

  const handleToggleTask = async (task) => {
    const isCompleted = task.status === "Completed";
    setError("");
    setUpdatingTaskIds((current) => new Set(current).add(task.id));

    try {
      await onUpdateTask(task.id, {
        status: isCompleted ? "To Do" : "Completed",
      });
    } catch (requestError) {
      setError(
        getApiErrorMessage(
          requestError,
          "Unable to update the task status."
        )
      );
    } finally {
      setUpdatingTaskIds((current) => {
        const next = new Set(current);
        next.delete(task.id);
        return next;
      });
    }
  };

  return (
    <div className="projects-page">
      <div className="page-header header-actions">
        <div>
          <h1>Projects</h1>
          <p>Create and manage your projects.</p>
        </div>

        <button
          className="primary-btn"
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
        >
          <Plus size={18} />
          New Project
        </button>
      </div>

      {error && (
        <div className="error-message" role="alert">
          {error}
        </div>
      )}

      {showForm && (
        <div className="content-card">
          <div className="form-header">
            <h2>
              {editingId !== null
                ? "Edit Project"
                : "Create Project"}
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

          <form
            className="project-form"
            onSubmit={handleSubmit}
          >
            <div className="form-group">
              <label>Project Name</label>
              <input
                type="text"
                placeholder="Enter project name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={150}
                required
              />
            </div>

            <div className="form-group">
              <label>Description</label>
              <textarea
                placeholder="Describe your project..."
                value={description}
                onChange={(e) =>
                  setDescription(e.target.value)
                }
                rows={4}
              />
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
                    ? "Update Project"
                    : "Create Project"}
              </button>
            </div>
          </form>
        </div>
      )}

      {projects.length === 0 ? (
        <div className="content-card empty-state">
          <FolderKanban size={48} />
          <h3>No projects yet</h3>
          <p>Create your first project to get started.</p>
        </div>
      ) : (
        <div className="projects-grid">
          {projects.map((project) => {
            const projectTasks = tasks.filter(
              (task) => task.project_id === project.id
            );

            const completed = projectTasks.filter(
              (task) => task.status === "Completed"
            ).length;

            const progress = projectTasks.length
              ? Math.round(
                  (completed / projectTasks.length) * 100
                )
              : 0;

            return (
              <div
                className="project-card"
                key={project.id}
              >
                <div className="project-card-header">
                  <div className="project-icon">
                    <FolderKanban size={24} />
                  </div>

                  <div className="card-actions">
                    <button
                      className="icon-btn"
                      onClick={() => handleEdit(project)}
                      title="Edit project"
                    >
                      <Pencil size={17} />
                    </button>

                    <button
                      className="icon-btn danger"
                      onClick={() =>
                        handleDelete(project.id)
                      }
                      title="Delete project"
                      disabled={deletingId === project.id}
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>

                <h2>{project.name}</h2>

                <p className="project-description">
                  {project.description ||
                    "No description provided."}
                </p>

                <div className="project-task-count">
                  <span>
                    {projectTasks.length} Tasks
                  </span>

                  <span>
                    {completed} Completed
                  </span>
                </div>

                <div className="project-tasks">
                  {projectTasks.length === 0 ? (
                    <p className="project-tasks-empty">
                      No tasks in this project yet.
                    </p>
                  ) : (
                    <ul className="project-task-list">
                      {projectTasks.map((task) => {
                        const isCompleted = task.status === "Completed";
                        const isUpdating = updatingTaskIds.has(task.id);

                        return (
                          <li
                            className="project-task-item"
                            key={task.id}
                            aria-busy={isUpdating}
                          >
                            <label className="project-task-toggle">
                              <input
                                type="checkbox"
                                checked={isCompleted}
                                disabled={isUpdating}
                                aria-label={`Mark "${task.title}" as ${
                                  isCompleted ? "pending" : "completed"
                                }`}
                                onChange={() => handleToggleTask(task)}
                              />
                              <span
                                className={`project-task-title ${
                                  isCompleted ? "completed" : ""
                                }`}
                              >
                                {task.title}
                              </span>
                            </label>
                            {isUpdating && (
                              <span
                                className="project-task-saving"
                                role="status"
                              >
                                Saving...
                              </span>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>

                <div className="progress-info">
                  <span>Progress</span>
                  <strong>{progress}%</strong>
                </div>

                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{ width: `${progress}%` }}
                  />
                </div>

                <div className="project-footer">
                  <Calendar size={15} />

                  <span>
                    Created:{" "}
                    {project.created_at
                      ? new Date(
                          project.created_at
                        ).toLocaleDateString()
                      : "Today"}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default Projects;
