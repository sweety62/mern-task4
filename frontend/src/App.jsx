import { useState, useEffect } from "react";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Todos from "./pages/Todos.jsx";

export default function App() {
  const [page, setPage] = useState("login");
  const [user, setUser] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const stored = localStorage.getItem("user");

    if (token && stored) {
      const savedUser = JSON.parse(stored);

      // ✅ async callback to avoid eslint warning
      setTimeout(() => {
        setUser(savedUser);
        setPage("dashboard");
      }, 0);
    }
  }, []);

  const handleLogin = (userData, token) => {
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(userData));
    setUser(userData);
    setPage("dashboard");
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    setPage("login");
  };

  if (page === "todos" && user)
    return <Todos user={user} onNavigate={setPage} />;
  if (page === "dashboard" && user)
    return <Dashboard user={user} onLogout={handleLogout} onNavigate={setPage} />;
  if (page === "register")
    return <Register onSwitch={() => setPage("login")} />;
  return <Login onLogin={handleLogin} onSwitch={() => setPage("register")} />;
}