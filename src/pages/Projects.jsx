
import { useState } from "react";
import {
  FolderKanban,
  Plus,
  Pencil,
  Trash2,
  Calendar,
  X,
} from "lucide-react";

function Projects({
  projects = [],
  tasks = [],
  onAddProject,
  onUpdateProject,
  onDeleteProject,
}) {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const resetForm = () => {
    setName("");
    setDescription("");
    setEditingId(null);
    setShowForm(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!name.trim()) return;

    const projectData = {
      name: name.trim(),
      description: description.trim(),
    };

    if (editingId !== null) {
      onUpdateProject(editingId, projectData);
    } else {
      onAddProject(projectData);
    }

    resetForm();
  };

  const handleEdit = (project) => {
    setEditingId(project.id);
    setName(project.name);
    setDescription(project.description || "");
    setShowForm(true);
  };

  const handleDelete = (id) => {
    if (
      window.confirm(
        "Delete this project and all its associated tasks?"
      )
    ) {
      onDeleteProject(id);

      if (editingId === id) {
        resetForm();
      }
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
                maxLength={100}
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
              >
                Cancel
              </button>

              <button
                type="submit"
                className="primary-btn"
              >
                {editingId !== null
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
