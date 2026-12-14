
import { useState } from "react";
import "./App.css";

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [editingId, setEditingId] = useState(null);

  const addTask = (e) => {
    e.preventDefault();

    if (!title.trim()) return;

    if (editingId !== null) {
      setTasks(tasks.map(task =>
        task.id === editingId
          ? { ...task, title: title.trim() }
          : task
      ));
      setEditingId(null);
    } else {
      setTasks([
        ...tasks,
        {
          id: crypto.randomUUID(),
          title: title.trim(),
          completed: false
        }
      ]);
    }

    setTitle("");
  };

  const deleteTask = (id) => {
    setTasks(tasks.filter(task => task.id !== id));

    if (editingId === id) {
      setEditingId(null);
      setTitle("");
    }
  };

  const toggleTask = (id) => {
    setTasks(tasks.map(task =>
      task.id === id
        ? { ...task, completed: !task.completed }
        : task
    ));
  };

  const editTask = (task) => {
    setTitle(task.title);
    setEditingId(task.id);
  };

  const completed = tasks.filter(
    task => task.completed
  ).length;

  return (
    <div className="app">
      <header>
        <h1>TaskFlow</h1>
        <p>Azure Full-Stack Task Management System</p>
      </header>

      <main>
        <div className="stats">
          <div className="stat">
            <span>Total Tasks</span>
            <h2>{tasks.length}</h2>
          </div>

          <div className="stat">
            <span>Pending</span>
            <h2>{tasks.length - completed}</h2>
          </div>

          <div className="stat">
            <span>Completed</span>
            <h2>{completed}</h2>
          </div>
        </div>

        <section className="panel">
          <h2>Manage Tasks</h2>

          <form onSubmit={addTask}>
            <input
              type="text"
              placeholder="Enter a new task..."
              value={title}
              onChange={e => setTitle(e.target.value)}
            />

            <button type="submit">
              {editingId !== null ? "Update Task" : "Add Task"}
            </button>
          </form>

          {tasks.length === 0 && (
            <p className="empty">No tasks added yet.</p>
          )}

          {tasks.map(task => (
            <div className="task" key={task.id}>
              <input
                type="checkbox"
                checked={task.completed}
                onChange={() => toggleTask(task.id)}
              />

              <span className={task.completed ? "completed" : ""}>
                {task.title}
              </span>

              <button
                className="edit"
                onClick={() => editTask(task)}
              >
                Edit
              </button>

              <button
                className="delete"
                onClick={() => deleteTask(task.id)}
              >
                Delete
              </button>
            </div>
          ))}
        </section>
      </main>

      <footer>
        React | Azure | Node.js | PostgreSQL | Docker
      </footer>
    </div>
  );
}

export default App;
