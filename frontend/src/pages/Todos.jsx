import { useState, useEffect } from "react";

const API = import.meta.env.VITE_API_URL || "http://localhost:9500";

// Add global styles for date picker
const datePickerStyles = `
  input[type="date"] {
    position: relative;
  }

  input[type="date"]::-webkit-calendar-picker-indicator {
    cursor: pointer;
    filter: invert(0.8);
    opacity: 0.8;
  }

  input[type="date"]:hover::-webkit-calendar-picker-indicator {
    filter: invert(1);
    opacity: 1;
  }

  input[type="date"]::-webkit-outer-spin-button,
  input[type="date"]::-webkit-inner-spin-button {
    display: none;
  }

  input[type="date"]:focus {
    border-color: #3b82f6;
    box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.1);
  }
`;

// Inject styles into document
if (typeof document !== "undefined") {
  const style = document.createElement("style");
  style.innerHTML = datePickerStyles;
  document.head.appendChild(style);
}

export default function Todos({ user, onNavigate }) {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState("all"); // all, active, completed

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    priority: "medium",
    dueDate: "",
  });

  // Fetch all todos
  useEffect(() => {
    fetchTodos();
  }, []);

  const fetchTodos = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const res = await fetch(`${API}/todos`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to fetch todos.");
      setTodos(data);
      setError("");
    } catch (e) {
      setError(e.message || "Failed to load todos.");
    } finally {
      setLoading(false);
    }
  };

  const handleAddTodo = async () => {
    if (!formData.title.trim()) {
      setError("Title is required.");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API}/todos`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create todo.");
      setTodos([data, ...todos]);
      setFormData({ title: "", description: "", priority: "medium", dueDate: "" });
      setShowForm(false);
      setError("");
    } catch (e) {
      setError(e.message || "Failed to add todo.");
    }
  };

  const handleUpdateTodo = async () => {
    if (!formData.title.trim()) {
      setError("Title is required.");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API}/todos/${editingId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update todo.");
      setTodos(todos.map((t) => (t._id === editingId ? data : t)));
      setFormData({ title: "", description: "", priority: "medium", dueDate: "" });
      setEditingId(null);
      setShowForm(false);
      setError("");
    } catch (e) {
      setError(e.message || "Failed to update todo.");
    }
  };

  const handleDeleteTodo = async (id) => {
    if (!confirm("Are you sure you want to delete this todo?")) return;

    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API}/todos/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete todo.");
      setTodos(todos.filter((t) => t._id !== id));
      setError("");
    } catch (e) {
      setError(e.message || "Failed to delete todo.");
    }
  };

  const handleToggleComplete = async (todo) => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API}/todos/${todo._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ completed: !todo.completed }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update todo.");
      setTodos(todos.map((t) => (t._id === todo._id ? data : t)));
      setError("");
    } catch (e) {
      setError(e.message || "Failed to update todo.");
    }
  };

  const handleEdit = (todo) => {
    setFormData({
      title: todo.title,
      description: todo.description,
      priority: todo.priority,
      dueDate: todo.dueDate ? todo.dueDate.split("T")[0] : "",
    });
    setEditingId(todo._id);
    setShowForm(true);
  };

  const handleCancel = () => {
    setFormData({ title: "", description: "", priority: "medium", dueDate: "" });
    setEditingId(null);
    setShowForm(false);
  };

  // Format date to YYYY-MM-DD for input value
  const formatDateForInput = (date) => {
    if (!date) return "";
    if (typeof date === "string" && date.includes("-")) return date.split("T")[0];
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const filteredTodos = todos.filter((todo) => {
    if (filter === "active") return !todo.completed;
    if (filter === "completed") return todo.completed;
    return true;
  });

  const stats = {
    total: todos.length,
    completed: todos.filter((t) => t.completed).length,
    active: todos.filter((t) => !t.completed).length,
  };

  return (
    <div style={pageStyle}>
      {/* ── Navbar ── */}
      <nav style={{
        background: "#0d1526", borderBottom: "1px solid #1a2744",
        padding: "0 24px", height: "58px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div style={{
            width: "28px", height: "28px", borderRadius: "7px",
            background: "linear-gradient(135deg,#f59e0b,#d97706)",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="#000" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/>
            </svg>
          </div>
          <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: "13px", color: "#475569" }}>
            todo-app
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <span style={{ fontSize: "13px", color: "#64748b" }}>
            {user.name}
          </span>
          {onNavigate && (
            <button onClick={() => onNavigate("dashboard")} style={backBtnStyle}
              onMouseEnter={e => {
                e.currentTarget.style.borderColor = "#3b82f6";
                e.currentTarget.style.color = "#3b82f6";
              }}
              onMouseLeave={e => {
                e.currentTarget.style.borderColor = "#1e2d45";
                e.currentTarget.style.color = "#64748b";
              }}
            >
              ← Profile
            </button>
          )}
        </div>
      </nav>

      <div style={containerStyle}>
        {/* Header */}
        <div style={headerStyle}>
          <h1 style={titleStyle}>📝 My Todos</h1>
          <button
            style={{ ...addBtnStyle, opacity: showForm ? 0.7 : 1 }}
            onClick={() => (showForm ? handleCancel() : setShowForm(true))}
            disabled={showForm}
          >
            {showForm ? "Cancel" : "+ Add Todo"}
          </button>
        </div>

        {/* Stats */}
        <div style={statsStyle}>
          <StatCard label="Total" count={stats.total} color="#f59e0b" />
          <StatCard label="Active" count={stats.active} color="#3b82f6" />
          <StatCard label="Completed" count={stats.completed} color="#10b981" />
        </div>

        {/* Error Message */}
        {error && <div style={errorBoxStyle}>{error}</div>}

        {/* Add/Edit Form */}
        {showForm && (
          <div style={formStyle}>
            <h3 style={formTitleStyle}>{editingId ? "Edit Todo" : "Create New Todo"}</h3>
            <div style={formGroupStyle}>
              <label style={labelStyle}>Title *</label>
              <input
                type="text"
                placeholder="What needs to be done?"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                style={inputStyle}
              />
            </div>
            <div style={formGroupStyle}>
              <label style={labelStyle}>Description</label>
              <textarea
                placeholder="Add details..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                style={{ ...inputStyle, minHeight: "80px", resize: "vertical" }}
              />
            </div>
            <div style={rowStyle}>
              <div style={formGroupStyle}>
                <label style={labelStyle}>Priority</label>
                <select
                  value={formData.priority}
                  onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                  style={inputStyle}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
              <div style={formGroupStyle}>
                <label style={labelStyle}>Due Date</label>
                <input
                  type="date"
                  value={formatDateForInput(formData.dueDate)}
                  onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                  style={dateInputStyle}
                />
              </div>
            </div>
            <div style={formButtonsStyle}>
              <button
                onClick={editingId ? handleUpdateTodo : handleAddTodo}
                style={saveBtnStyle}
              >
                {editingId ? "Update Todo" : "Create Todo"}
              </button>
              <button onClick={handleCancel} style={cancelBtnStyle}>
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Filter Buttons */}
        <div style={filterStyle}>
          {["all", "active", "completed"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              style={{
                ...filterBtnStyle,
                background: filter === f ? "#f59e0b" : "#1e2d45",
                color: filter === f ? "#000" : "#94a3b8",
              }}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>

        {/* Loading State */}
        {loading && (
          <div style={centerStyle}>
            <Spinner />
          </div>
        )}

        {/* Todos List */}
        {!loading && filteredTodos.length === 0 && (
          <div style={emptyStyle}>
            <p>
              {filter === "completed"
                ? "No completed todos yet."
                : filter === "active"
                ? "No active todos. You're all caught up!"
                : "No todos yet. Add one to get started!"}
            </p>
          </div>
        )}

        {!loading && filteredTodos.length > 0 && (
          <div style={todosListStyle}>
            {filteredTodos.map((todo) => (
              <div key={todo._id} style={todoItemStyle(todo.completed)}>
                <div style={todoContentStyle}>
                  <input
                    type="checkbox"
                    checked={todo.completed}
                    onChange={() => handleToggleComplete(todo)}
                    style={checkboxStyle}
                  />
                  <div style={todoTextStyle}>
                    <div
                      style={{
                        ...todoTitleStyle,
                        textDecoration: todo.completed ? "line-through" : "none",
                        opacity: todo.completed ? 0.6 : 1,
                      }}
                    >
                      {todo.title}
                    </div>
                    {todo.description && (
                      <div
                        style={{
                          ...todoDescStyle,
                          opacity: todo.completed ? 0.5 : 0.7,
                        }}
                      >
                        {todo.description}
                      </div>
                    )}
                    <div style={todoMetaStyle}>
                      <span style={{ ...priorityBadgeStyle(todo.priority) }}>
                        {todo.priority.charAt(0).toUpperCase() + todo.priority.slice(1)}
                      </span>
                      {todo.dueDate && (
                        <span style={dueDateStyle}>
                          📅 {new Date(todo.dueDate).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div style={todoActionsStyle}>
                  <button
                    onClick={() => handleEdit(todo)}
                    style={editBtnStyle}
                    title="Edit"
                  >
                    ✏️
                  </button>
                  <button
                    onClick={() => handleDeleteTodo(todo._id)}
                    style={deleteBtnStyle}
                    title="Delete"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ label, count, color }) {
  return (
    <div style={{ ...statCardStyle, borderLeftColor: color }}>
      <div style={statValueStyle}>{count}</div>
      <div style={statLabelStyle}>{label}</div>
    </div>
  );
}

function Spinner() {
  return (
    <svg
      width="32"
      height="32"
      viewBox="0 0 24 24"
      fill="none"
      style={{ animation: "spin 0.75s linear infinite" }}
    >
      <circle cx="12" cy="12" r="10" stroke="#94a3b8" strokeWidth="4" opacity="0.25" />
      <path fill="#f59e0b" opacity="0.75" d="M4 12a8 8 0 018-8v8H4z" />
    </svg>
  );
}

// ============ STYLES ============

const pageStyle = {
  minHeight: "100vh",
  background: "#080c14",
  padding: "0",
  animation: "fadeIn 0.35s ease",
};

const containerStyle = {
  maxWidth: "900px",
  margin: "0 auto",
  padding: "40px 20px",
};

const backBtnStyle = {
  background: "transparent",
  border: "1px solid #1e2d45",
  borderRadius: "7px",
  padding: "6px 14px",
  color: "#64748b",
  fontSize: "13px",
  cursor: "pointer",
  fontFamily: "'Inter', sans-serif",
  transition: "all 0.2s",
};

const headerStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: "32px",
};

const titleStyle = {
  fontSize: "28px",
  fontWeight: 600,
  color: "#f1f5f9",
  margin: 0,
};

const addBtnStyle = {
  background: "#f59e0b",
  color: "#000",
  border: "none",
  borderRadius: "8px",
  padding: "10px 16px",
  fontSize: "14px",
  fontWeight: 600,
  cursor: "pointer",
  fontFamily: "'Inter', sans-serif",
  transition: "all 0.2s",
};

const statsStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
  gap: "16px",
  marginBottom: "24px",
};

const statCardStyle = {
  background: "#0d1526",
  border: "1px solid #1a2744",
  borderLeft: "4px solid #f59e0b",
  borderRadius: "8px",
  padding: "16px",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
};

const statValueStyle = {
  fontSize: "28px",
  fontWeight: 700,
  color: "#f1f5f9",
  marginBottom: "4px",
};

const statLabelStyle = {
  fontSize: "12px",
  color: "#64748b",
  fontFamily: "'JetBrains Mono', monospace",
};

const errorBoxStyle = {
  background: "#1a0808",
  border: "1px solid #7f1d1d",
  borderRadius: "8px",
  padding: "12px 16px",
  fontSize: "14px",
  color: "#fca5a5",
  marginBottom: "16px",
  fontFamily: "'JetBrains Mono', monospace",
};

const formStyle = {
  background: "#0d1526",
  border: "1px solid #1a2744",
  borderRadius: "12px",
  padding: "24px",
  marginBottom: "24px",
  animation: "fadeUp 0.3s ease",
};

const formTitleStyle = {
  fontSize: "16px",
  fontWeight: 600,
  color: "#f1f5f9",
  marginTop: 0,
  marginBottom: "16px",
};

const formGroupStyle = {
  marginBottom: "16px",
  display: "flex",
  flexDirection: "column",
};

const labelStyle = {
  fontSize: "12px",
  fontWeight: 500,
  color: "#94a3b8",
  marginBottom: "6px",
  fontFamily: "'JetBrains Mono', monospace",
  textTransform: "uppercase",
  letterSpacing: "0.08em",
};

const inputStyle = {
  background: "#080c14",
  border: "1px solid #1e2d45",
  borderRadius: "6px",
  padding: "10px 12px",
  fontSize: "14px",
  color: "#e2e8f0",
  fontFamily: "'Inter', sans-serif",
  outline: "none",
  transition: "border-color 0.2s",
};

const dateInputStyle = {
  background: "#080c14",
  border: "1px solid #1e2d45",
  borderRadius: "6px",
  padding: "10px 12px",
  fontSize: "14px",
  color: "#e2e8f0",
  fontFamily: "'Inter', sans-serif",
  outline: "none",
  transition: "border-color 0.2s, box-shadow 0.2s",
  cursor: "pointer",
  width: "100%",
  boxSizing: "border-box",
};

const rowStyle = {
  display: "grid",
  gridTemplateColumns: "1fr 1fr",
  gap: "16px",
};

const formButtonsStyle = {
  display: "flex",
  gap: "8px",
  marginTop: "20px",
};

const saveBtnStyle = {
  flex: 1,
  background: "#10b981",
  color: "#fff",
  border: "none",
  borderRadius: "6px",
  padding: "10px",
  fontSize: "14px",
  fontWeight: 600,
  cursor: "pointer",
  fontFamily: "'Inter', sans-serif",
  transition: "background 0.2s",
};

const cancelBtnStyle = {
  flex: 1,
  background: "#1e2d45",
  color: "#94a3b8",
  border: "1px solid #334155",
  borderRadius: "6px",
  padding: "10px",
  fontSize: "14px",
  fontWeight: 600,
  cursor: "pointer",
  fontFamily: "'Inter', sans-serif",
  transition: "all 0.2s",
};

const filterStyle = {
  display: "flex",
  gap: "8px",
  marginBottom: "20px",
};

const filterBtnStyle = {
  padding: "8px 16px",
  border: "1px solid #1e2d45",
  borderRadius: "6px",
  fontSize: "13px",
  fontWeight: 500,
  cursor: "pointer",
  fontFamily: "'Inter', sans-serif",
  transition: "all 0.2s",
};

const centerStyle = {
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  padding: "40px",
};

const emptyStyle = {
  background: "#0d1526",
  border: "1px solid #1a2744",
  borderRadius: "8px",
  padding: "40px",
  textAlign: "center",
  color: "#64748b",
};

const todosListStyle = {
  display: "flex",
  flexDirection: "column",
  gap: "12px",
};

const todoItemStyle = (completed) => ({
  background: "#0d1526",
  border: "1px solid #1a2744",
  borderRadius: "8px",
  padding: "16px",
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  opacity: completed ? 0.7 : 1,
  transition: "all 0.2s",
  cursor: "pointer",
});

const todoContentStyle = {
  display: "flex",
  alignItems: "flex-start",
  gap: "12px",
  flex: 1,
};

const checkboxStyle = {
  width: "20px",
  height: "20px",
  cursor: "pointer",
  marginTop: "2px",
  flexShrink: 0,
};

const todoTextStyle = {
  flex: 1,
};

const todoTitleStyle = {
  fontSize: "16px",
  fontWeight: 500,
  color: "#f1f5f9",
  marginBottom: "4px",
};

const todoDescStyle = {
  fontSize: "13px",
  color: "#94a3b8",
  marginBottom: "8px",
  fontFamily: "'Inter', sans-serif",
};

const todoMetaStyle = {
  display: "flex",
  gap: "8px",
  flexWrap: "wrap",
  alignItems: "center",
};

const priorityBadgeStyle = (priority) => {
  const colors = {
    low: { bg: "#0f1a30", border: "#1e3a5f", text: "#93c5fd" },
    medium: { bg: "#1a1a0a", border: "#3f3f0f", text: "#fbbf24" },
    high: { bg: "#2a0a0a", border: "#7f1d1d", text: "#fca5a5" },
  };
  const color = colors[priority] || colors.medium;
  return {
    background: color.bg,
    border: `1px solid ${color.border}`,
    color: color.text,
    padding: "2px 8px",
    borderRadius: "4px",
    fontSize: "11px",
    fontWeight: 500,
    fontFamily: "'JetBrains Mono', monospace",
  };
};

const dueDateStyle = {
  fontSize: "12px",
  color: "#cbd5e1",
  fontFamily: "'Inter', sans-serif",
};

const todoActionsStyle = {
  display: "flex",
  gap: "8px",
  marginLeft: "12px",
};

const editBtnStyle = {
  background: "transparent",
  border: "none",
  fontSize: "18px",
  cursor: "pointer",
  transition: "transform 0.2s",
  padding: "4px",
};

const deleteBtnStyle = {
  background: "transparent",
  border: "none",
  fontSize: "18px",
  cursor: "pointer",
  transition: "transform 0.2s",
  padding: "4px",
};
