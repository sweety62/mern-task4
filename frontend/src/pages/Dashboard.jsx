import { useState, useEffect } from "react";
import { Spinner } from "./Login.jsx";

const API = import.meta.env.VITE_API_URL || "http://localhost:9500";

export default function Dashboard({ user, onLogout, onNavigate }) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState("");

  useEffect(() => {
    (async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) throw new Error("No authentication token found.");
        
        const res   = await fetch(`${API}/profile`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to fetch profile.");
        setProfile(data);
      } catch (e) {
        // ✅ Better error handling
        if (e instanceof TypeError) {
          setError(`Connection error. Make sure the backend is running at ${API}`);
        } else {
          setError(e.message || "Failed to load profile.");
        }
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const initials = user.name
    .split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);

  const joined = profile
    ? new Date(profile.createdAt).toLocaleDateString("en-US", {
        year: "numeric", month: "long", day: "numeric",
      })
    : "—";

  return (
    <div style={{ minHeight: "100vh", background: "#080c14", animation: "fadeIn 0.35s ease" }}>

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
              <path strokeLinecap="round" strokeLinejoin="round"
                d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"/>
            </svg>
          </div>
          <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: "13px", color: "#475569" }}>
            auth-app
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <span style={{ fontSize: "13px", color: "#64748b" }}>
            {user.name}
          </span>
          {onNavigate && (
            <button onClick={() => onNavigate("todos")} style={todosBtnStyle}
              onMouseEnter={e => {
                e.currentTarget.style.borderColor = "#3b82f6";
                e.currentTarget.style.color = "#3b82f6";
              }}
              onMouseLeave={e => {
                e.currentTarget.style.borderColor = "#1e2d45";
                e.currentTarget.style.color = "#64748b";
              }}
            >
              📝 Todos
            </button>
          )}
          <button onClick={onLogout} style={logoutBtn}
            onMouseEnter={e => {
              e.currentTarget.style.borderColor = "#f59e0b";
              e.currentTarget.style.color = "#f59e0b";
            }}
            onMouseLeave={e => {
              e.currentTarget.style.borderColor = "#1e2d45";
              e.currentTarget.style.color = "#64748b";
            }}
          >
            <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round"
                d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/>
            </svg>
            Logout
          </button>
        </div>
      </nav>

      {/* ── Body ── */}
      <div style={{ maxWidth: "660px", margin: "0 auto", padding: "40px 20px" }}>

        {/* Welcome card */}
        <div style={welcomeCard}>
          <div style={{
            position: "absolute", top: "-50px", right: "-50px",
            width: "180px", height: "180px", borderRadius: "50%",
            background: "#f59e0b08", pointerEvents: "none",
          }}/>
          <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "20px" }}>
            <div style={avatar}>{initials}</div>
            <div>
              <h2 style={{ fontSize: "19px", fontWeight: 600, color: "#f1f5f9", margin: 0 }}>
                Welcome, {user.name.split(" ")[0]}
              </h2>
              <p style={{ fontSize: "12px", color: "#475569", margin: "4px 0 0", fontFamily: "'JetBrains Mono',monospace" }}>
                authenticated session · JWT
              </p>
            </div>
          </div>

          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            <Badge color="#071a0f" border="#14532d" text="#86efac" dot="#4ade80" label="JWT verified" />
            <Badge color="#0f1a30" border="#1e3a5f" text="#93c5fd" label="Protected route accessed" />
          </div>
        </div>

        {/* Profile card */}
        <div style={sectionCard}>
          <div style={sectionHeader}>
            <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="#f59e0b" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round"
                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
            </svg>
            <span style={sectionTitle}>Profile details</span>
          </div>

          {loading ? (
            <div style={{ display: "flex", justifyContent: "center", padding: "24px" }}>
              <Spinner />
            </div>
          ) : error ? (
            <p style={{ color: "#fca5a5", fontSize: "13px", fontFamily: "'JetBrains Mono',monospace" }}>{error}</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "0" }}>
              <Row icon="👤" label="Full name"   value={profile?.name} />
              <Row icon="✉️" label="Email"       value={profile?.email} />
              <Row icon="🗓"  label="Member since" value={joined} last />
            </div>
          )}
        </div>

        {/* Token card */}
        <div style={sectionCard}>
          <div style={sectionHeader}>
            <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="#f59e0b" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round"
                d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
            </svg>
            <span style={sectionTitle}>Session token</span>
          </div>
          <div style={tokenBox}>
            <code style={{ fontSize: "11px", color: "#64748b", wordBreak: "break-all", fontFamily: "'JetBrains Mono',monospace", lineHeight: 1.6 }}>
              {localStorage.getItem("token")}
            </code>
          </div>
          <p style={{ fontSize: "11px", color: "#334155", marginTop: "8px", fontFamily: "'JetBrains Mono',monospace" }}>
            expires in 7 days · stored in localStorage
          </p>
        </div>

      </div>
    </div>
  );
}

function Badge({ color, border, text, dot, label }) {
  return (
    <span style={{
      background: color, border: `1px solid ${border}`,
      borderRadius: "6px", padding: "4px 12px",
      fontSize: "11px", color: text,
      fontFamily: "'JetBrains Mono',monospace",
      display: "inline-flex", alignItems: "center", gap: "6px",
    }}>
      {dot && <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: dot, flexShrink: 0 }} />}
      {label}
    </span>
  );
}

function Row({ icon, label, value, last }) {
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: "14px",
      padding: "14px 0",
      borderBottom: last ? "none" : "1px solid #0f1e35",
    }}>
      <span style={{ fontSize: "15px", width: "20px", textAlign: "center" }}>{icon}</span>
      <span style={{ fontSize: "12px", color: "#475569", fontFamily: "'JetBrains Mono',monospace", width: "100px", flexShrink: 0 }}>
        {label}
      </span>
      <span style={{ fontSize: "14px", color: "#cbd5e1", fontFamily: "'Inter',sans-serif" }}>
        {value || "—"}
      </span>
    </div>
  );
}

// ── styles ──
const logoutBtn = {
  background: "transparent", border: "1px solid #1e2d45",
  borderRadius: "7px", padding: "6px 14px",
  color: "#64748b", fontSize: "13px", cursor: "pointer",
  fontFamily: "'Inter',sans-serif",
  display: "flex", alignItems: "center", gap: "6px",
  transition: "all 0.2s",
};
const todosBtnStyle = {
  background: "transparent", border: "1px solid #1e2d45",
  borderRadius: "7px", padding: "6px 14px",
  color: "#64748b", fontSize: "13px", cursor: "pointer",
  fontFamily: "'Inter',sans-serif",
  display: "flex", alignItems: "center", gap: "6px",
  transition: "all 0.2s",
};
const welcomeCard = {
  background: "#0d1526", border: "1px solid #1a2744",
  borderRadius: "14px", padding: "28px",
  marginBottom: "16px", position: "relative",
  overflow: "hidden", animation: "fadeUp 0.4s ease",
};
const avatar = {
  width: "52px", height: "52px", borderRadius: "13px",
  background: "linear-gradient(135deg,#f59e0b,#d97706)",
  display: "flex", alignItems: "center", justifyContent: "center",
  fontSize: "18px", fontWeight: 600, color: "#000",
  fontFamily: "'Inter',sans-serif", flexShrink: 0,
};
const sectionCard = {
  background: "#0d1526", border: "1px solid #1a2744",
  borderRadius: "14px", padding: "24px",
  marginBottom: "16px", animation: "fadeUp 0.4s ease",
};
const sectionHeader = {
  display: "flex", alignItems: "center", gap: "8px",
  marginBottom: "16px", paddingBottom: "14px",
  borderBottom: "1px solid #0f1e35",
};
const sectionTitle = {
  fontSize: "13px", fontWeight: 500, color: "#94a3b8",
  fontFamily: "'JetBrains Mono',monospace",
  textTransform: "uppercase", letterSpacing: "0.06em",
};
const tokenBox = {
  background: "#080c14", border: "1px solid #1e2d45",
  borderRadius: "8px", padding: "14px",
  maxHeight: "80px", overflowY: "auto",
};