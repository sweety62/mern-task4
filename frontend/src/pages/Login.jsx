import { useState } from "react";

const API = import.meta.env.VITE_API_URL || "http://localhost:9500";

export default function Login({ onLogin, onSwitch }) {
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState("");

  const handleSubmit = async () => {
    if (!email || !password) { setError("All fields are required."); return; }
    setLoading(true); setError("");
    try {
      const res  = await fetch(`${API}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Login failed.");
      onLogin(data.user, data.token);
    } catch (e) {
      // ✅ Better error handling
      if (e instanceof TypeError) {
        setError(`Connection error. Make sure the backend is running at ${API}`);
      } else {
        setError(e.message || "Login failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={page}>
      <div style={card}>
        {/* Logo */}
        <div style={logoBox}>
          <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="#000" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round"
              d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"/>
          </svg>
        </div>

        <h1 style={heading}>Welcome back</h1>
        <p style={sub}>sign in to your account</p>

        {error && <div style={errorBox}>{error}</div>}

        <label style={label}>Email</label>
        <input style={input} type="email" placeholder="you@example.com"
          value={email} onChange={e => setEmail(e.target.value)}
          onKeyDown={e => e.key === "Enter" && handleSubmit()}
          onFocus={e => (e.target.style.borderColor = "#f59e0b")}
          onBlur={e  => (e.target.style.borderColor = "#1e2d45")}
        />

        <label style={label}>Password</label>
        <input style={input} type="password" placeholder="••••••••"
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
          {loading ? "Signing in..." : "Sign In"}
        </button>

        <p style={switchText}>
          Don't have an account?{" "}
          <button style={linkBtn} onClick={onSwitch}>Create one</button>
        </p>
      </div>
    </div>
  );
}

// ── shared styles ──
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
  display: "block", fontSize: "11px", fontWeight: 500,
  color: "#94a3b8", marginBottom: "6px",
  fontFamily: "'JetBrains Mono',monospace",
  letterSpacing: "0.08em", textTransform: "uppercase",
};
 const input = {
  width: "100%", background: "#080c14",
  border: "1px solid #1e2d45", borderRadius: "8px",
  padding: "11px 14px", fontSize: "14px",
  color: "#e2e8f0", outline: "none",
  fontFamily: "'Inter',sans-serif",
  transition: "border-color 0.2s", marginBottom: "18px",
  display: "block",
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
const switchText = { textAlign: "center", marginTop: "22px", fontSize: "13px", color: "#475569" };
const linkBtn = {
  color: "#f59e0b", cursor: "pointer", fontWeight: 500,
  background: "none", border: "none", fontSize: "13px",
  fontFamily: "'Inter',sans-serif",
};

export function Spinner({ dark }) {
  const c = dark ? "#000" : "#94a3b8";
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
      style={{ animation: "spin 0.75s linear infinite", flexShrink: 0 }}>
      <circle cx="12" cy="12" r="10" stroke={c} strokeWidth="4" opacity="0.25"/>
      <path fill={c} opacity="0.75" d="M4 12a8 8 0 018-8v8H4z"/>
    </svg>
  );
}