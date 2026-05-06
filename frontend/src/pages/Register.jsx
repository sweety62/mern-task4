import { useState } from "react";

const API = import.meta.env.VITE_API_URL || "http://localhost:9500";

export default function Register({ onSwitch }) {
  const [name, setName]         = useState("");
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState("");
  const [success, setSuccess]   = useState("");

  const handleSubmit = async () => {
    if (!name || !email || !password) { setError("All fields are required."); return; }
    if (password.length < 6) { setError("Password must be at least 6 characters."); return; }
    setLoading(true); setError(""); setSuccess("");
    try {
      const res  = await fetch(`${API}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Registration failed.");
      setSuccess("Account created! Redirecting to login...");
      setTimeout(() => onSwitch(), 1800);
    } catch (e) {
      // ✅ Better error handling
      if (e instanceof TypeError) {
        setError(`Connection error. Make sure the backend is running at ${API}`);
      } else {
        setError(e.message || "Registration failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={page}>
      <div style={card}>
        <div style={logoBox}>
          <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="#000" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round"
              d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"/>
          </svg>
        </div>

        <h1 style={heading}>Create account</h1>
        <p style={sub}>join us today</p>

        {error   && <div style={errorBox}>{error}</div>}
        {success && <div style={successBox}>{success}</div>}

        <label style={label}>Full Name</label>
        <input style={input} type="text" placeholder="John Doe"
          value={name} onChange={e => setName(e.target.value)}
          onFocus={e => (e.target.style.borderColor = "#f59e0b")}
          onBlur={e  => (e.target.style.borderColor = "#1e2d45")}
        />

        <label style={label}>Email</label>
        <input style={input} type="email" placeholder="you@example.com"
          value={email} onChange={e => setEmail(e.target.value)}
          onFocus={e => (e.target.style.borderColor = "#f59e0b")}
          onBlur={e  => (e.target.style.borderColor = "#1e2d45")}
        />

        <label style={label}>Password</label>
        <input style={input} type="password" placeholder="min. 6 characters"
          value={password} onChange={e => setPassword(e.target.value)}
          onKeyDown={e => e.key === "Enter" && handleSubmit()}
          onFocus={e => (e.target.style.borderColor = "#f59e0b")}
          onBlur={e  => (e.target.style.borderColor = "#1e2d45")}
        />

        <button style={{ ...btn, opacity: loading ? 0.7 : 1 }}
          onClick={handleSubmit} disabled={loading}
          onMouseEnter={e => (e.currentTarget.style.background = "#d97706")}
          onMouseLeave={e => (e.currentTarget.style.background = "#f59e0b")}
        >
          {loading && <Spinner dark />}
          {loading ? "Creating account..." : "Create Account"}
        </button>

        <p style={switchText}>
          Already have an account?{" "}
          <button style={linkBtn} onClick={onSwitch}>Sign in</button>
        </p>
      </div>
    </div>
  );
}

function Spinner() {
  return (
    <div style={{
      width: "16px",
      height: "16px",
      border: "3px solid #000",
      borderTop: "3px solid transparent",
      borderRadius: "50%",
      animation: "spin 0.8s linear infinite"
    }} />
  );
}

const page = {
  minHeight: "100vh", display: "flex",
  alignItems: "center", justifyContent: "center",
  padding: "24px", background: "#080c14",
  animation: "fadeIn 0.35s ease",
};

const card = {
  width: "100%", maxWidth: "420px",
  background: "#0d1526", border: "1px solid #1a2744",
  borderRadius: "16px", padding: "40px 36px",
  animation: "fadeUp 0.35s ease",
};

const logoBox = {
  width: "42px", height: "42px", borderRadius: "11px",
  background: "linear-gradient(135deg,#f59e0b,#d97706)",
  display: "flex", alignItems: "center", justifyContent: "center",
  marginBottom: "24px",
};

const heading = { fontSize: "22px", fontWeight: 600, color: "#f1f5f9", marginBottom: "4px" };

const sub = {
  fontSize: "12px", color: "#475569",
  fontFamily: "'JetBrains Mono',monospace", marginBottom: "28px",
};

const label = {
  fontSize: "12px",
  color: "#94a3b8",
  display: "block",
  marginBottom: "6px",
  marginTop: "14px",
  fontFamily: "'JetBrains Mono',monospace",
};

const input = {
  width: "100%",
  padding: "12px",
  borderRadius: "8px",
  border: "1px solid #1e2d45",
  background: "#080c14",
  color: "#f1f5f9",
  fontSize: "14px",
  outline: "none",
};

const btn = {
  width: "100%", padding: "12px",
  background: "#f59e0b", color: "#000",
  border: "none", borderRadius: "8px",
  fontSize: "14px", fontWeight: 600,
  cursor: "pointer", marginTop: "4px",
  fontFamily: "'Inter',sans-serif",
  transition: "background 0.2s",
  display: "flex", alignItems: "center",
  justifyContent: "center", gap: "8px",
};

const errorBox = {
  background: "#1a0808", border: "1px solid #7f1d1d",
  borderRadius: "8px", padding: "10px 14px",
  fontSize: "12px", color: "#fca5a5",
  marginBottom: "18px",
  fontFamily: "'JetBrains Mono',monospace",
};

const successBox = {
  background: "#071a0f", border: "1px solid #14532d",
  borderRadius: "8px", padding: "10px 14px",
  fontSize: "12px", color: "#86efac",
  marginBottom: "18px",
  fontFamily: "'JetBrains Mono',monospace",
};

const switchText = { textAlign: "center", marginTop: "22px", fontSize: "13px", color: "#475569" };

const linkBtn = {
  color: "#f59e0b", cursor: "pointer", fontWeight: 500,
  background: "none", border: "none", fontSize: "13px",
  fontFamily: "'Inter',sans-serif",
};